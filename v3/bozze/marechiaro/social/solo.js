/* Marechiaro Social, the stand-alone app: a PIN, then the same Social screen as the panel.
   In this draft the PIN is chosen on first use and kept (hashed) on the device; with the real account
   it is checked by the server and is the same on every phone. */
(() => {
 const KEY = "mc-social-pin", OK = "mc-social-ok", DAYS = 30;
 const $ = s => document.querySelector(s);
 const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
 const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

 // SHA-256 where the browser allows it (https, localhost); a plain stretched hash on a LAN address
 async function hash(pin, salt) {
  const txt = salt + ":" + pin;
  if (window.crypto?.subtle) {
   const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
   return "s" + [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  let h = 2166136261;
  for (let r = 0; r < 5000; r++) for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i) + r; h = Math.imul(h, 16777619) >>> 0; }
  return "f" + h.toString(16);
 }
 const salt = () => Math.random().toString(36).slice(2, 10);

 const P = $("#pin"), dots = [...$("#pin-d").children], msg = $("#pin-m"), T = $("#pin-t"), Sub = $("#pin-s");
 let code = "", first = null, mode = get(KEY) ? "enter" : "new", wrong = 0, waitTill = 0;

 function title() {
  if (mode === "new") { T.textContent = "Scegliete un PIN"; Sub.textContent = "Quattro cifre. Lo userete voi e chi pubblica per voi."; }
  else if (mode === "again") { T.textContent = "Ripetete il PIN"; Sub.textContent = "Per essere sicuri che sia giusto."; }
  else { T.textContent = "Inserite il PIN"; Sub.textContent = "Il PIN del ristorante, lo stesso per tutti."; }
 }
 const show = () => dots.forEach((d, i) => d.classList.toggle("on", i < code.length));
 const say = (t, bad) => { msg.textContent = t; msg.classList.toggle("bad", !!bad); };
 const shake = () => { const d = $("#pin-d"); d.classList.remove("shake"); void d.offsetWidth; d.classList.add("shake"); if (navigator.vibrate) navigator.vibrate(80); };

 async function full() {
  const c = code; code = ""; show();
  if (mode === "new") { first = c; mode = "again"; say(""); return title(); }
  if (mode === "again") {
   if (c !== first) { mode = "new"; first = null; title(); shake(); return say("I due PIN non erano uguali. Ripartiamo.", true); }
   const s = salt(); put(KEY, { s, h: await hash(c, s) }); return open();
  }
  if (Date.now() < waitTill) return say("Troppi tentativi: aspettate qualche secondo.", true);
  const k = get(KEY);
  if (k && await hash(c, k.s) === k.h) { wrong = 0; return open(); }
  wrong++; shake();
  if (wrong >= 5) { waitTill = Date.now() + 30e3; wrong = 0; say("PIN sbagliato cinque volte: riprovate tra 30 secondi.", true); }
  else say("PIN non corretto.", true);
 }
 function key(k) {
  if (k === "del") { code = code.slice(0, -1); show(); return; }
  if (code.length >= 4) return;
  code += k; show(); say("");
  if (code.length === 4) setTimeout(full, 120);
 }
 $("#pin-pad").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) key(b.dataset.k); });
 document.addEventListener("keydown", e => { if (!P.classList.contains("on")) return; if (/^\d$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("del"); });

 let booted = false;
 function open() {
  if ($("#pin-keep").checked) put(OK, Date.now() + DAYS * 864e5); else put(OK, null);
  P.classList.remove("on"); document.body.classList.add("unlocked");
  if (booted) return; booted = true;
  window.MC = { demo: true, solo: true };
  const s = document.createElement("script"); s.src = "../admin/app.js?v=34";
  s.onload = () => { const x = document.createElement("script"); x.src = "../admin/social.js?v=14"; document.body.append(x); };
  document.body.append(s);
 }
 function lock() { put(OK, null); code = ""; show(); say(""); mode = get(KEY) ? "enter" : "new"; title(); P.classList.add("on"); document.body.classList.remove("unlocked"); }
 $("#lock").onclick = lock;

 const ok = get(OK);
 if (get(KEY) && ok && ok > Date.now()) open(); else { title(); P.classList.add("on"); }

 // install: Chrome's own prompt where it exists, a short hint on iPhone
 let ask = null;
 window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; $("#pin-inst").hidden = false; });
 $("#pin-inst").onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; $("#pin-inst").hidden = true; };
 const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
 if (/iPhone|iPad/.test(navigator.userAgent) && !standalone) $("#pin-ios").hidden = false;
 if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
