/* What the panel publishes, on the site: the articles ("Articoli") and today's catch.
   In this draft they come from the panel opened in the same browser; with the real account, from the restaurant's database. */
(() => {
 let S = null; try { S = JSON.parse(localStorage.getItem("mc-admin-v7")); } catch (e) {}
 const SEED = [{ on: true, mag: "PIÙ Salute&Benessere", issue: "Speciale Trentino Alto Adige", date: "", page: "59",
  t: "Pesce fresco a Bolzano", tde: "Frischer Fisch in Bozen", sub: "Il Ristorante Marechiaro e la famiglia D'Elia", subde: "Das Restaurant Marechiaro und die Familie D'Elia",
  p: "Un ritratto del ristorante e della famiglia D'Elia: il pesce che arriva ogni giorno dal mercato ittico di Milano, la cucina leggera del Sud e l'accoglienza in sala.",
  pde: "Ein Porträt des Restaurants und der Familie D'Elia: Fisch, der täglich vom Fischmarkt in Mailand kommt, die leichte Küche des Südens und die Gastfreundschaft im Saal.",
  body: "Nel cuore di Bolzano, il Ristorante Marechiaro porta in tavola il mare del Sud. La famiglia D'Elia viene da Napoli e fa ristorazione da generazioni: oggi in sala ci sono Alessandro e Giuseppe, che accolgono gli ospiti come a casa. Il pesce arriva ogni giorno dal mercato ittico di Milano e la cucina lo tratta con mano leggera, perché resti il sapore del mare. Preparazioni semplici, materia prima scelta con cura e un servizio attento: è la formula di un locale piccolo ed elegante, che a Bolzano ha trovato il suo pubblico. Accanto al pesce, la pizza dal forno a legna e i piatti di terra per chi preferisce.",
  bodyde: "Im Herzen von Bozen bringt das Restaurant Marechiaro das Meer des Südens auf den Tisch. Die Familie D'Elia stammt aus Neapel und ist seit Generationen in der Gastronomie tätig: Heute empfangen Alessandro und Giuseppe die Gäste im Saal wie zu Hause. Der Fisch kommt täglich vom Fischmarkt in Mailand, und die Küche behandelt ihn mit leichter Hand, damit der Geschmack des Meeres bleibt. Einfache Zubereitungen, sorgfältig ausgewählte Zutaten und aufmerksamer Service: Das ist die Formel eines kleinen, eleganten Lokals, das in Bozen sein Publikum gefunden hat. Neben dem Fisch gibt es Pizza aus dem Holzofen und Gerichte vom Land.",
  q: "Chi lo conosce lo sa. E ci torna.", qde: "Wer es kennt, weiß es. Und kommt wieder.", img: "05", url: "" }];
 const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
 const de = () => document.documentElement.lang === "de";
 const when = d => d ? new Date(d + "-15T12:00").toLocaleDateString(de() ? "de-DE" : "it-IT", { month: "long", year: "numeric" }) : "";
 const link = u => /^https?:\/\//i.test(u || "") ? u : "";
 const size = t => t.length > 42 ? "s2" : t.length > 24 ? "s1" : "";
 const SHOW = 4;

 /* the articles: the first one as a magazine clipping, the others in a list that opens.
    Each text has an Italian and a German version; data-ak="n|field" marks where it goes. */
 const box = document.getElementById("arts");
 const A = (S && Array.isArray(S.arts) ? S.arts : SEED).filter(a => a.on && a.t);
 const L2 = (a, k) => de() && a[k + "de"] ? a[k + "de"] : a[k] || "";
 const img = n => /^[\w-]+$/.test(n || "") ? n : "05";
 if (box && !A.length) document.getElementById("stampa").hidden = true;
 function clipHTML(a, i) {
  const ws = (a.issue || "").split(" ");
  return `<div class="clip" aria-hidden="true">
     <div class="clip-h">${a.issue ? `<b>${esc(ws[0])}</b> ${esc(ws.slice(1).join(" "))}` : ""}</div>
     <p class="clip-t" data-ak="${i}|t"></p>${a.sub ? `<p class="clip-s" data-ak="${i}|sub"></p>` : ""}
     <div class="clip-c"><img src="../web/${img(a.img)}.jpg" alt="" loading="lazy">${a.body || a.p ? `<p data-ak="${i}|${a.body ? "body" : "p"}"></p>` : "<i></i>"}${a.q ? `<blockquote data-ak="${i}|q"></blockquote>` : ""}</div>
     <div class="clip-f"><span>${esc(a.mag)}</span><span>${esc(a.page)}</span></div>
    </div>`;
 }
 if (box && A.length) {
  const [f, ...rest] = A;
  const sub = (a, i) => `<span>${esc(a.mag)}</span>${a.issue ? `<span> · ${esc(a.issue)}</span>` : ""}<span data-aw="${i}"></span>`;
  const lk = a => link(a.url) ? `<a class="art-l" href="${esc(link(a.url))}" target="_blank" rel="noopener nofollow"><span data-al></span> ↗</a>` : "";
  box.innerHTML = `<article class="art" data-up>
    <button class="clip-open" type="button" data-open="0">${clipHTML(f, 0)}</button>
    <div class="art-t">
     <small>${sub(f, 0)}</small>
     <h3 data-ak="0|t"></h3>
     ${f.p ? `<p data-ak="0|p"></p>` : ""}
     ${f.q ? `<blockquote data-ak="0|q"></blockquote>` : ""}
     ${lk(f)}
    </div>
   </article>
   ${rest.length ? `<div class="ar-more">${rest.map((a, i) => `<details class="ar${i >= SHOW ? " ar-x" : ""}"${i < SHOW ? " data-up" : ""}>
     <summary><small>${sub(a, i + 1)}</small><b data-ak="${i + 1}|t"></b><i aria-hidden="true"></i></summary>
     <div class="ar-b">${a.p ? `<p data-ak="${i + 1}|p"></p>` : ""}${a.q ? `<blockquote data-ak="${i + 1}|q"></blockquote>` : ""}
      <div class="ar-ls"><button class="art-l clip-see" type="button" data-open="${i + 1}"><span data-asee></span> ↗</button>${lk(a)}</div></div>
    </details>`).join("")}
    ${rest.length > SHOW ? `<button class="ar-all" type="button" data-aall></button>` : ""}</div>` : ""}`;
  const all = box.querySelector("[data-aall]");
  if (all) all.onclick = () => { box.querySelectorAll(".ar-x").forEach(d => d.classList.remove("ar-x")); all.remove(); };
 }
 function fillArts(root = box) {
  if (!root) return;
  const lang = de() ? "de" : "it";
  root.querySelectorAll("[data-ak]").forEach(e => {
   const [i, k] = e.dataset.ak.split("|"), a = A[+i], v = L2(a, k);
   e.textContent = k === "q" ? `«${v}»` : v;
   e.lang = lang;
   if (e.classList.contains("clip-t")) e.className = "clip-t " + size(v);
  });
  box.querySelectorAll("[data-aw]").forEach(e => { const w = when(A[+e.dataset.aw].date); e.textContent = w ? " · " + w : ""; });
  box.querySelectorAll("[data-al]").forEach(e => e.textContent = de() ? "Den Artikel lesen" : "Leggi l'articolo");
  box.querySelectorAll("[data-asee]").forEach(e => e.textContent = de() ? "Den Ausschnitt ansehen" : "Vedi il ritaglio");
  box.querySelectorAll("[data-open]").forEach(e => { if (e.classList.contains("clip-open")) e.setAttribute("aria-label", (de() ? "Artikel vergrößern: " : "Ingrandisci l'articolo: ") + L2(A[+e.dataset.open], "t")); });
  const all = box.querySelector("[data-aall]"); if (all) all.textContent = (de() ? "Alle anzeigen" : "Mostra tutti") + ` (${A.length})`;
 }

 /* a tap on the clipping: it lifts off the page and comes to the front, the site stays behind, out of focus */
 if (box && A.length) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, EASE = "cubic-bezier(.16,1,.3,1)";
  const ov = document.createElement("div");
  ov.className = "clip-ov"; ov.hidden = true; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  ov.innerHTML = `<div class="clip-bg"></div><div class="clip-stage"></div><button class="clip-x" type="button"><span aria-hidden="true"></span></button>`;
  document.body.append(ov);
  const stage = ov.querySelector(".clip-stage"), bg = ov.querySelector(".clip-bg"), X = ov.querySelector(".clip-x");
  let from = null, big = null, busy = false;
  // where the clipping sits on the page, as a move + scale for the big one
  const fromTo = () => {
   const s = (from.querySelector(".clip") || from).getBoundingClientRect(), b = big.getBoundingClientRect();
   return `translate(${s.left + s.width / 2 - (b.left + b.width / 2)}px,${s.top + s.height / 2 - (b.top + b.height / 2)}px) scale(${s.width / b.width}) rotate(-1.5deg)`;
  };
  function open(i, src) {
   if (busy || !ov.hidden) return; busy = true; from = src;
   stage.innerHTML = clipHTML(A[i], i); fillArts(stage);
   big = stage.firstElementChild; big.classList.add("clip-big"); big.removeAttribute("aria-hidden"); big.setAttribute("data-lenis-prevent", ""); big.tabIndex = -1;
   ov.setAttribute("aria-label", L2(A[i], "t")); X.setAttribute("aria-label", de() ? "Schließen" : "Chiudi");
   ov.hidden = false; document.documentElement.classList.add("clip-lock"); window.mcLenis?.stop();
   const page = src.querySelector(".clip"); if (page) page.style.visibility = "hidden";
   const t = still ? 1 : 820;
   bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t * .7, easing: "ease-out", fill: "both" });
   X.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { duration: t * .5, delay: t * .45, easing: EASE, fill: "both" });
   const a = big.animate([
    { transform: fromTo(), boxShadow: "0 30px 60px -30px rgba(18,21,24,.35)" },
    { transform: "translateY(-1.5%) scale(1.035) rotate(.4deg)", boxShadow: "0 90px 140px -40px rgba(0,0,0,.6)", offset: .62 },
    { transform: "none", boxShadow: "0 70px 120px -40px rgba(0,0,0,.55)" }
   ], { duration: t, easing: EASE, fill: "both" });
   a.onfinish = () => { busy = false; X.focus({ preventScroll: true }); };
  }
  function close() {
   if (busy || ov.hidden) return; busy = true;
   const t = still ? 1 : 620;
   bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t, easing: "ease-in", fill: "both" });
   X.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t * .3, fill: "both" });
   const a = big.animate([{ transform: "none" }, { transform: fromTo(), boxShadow: "0 30px 60px -30px rgba(18,21,24,.35)" }], { duration: t, easing: "cubic-bezier(.7,0,.2,1)", fill: "both" });
   a.onfinish = () => {
    const page = from.querySelector(".clip"); if (page) page.style.visibility = "";
    ov.hidden = true; stage.innerHTML = ""; document.documentElement.classList.remove("clip-lock"); window.mcLenis?.start();
    from.focus({ preventScroll: true }); busy = false;
   };
  }
  box.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) open(+b.dataset.open, b); });
  ov.addEventListener("click", e => { if (!e.target.closest(".clip-big")) close(); });
  document.addEventListener("keydown", e => { if (ov.hidden) return; if (e.key === "Escape") { e.preventDefault(); close(); } else if (e.key === "Tab") { e.preventDefault(); (document.activeElement === X ? big : X).focus({ preventScroll: true }); } });
 }

 /* today's catch: only on the day it was published from the panel */
 const fishBox = document.getElementById("fish-now"), F = S && S.fish;
 const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
 const fishOn = fishBox && F && F.on && F.at === iso(new Date()) && (F.t || F.p);
 if (fishOn) {
  fishBox.innerHTML = `<div class="fn-im" style="background-image:url('${esc(F.img && !F.img.startsWith("data:") ? F.img : "../web/18.jpg")}')"></div>
   <div class="fn-tx"><small data-fk></small><h3 data-ft></h3><p data-fp></p>${F.price ? `<span class="fn-pr">${esc(F.price)}</span>` : ""}</div>`;
  fishBox.hidden = false;
 }
 function fillFish() {
  if (!fishOn) return;
  fishBox.querySelector("[data-fk]").textContent = de() ? "Heute frisch vom Markt" : "Oggi dal mercato";
  fishBox.querySelector("[data-ft]").textContent = (de() && F.tde) || F.t || (de() ? "Der Fang des Tages" : "Il pescato di oggi");
  fishBox.querySelector("[data-fp]").textContent = (de() && F.pde) || F.p;
 }
 const fill = () => { fillArts(); fillFish(); };
 fill(); document.addEventListener("mc:lang", fill);
})();
