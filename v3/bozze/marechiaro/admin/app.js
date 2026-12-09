/* Marechiaro, management draft. Everything lives in this browser (localStorage); the bookings are demo data. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayName = (s, o = { weekday: "short" }) => new Date(s + "T12:00").toLocaleDateString("it-IT", o);
const longDate = s => new Date(s + "T12:00").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
const isMon = s => new Date(s + "T12:00").getDay() === 1;
const uid = () => Math.random().toString(36).slice(2, 9);
// the article already on the site, as the first one in the panel
const ARTS_SEED = () => [{ id: "a1", on: true, mag: "PIÙ Salute&Benessere", issue: "Speciale Trentino Alto Adige", date: "", page: "59",
 t: "Pesce fresco a Bolzano", tde: "Frischer Fisch in Bozen", sub: "Il Ristorante Marechiaro e la famiglia D'Elia", subde: "Das Restaurant Marechiaro und die Familie D'Elia",
 p: "Un ritratto del ristorante e della famiglia D'Elia: il pesce che arriva ogni giorno dal mercato ittico di Milano, la cucina leggera del Sud e l'accoglienza in sala.",
 pde: "Ein Porträt des Restaurants und der Familie D'Elia: Fisch, der täglich vom Fischmarkt in Mailand kommt, die leichte Küche des Südens und die Gastfreundschaft im Saal.",
 body: "Nel cuore di Bolzano, il Ristorante Marechiaro porta in tavola il mare del Sud. La famiglia D'Elia viene da Napoli e fa ristorazione da generazioni: oggi in sala ci sono Alessandro e Giuseppe, che accolgono gli ospiti come a casa. Il pesce arriva ogni giorno dal mercato ittico di Milano e la cucina lo tratta con mano leggera, perché resti il sapore del mare. Preparazioni semplici, materia prima scelta con cura e un servizio attento: è la formula di un locale piccolo ed elegante, che a Bolzano ha trovato il suo pubblico. Accanto al pesce, la pizza dal forno a legna e i piatti di terra per chi preferisce.",
 bodyde: "Im Herzen von Bozen bringt das Restaurant Marechiaro das Meer des Südens auf den Tisch. Die Familie D'Elia stammt aus Neapel und ist seit Generationen in der Gastronomie tätig: Heute empfangen Alessandro und Giuseppe die Gäste im Saal wie zu Hause. Der Fisch kommt täglich vom Fischmarkt in Mailand, und die Küche behandelt ihn mit leichter Hand, damit der Geschmack des Meeres bleibt. Einfache Zubereitungen, sorgfältig ausgewählte Zutaten und aufmerksamer Service: Das ist die Formel eines kleinen, eleganten Lokals, das in Bozen sein Publikum gefunden hat. Neben dem Fisch gibt es Pizza aus dem Holzofen und Gerichte vom Land.",
 q: "Chi lo conosce lo sa. E ci torna.", qde: "Wer es kennt, weiß es. Und kommt wieder.", img: "05", url: "" }];
const initials = n => n.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
const TODAY = iso(new Date());
// the service the overview talks about: today, or the next open day when today is a Monday
const FOCUS = isMon(TODAY) ? iso(addDays(new Date(), 1)) : TODAY;
const FOCUS_IS_TODAY = FOCUS === TODAY;

const LUNCH = ["12:00", "12:30", "13:00", "13:30"];
const DINNER = ["18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
const svc = t => (t < "16:00" ? "pranzo" : "cena");
const ST = { pending: "Da confermare", confirmed: "Confermata", seated: "Arrivati", cancelled: "Cancellata", noshow: "Non presentato" };

/* ---------- demo data ---------- */
function demo() {
 const tables = [
  ...[2, 2, 4, 4, 2, 6, 4, 2, 4, 8, 2, 4].map((s, i) => ({ id: "T" + (i + 1), seats: s, zone: "sala" })),
  ...[2, 4, 4, 2, 6, 4].map((s, i) => ({ id: "V" + (i + 1), seats: s, zone: "veranda" }))
 ];
 const names = [["Marco Pedrotti", "it"], ["Anna Gruber", "de"], ["Lukas Mair", "de"], ["Giulia Rizzi", "it"], ["Thomas Pichler", "de"], ["Elena Ferrari", "it"], ["Martin Kofler", "de"], ["Chiara Bonetti", "it"], ["Stefan Oberhofer", "de"], ["Francesca Zanon", "it"], ["Katharina Ladurner", "de"], ["Davide Moser", "it"], ["Sabine Unterkircher", "de"], ["Luca Benedetti", "it"], ["Paolo Esposito", "it"], ["Verena Hofer", "de"], ["Roberto Galli", "it"], ["Monika Rainer", "de"], ["Alessia Conte", "it"], ["Georg Plattner", "de"]];
 const notes = ["", "", "", "Anniversario di matrimonio", "Allergia ai crostacei", "", "Seggiolone per un bambino", "Celiaca", "", "Cena di lavoro", "", "Compleanno, portano una torta"];
 let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
 const res = [];
 for (let d = -1; d < 14; d++) {
  const day = iso(addDays(new Date(), d)); if (isMon(day)) continue;
  const n = day === FOCUS ? 16 : Math.round(6 + rnd() * 10);
  for (let k = 0; k < n; k++) {
   const lunch = rnd() < .22, slots = lunch ? LUNCH : DINNER;
   const [name, lang] = names[(k * 7 + (d + 1) * 3) % names.length];
   const people = [2, 2, 2, 2, 3, 4, 4, 5, 6, 2][Math.floor(rnd() * 10)];
   let status = d < 0 ? "seated" : day === FOCUS ? (k < 3 ? "pending" : k === 3 ? "cancelled" : "confirmed") : (d < 4 && rnd() < .1 ? "pending" : "confirmed");
   res.push({ id: uid(), name, lang, phone: "+39 3" + Math.floor(10 + rnd() * 89) + " " + Math.floor(1000000 + rnd() * 8999999), people, date: day, time: slots[Math.floor(rnd() * slots.length)], status, table: "", where: "", notes: notes[Math.floor(rnd() * notes.length)], source: rnd() < .62 ? "sito" : "telefono", created: iso(addDays(new Date(), d - 1 - Math.floor(rnd() * 5))) });
  }
 }
 res.filter(r => r.status === "pending").forEach((r, i) => { r.source = "sito"; if (r.date === FOCUS && svc(r.time) === "pranzo") r.time = "20:00"; r.at = Date.now() - [40, 95, 260, 1500, 3000][i % 5] * 60000; r.hist = [{ v: 3, n: 0 }, { v: 0, n: 0 }, { v: 1, n: 1 }][i % 3]; });
 // seat a few of tonight's early bookings so the plan is not empty
 const tonight = res.filter(r => r.date === FOCUS && r.status === "confirmed" && svc(r.time) === "cena").sort((a, b) => a.time.localeCompare(b.time));
 const free = tables.slice();
 tonight.slice(0, 7).forEach((r, i) => { const t = free.find(t => t.seats >= r.people && (r.where ? t.zone === r.where : true)); if (t) { r.table = t.id; free.splice(free.indexOf(t), 1); } if (i < 2 && FOCUS_IS_TODAY) r.status = "seated"; });
 const menu = [
  { cat: "Antipasti di mare", de: "Vorspeisen vom Meer", dishes: [] },
  { cat: "Antipasti di terra", de: "Vorspeisen vom Land", dishes: [] },
  { cat: "Primi di mare", de: "Erste Gänge vom Meer", dishes: [
   ["Tagliolini al ragù d'astice", "Scampi e vongole", "Hummerragout, Scampi und Venusmuscheln", "p"],
   ["Spaghettoni quadrati alla granseola", "", "Mit Seespinne", ""],
   ["Linguine all'astice", "Con pomodorini", "Hummer und Kirschtomaten", ""],
   ["Linguine all'aragostella nostrana", "", "Mit heimischer Languste", ""],
   ["Gnocchi di patate alla tarantina", "In bianco, cozze, vongole veraci e bottarga di tonno", "Miesmuscheln, Venusmuscheln und Thunfisch-Bottarga", ""],
   ["Tagliolini al branzino", "Limone emulsionato e zenzero", "Wolfsbarsch, emulgierte Zitrone und Ingwer", ""],
   ["Spaghetti allo scoglio", "Molluschi e crostacei secondo il mercato", "Muscheln und Krustentiere je nach Markt", ""],
   ["Linguine alla Ciro", "Acciughe del Mar Cantabrico", "Sardellen aus dem Kantabrischen Meer", "p"],
   ["Risotto Acquerello ai molluschi e crostacei", "Servito in padella e impiattato al tavolo", "In der Pfanne serviert, am Tisch angerichtet", "g"],
   ["Risotto Acquerello al ragù di polpo", "Servito in padella e impiattato al tavolo", "In der Pfanne serviert, am Tisch angerichtet", "g"],
   ["Fusilloni al nero, sì ma di calamaro!", "Calamaretti interi grigliati e due pomodorini", "Ganze gegrillte Babykalmare und zwei Kirschtomaten", "p"]
  ] },
  { cat: "Primi di terra", de: "Erste Gänge vom Land", dishes: [] },
  { cat: "Secondi di mare", de: "Zweite Gänge vom Meer", dishes: [["Grigliata di gamberoni e calamari", "Con zucchine", "Mit Zucchini", ""], ["Calamari fritti", "", "", ""]] },
  { cat: "Secondi di terra", de: "Zweite Gänge vom Land", dishes: [] },
  { cat: "Pizze", de: "Pizzen", dishes: [] },
  { cat: "Dolci", de: "Desserts", dishes: [] }
 ].map(c => ({ ...c, dishes: c.dishes.map(([n, d, dd, f]) => ({ id: uid(), n, nde: n, d, dde: dd, price: "", flags: f, on: true })) }));
 return {
  tables, res, menu,
  fish: { on: true, img: "../web/18.jpg", sample: true, t: "", tde: "", p: "", pde: "", price: "" },
  arts: ARTS_SEED(),
  week: [1, 2, 3, 4, 5, 6, 0].map(d => ({ d, open: d !== 1, l: ["12:00", "14:00"], c: ["18:00", "24:00"] })),
  closures: [],
  rules: { online: true, maxOnline: 7, days: 14, notice: 2, cap: 24 },
  ui: { view: "home", day: FOCUS, svc: new Date().getHours() < 16 ? "pranzo" : "cena", req: "", plang: "it" }
 };
}

// MC comes from auth.js: demo (this browser only) or signed in, with the restaurant's data from Firestore
const MC = window.MC || { demo: true };
const ADMIN = MC.demo || MC.admin;
// draft only: the site's draft bar picks card guarantee or 50 € deposit; the panel follows it
let CAPARRA = false; try { CAPARRA = localStorage.getItem("mc-pay") === "caparra"; } catch (e) {}
let S;
if (MC.demo) { try { S = JSON.parse(localStorage.getItem("mc-admin-v7")); } catch (e) {} }
else S = MC.state;
if (!S || !S.res) S = demo();
if (!S.ui) S.ui = demo().ui;
if (!S.closures) S.closures = [];
if (!Array.isArray(S.arts)) S.arts = ARTS_SEED();
S.arts.forEach(a => { if (a.id === "a1" && !a.body) Object.assign(a, { ...ARTS_SEED()[0], on: a.on }); });
S.ui.day = S.ui.day < TODAY ? FOCUS : S.ui.day;
const save = () => {
 const out = { ...S, fish: { ...S.fish, img: S.fish.img.startsWith("data:") ? "../web/18.jpg" : S.fish.img } };
 if (MC.demo) { try { localStorage.setItem("mc-admin-v7", JSON.stringify(out)); } catch (e) {} }
 else MC.push(out);
};
// a change made on another tablet arrives here
window.MC_apply = d => { Object.assign(S, d); renderNav(); if (!$("#sheet").classList.contains("on")) render(); };

/* ---------- toast ---------- */
function toast(msg, icon = "check-circle", undo) {
 const t = document.createElement("div"); t.className = "toast";
 t.innerHTML = `<i class="ph ph-${icon}"></i><span>${msg}</span>${undo ? '<button type="button">Annulla</button>' : ""}`;
 if (undo) t.querySelector("button").onclick = () => { undo(); t.remove(); };
 $("#toasts").append(t); setTimeout(() => t.remove(), 4200);
}

/* ---------- navigation ---------- */
// the "sala" role sees the service only; site and settings are for administrators
const VIEWS = [
 ["home", "Home", "house", "Home"], ["serv", "Servizio", "fork-knife", "Servizio"], ["req", "Richieste", "tray", "Richieste"],
 ...(ADMIN ? [["h", "Impostazioni"], ["social", "Social", "instagram-logo", "Social"], ["arts", "Articoli", "newspaper", "Articoli"], ["hours", "Orari e regole", "clock", "Orari"], ["account", "Account", "users-three", "Account"]] : [])
];
const pendingCount = () => S.res.filter(r => r.status === "pending" && r.date >= TODAY).length;
function renderNav() {
 const pc = pendingCount();
 $("#nav").innerHTML = VIEWS.map(v => v[0] === "h" ? `<div class="nav-h">${v[1]}</div>` : `<button data-go="${v[0]}" ${S.ui.view === v[0] ? 'aria-current="page"' : ""}><i class="ph ph-${v[2]}"></i><span class="lb">${v[1]}</span><span class="ls">${v[3]}</span>${v[0] === "req" && pc ? `<span class="cnt">${pc}</span>` : ""}</button>`).join("");
 $("#mnav").innerHTML = VIEWS.filter(v => v[0] !== "h").map(v => `<button data-go="${v[0]}" ${S.ui.view === v[0] ? 'aria-current="page"' : ""}><i class="ph ph-${v[2]}"></i>${v[3]}${v[0] === "req" && pc ? `<span class="cnt">${pc}</span>` : ""}</button>`).join("");
 $("#bellc").textContent = pc; $("#bellc").style.display = pc ? "" : "none";
}
function go(v) {
 if (MC.solo) v = "social";
 if (!VIEWS.some(x => x[0] === v)) v = "home";
 REQ_MODE = "";
 S.ui.view = v; save();
 $$(".view").forEach(s => s.classList.toggle("on", s.dataset.view === v));
 $("#ttl").textContent = VIEWS.find(x => x[0] === v)[1];
 renderNav(); render();
 $(".main").scrollTo({ top: 0 }); enter($(".view.on"));
}
function render() { ({ home: rHome, serv: rServ, req: rReq, fish: rFish, social: () => window.rSocial && rSocial(), arts: rArts, hours: rHours, account: rAccount })[S.ui.view](); }
function refresh() { save(); renderNav(); render(); if (FLASH) setTimeout(() => { FLASH = ""; }, 50); }

/* ---------- shared bits ---------- */
const pill = s => `<span class="pill s-${s}">${ST[s]}</span>`;
const capacity = () => S.tables.reduce((a, t) => a + t.seats, 0);
const active = r => r.status !== "cancelled" && r.status !== "noshow";
function actBtns(r) {
 if (r.status === "pending") return `<button class="btn sm ok" data-set="confirmed" data-id="${r.id}" aria-label="Conferma"><i class="ph ph-check"></i><span class="bl">Conferma</span></button><button class="btn sm no" data-set="cancelled" data-id="${r.id}" aria-label="Rifiuta"><i class="ph ph-x"></i><span class="bl">Rifiuta</span></button>`;
 if (r.status === "confirmed") return `<button class="btn sm sec" data-set="seated" data-id="${r.id}" aria-label="Arrivati"><i class="ph ph-door-open"></i><span class="bl">Arrivati</span></button>`;
 return "";
}
function setStatus(id, st) {
 const r = S.res.find(x => x.id === id), prev = r.status; r.status = st; FLASH = id;
 if (st === "cancelled") r.table = "";
 refresh();
 const msg = { confirmed: prev === "seated" ? `Arrivo di ${esc(r.name)} annullato.` : `Confermata. ${esc(r.name)} riceve la conferma.`, cancelled: `Prenotazione di ${esc(r.name)} cancellata.`, seated: `${esc(r.name)}: arrivati.`, pending: "Rimessa in attesa." }[st];
 toast(msg, st === "cancelled" ? "x-circle" : "check-circle", () => { r.status = prev; refresh(); });
}

/* ---------- shared counts ---------- */
// booked = a table is really taken; a request from the site is not, until someone says yes
const booked = r => r.status === "confirmed" || r.status === "seated";
const ppl = list => list.reduce((a, r) => a + r.people, 0);
const ofSvc = (d, s) => S.res.filter(r => r.date === d && svc(r.time) === s);
const dayLabel = d => d === TODAY ? "oggi" : d === iso(addDays(new Date(), 1)) ? "domani" : dayName(d, { weekday: "short", day: "numeric" });
// language of the guest: the tag on the row and the language of every message sent to them
const LANGS = [["it", "IT"], ["de", "DE"], ["en", "EN"]];
const LANG_IN = { de: " in tedesco", en: " in inglese" };
const langTag = r => r.lang && r.lang !== "it" ? ` <span class="tag">${r.lang.toUpperCase()}</span>` : "";
const langPick = (cur, key) => `<div class="seg lang" role="group" aria-label="Lingua del cliente">${LANGS.map(([k, l]) => `<button type="button" data-${key}="${k}" aria-pressed="${cur === k}">${l}</button>`).join("")}</div>`;
const PERS = n => n + (n > 1 ? " persone" : " persona");
const cardOf = r => `${["Visa", "Mastercard", "Visa"][r.id.length % 3]} •••• ${String(1000 + (String(r.phone).replace(/\D/g, "").slice(-4) % 9000)).slice(-4)}`;
// people arriving at each time of that service, the same limit the site uses for online bookings
function slotLoad(d, s, skip) {
 const list = ofSvc(d, s).filter(r => booked(r) && r.id !== skip);
 return (s === "pranzo" ? LUNCH : DINNER).map(t => ({ t, n: ppl(list.filter(r => r.time === t)) }));
}
// what the restaurant knows about this guest from earlier bookings (same phone)
function history(r) {
 if (r.hist) return r.hist;
 const ph = String(r.phone).replace(/\D/g, ""); if (!ph) return { v: 0, n: 0 };
 const old = S.res.filter(x => x.id !== r.id && x.date < TODAY && String(x.phone).replace(/\D/g, "") === ph);
 return { v: old.filter(x => x.status === "seated").length, n: old.filter(x => x.status === "noshow").length };
}
const guarLine = r => r.source !== "sito" ? "" : CAPARRA
 ? `<span><i class="ph ph-coins"></i>caparra 50 €${r.rimborso ? " restituita" : ""}</span>`
 : `<span><i class="ph ph-credit-card"></i>carta a garanzia${r.penale ? `, penale ${r.penale} €` : ""}</span>`;

const noteChip = r => {
 const n = (r.notes || "").toLowerCase(); if (!n) return "";
 const [ic, cl] = /allerg|celiac|intoller/.test(n) ? ["warning-circle", "al"] : /compleann|anniversar|torta/.test(n) ? ["cake", ""] : /seggiolon|bambin/.test(n) ? ["baby", ""] : ["note-pencil", ""];
 return `<span class="nc ${cl}"><i class="ph ph-${ic}"></i>${esc(r.notes)}</span>`;
};

/* ---------- home: tonight, what is waiting for you, who comes next, the week ---------- */
function rHome() {
 const now = new Date(), h = now.getHours(), cap = capacity(), hhmm = pad(h) + ":" + pad(now.getMinutes());
 const d = FOCUS, sv = d === TODAY && h < 15 ? "pranzo" : "cena", when = (d === TODAY ? "Oggi" : "Domani") + (sv === "pranzo" ? " a pranzo" : " a cena");
 const list = ofSvc(d, sv).filter(booked), p = ppl(list), here = ppl(list.filter(r => r.status === "seated"));
 const load = slotLoad(d, sv), top = Math.max(S.rules.cap || 24, ...load.map(s => s.n));
 const has = re => list.filter(r => re.test((r.notes || "").toLowerCase())).length;
 const know = [[has(/allerg|celiac|intoller/), "warning-circle", "allergia", "allergie", "al"], [has(/compleann|anniversar|torta/), "cake", "festa", "feste", ""], [has(/seggiolon|bambin/), "baby", "seggiolone", "seggioloni", ""], [list.filter(r => r.lang && r.lang !== "it").length, "translate", "tavolo straniero", "tavoli stranieri", ""]].filter(k => k[0]);
 // what needs a person: requests, proposals waiting for the guest, money to settle
 const pend = reqList(), open = pend.filter(r => !r.prop), prop = pend.filter(r => r.prop);
 const money = CAPARRA ? S.res.filter(r => r.source === "sito" && r.status === "cancelled" && !r.rimborso && r.date >= TODAY)
  : S.res.filter(r => r.source === "sito" && r.status === "noshow" && !r.penale);
 const names = a => a.slice(0, 2).map(r => esc(r.name.split(" ")[0])).join(", ") + (a.length > 2 ? ` e altri ${a.length - 2}` : "");
 const todo = [
  open.length && `<button class="td" data-go="req"><i class="ph ph-tray td-i wait"></i><span><b>${open.length === 1 ? "1 richiesta da decidere" : open.length + " richieste da decidere"}</b><small>${names(open)}</small></span><i class="ph ph-caret-right"></i></button>`,
  prop.length && `<button class="td" data-go="req"><i class="ph ph-paper-plane-tilt td-i in"></i><span><b>${prop.length === 1 ? "1 proposta di orario" : prop.length + " proposte di orario"}</b><small>aspettano la risposta del cliente</small></span><i class="ph ph-caret-right"></i></button>`,
  ...money.slice(0, 2).map(r => `<button class="td" data-open="${r.id}"><i class="ph ph-${CAPARRA ? "coins" : "credit-card"} td-i no"></i><span><b>${CAPARRA ? "Caparra da restituire" : "Non si è presentato"}</b><small>${esc(r.name)}, ${dayLabel(r.date)} alle ${r.time}${CAPARRA ? "" : ` · penale ${30 * r.people} €?`}</small></span><i class="ph ph-caret-right"></i></button>`),
  ADMIN && window.sxDue && sxDue() && `<button class="td" data-go="social" data-sxcal><i class="ph ph-instagram-logo td-i wait"></i><span><b>${sxDue() === 1 ? "1 post da pubblicare adesso" : sxDue() + " post da pubblicare adesso"}</b><small>un tocco e si apre Instagram</small></span><i class="ph ph-caret-right"></i></button>`,
  ADMIN && window.sxBadge && sxBadge() && `<button class="td" data-go="social" data-sxcal><i class="ph ph-instagram-logo td-i in"></i><span><b>${sxBadge() === 1 ? "1 post da approvare" : sxBadge() + " post da approvare"}</b><small>preparati da AK Design per Instagram</small></span><i class="ph ph-caret-right"></i></button>`,
  !S.rules.online && `<button class="td" data-go="hours"><i class="ph ph-pause-circle td-i wait"></i><span><b>Prenotazioni dal sito in pausa</b><small>riattivatele da Orari e regole</small></span><i class="ph ph-caret-right"></i></button>`
 ].filter(Boolean);
 const next = list.filter(r => r.status === "confirmed" && (d !== TODAY || r.time >= hhmm)).sort((a, b) => a.time.localeCompare(b.time)).slice(0, 5);
 const week = [...Array(7)].map((_, i) => { const x = iso(addDays(new Date(), i)), b = S.res.filter(r => r.date === x && booked(r)); return { d: x, closed: isMon(x), l: ppl(b.filter(r => svc(r.time) === "pranzo")), c: ppl(b.filter(r => svc(r.time) === "cena")) }; });
 const wtop = Math.max(1, ...week.map(w => w.l + w.c)), C = 2 * Math.PI * 52, pct = Math.min(1, p / cap);
 const name = MC.demo ? "Alessandro" : String(MC.user?.nome || "").split(" ")[0], f = S.fish;
 $("#v-home").innerHTML = `
  <div class="hm-hello"><div><h2>${h < 12 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera"}${name ? ", " + esc(name) : ""}.</h2><p>${longDate(TODAY).replace(/^./, c => c.toUpperCase())}${d !== TODAY ? " · oggi siete chiusi, ecco domani" : ""}</p></div>
   <button class="hm-live ${S.rules.online ? "" : "off"}" data-go="hours"><i></i>${S.rules.online ? "Prenotazioni dal sito attive" : "Prenotazioni dal sito in pausa"}</button></div>
  <div class="hm-g">
   <div class="card hm-svc">
    <button class="hm-top" data-go="serv" data-day="${d}" data-svc="${sv}">
     <svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="on" cx="60" cy="60" r="52" style="--c:${C};--o:${C * (1 - pct)}"/></svg>
     <span class="hm-txt"><small>${when}</small><b class="num"><span data-count="${p}">${p}</span><em> persone su ${cap}</em></b><span>${list.length} prenotazioni${d === TODAY && here ? ` · ${here} già arrivate` : ""}</span></span>
     <i class="ph ph-arrow-right hm-go"></i></button>
    <div class="hm-slots" aria-label="Arrivi per orario">${load.map((s, i) => `<div class="hs ${s.n >= (S.rules.cap || 24) ? "full" : ""}"><span class="hs-n num">${s.n || ""}</span><span class="hs-b"><i style="--h:${100 * s.n / top}%;--i:${i}"></i></span><small class="num">${s.t}</small></div>`).join("")}</div>
    <div class="hm-know">${know.length ? know.map(([n, ic, one, many, cl]) => `<span class="nc ${cl}"><i class="ph ph-${ic}"></i>${n} ${n === 1 ? one : many}</span>`).join("") : `<span class="mute">Nessuna nota particolare per questo servizio.</span>`}</div>
   </div>
   <div class="card hm-todo"><div class="card-h"><h2>Da fare</h2><span class="sp"></span>${todo.length ? `<span class="cnt-b">${todo.length}</span>` : ""}</div>
    <div class="td-l">${todo.length ? todo.join("") : `<div class="empty"><i class="ph ph-check-circle"></i>Niente in sospeso. Buon servizio.</div>`}</div></div>
  </div>
  <div class="hm-g">
   <div class="card"><div class="card-h"><h2>Prossimi arrivi</h2><span class="sp"></span><button class="btn sm ghost" data-go="serv" data-day="${d}" data-svc="${sv}">Tutta la lista</button></div>
    <div class="ar-l">${next.length ? next.map(r => `<div class="ar" data-open="${r.id}"><b class="num">${r.time}</b><span class="ar-n">${esc(r.name)}${langTag(r)}<small>${PERS(r.people)}${r.notes ? " · " + esc(r.notes) : ""}</small></span>${d === TODAY ? `<button class="btn sec sm" data-set="seated" data-id="${r.id}"><i class="ph ph-door-open"></i>Arrivati</button>` : ""}</div>`).join("") : `<div class="empty"><i class="ph ph-moon-stars"></i>Nessun altro arrivo ${d === TODAY ? "oggi" : "domani"}.</div>`}</div></div>
   <div class="card hm-week"><div class="card-h"><h2>Prossimi 7 giorni</h2><span class="sp"></span><span class="lg"><i class="l"></i>pranzo <i class="c"></i>cena</span></div>
    <div class="wk">${week.map((w, i) => `<button class="wk-d ${w.closed ? "closed" : ""} ${w.d === d ? "now" : ""}" data-go="serv" data-day="${w.d}" ${w.closed ? "disabled" : ""}><span class="wk-n num">${w.closed ? "" : w.l + w.c}</span><span class="wk-b" style="--i:${i}"><i class="c" style="--h:${100 * w.c / wtop}%"></i><i class="l" style="--h:${100 * w.l / wtop}%"></i></span><small>${w.closed ? "chiuso" : w.d === TODAY ? "oggi" : dayName(w.d)}</small></button>`).join("")}</div></div>
  </div>
  ${ADMIN ? `<button class="card hm-fish" data-go="social"><span class="img" style="background-image:url('${f.img}')"></span><span><small>Pescato del giorno · ${f.on ? "sul sito" : "nascosto"}</small><b>${esc(f.t) || "Ancora senza testo: una foto e due righe bastano."}</b></span><span class="btn sec sm">Aggiorna</span></button>` : ""}`;
}

/* ---------- motion: views come in once, numbers count, bars grow; a tap leaves a short mark on the row ---------- */
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
let FLASH = "";
function enter(v) {
 if (!v || CALM) return;
 $$(".gc,.hm-t,.rq-i,.wk-d,.card,.tl-t,.td,.ar", v).forEach((el, i) => el.style.setProperty("--i", Math.min(i, 14)));
 v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter");
 clearTimeout(v._t); v._t = setTimeout(() => v.classList.remove("enter"), 1400);
 $$("[data-count]", v).forEach(el => {
  const to = +el.dataset.count, t0 = performance.now(); if (!to) return;
  const step = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); };
  el.textContent = "0"; requestAnimationFrame(step);
 });
}

/* ---------- service: the evening (or lunch) as staff see it ---------- */
function rServ() {
 const q = $("#q").value.trim().toLowerCase();
 if (q) return rSearch(q);
 const d = S.ui.day, sv = S.ui.svc === "pranzo" ? "pranzo" : "cena", cap = capacity();
 const all = ofSvc(d, sv).sort((a, b) => a.time.localeCompare(b.time));
 const list = all.filter(booked), pend = all.filter(r => r.status === "pending"), gone = all.filter(r => r.status === "cancelled" || r.status === "noshow");
 const p = ppl(list), here = ppl(list.filter(r => r.status === "seated"));
 const days = [...Array(14)].map((_, i) => iso(addDays(new Date(), i)));
 const groups = []; list.forEach(r => { let G = groups[groups.length - 1]; if (!G || G.t !== r.time) groups.push(G = { t: r.time, rs: [] }); G.rs.push(r); });
 $("#v-serv").innerHTML = `
  <div class="days">${days.map(x => `<button class="day ${isMon(x) ? "closed" : ""}" data-day="${x}" aria-pressed="${x === d}"><small>${x === TODAY ? "Oggi" : dayName(x)}</small><b class="num">${+x.slice(8)}</b><span>${isMon(x) ? "Chiuso" : ppl(S.res.filter(r => r.date === x && booked(r))) + " pers."}</span></button>`).join("")}</div>
  <div class="sv-head">
   <div class="seg" role="group" aria-label="Servizio">${[["pranzo", "Pranzo"], ["cena", "Cena"]].map(([k, l]) => `<button data-svc="${k}" aria-pressed="${sv === k}">${l}</button>`).join("")}</div>
   <div class="sv-sum"><b class="num">${p}</b> persone prenotate su ${cap} posti<small>${list.length} prenotazioni${d === TODAY ? ` · ${here} persone già arrivate` : ""}</small></div>
   <div class="fill" aria-hidden="true"><i style="width:${Math.min(100, 100 * p / cap)}%"></i></div>
  </div>
  ${pend.length ? `<button class="sv-req" data-go="req"><i class="ph ph-bell-ringing"></i><span><b>${pend.length === 1 ? "1 richiesta dal sito" : pend.length + " richieste dal sito"}</b> per questo servizio ${pend.length === 1 ? "aspetta" : "aspettano"} una risposta</span><span class="sp"></span>Rispondi<i class="ph ph-arrow-right"></i></button>` : ""}
  ${isMon(d) ? `<div class="card"><div class="empty"><i class="ph ph-moon"></i>Il lunedì il ristorante è chiuso.</div></div>`
   : list.length ? `<div class="tl">${groups.map(G => `<div class="tl-slot"><div class="tl-t"><b class="num">${G.t}</b><small>${ppl(G.rs)} pers.</small></div><div class="tl-c">${G.rs.map(row).join("")}</div></div>`).join("")}</div>`
   : `<div class="card"><div class="empty"><i class="ph ph-calendar-blank"></i>Nessuna prenotazione a ${sv} ${dayLabel(d)}.<br><button class="btn sec" style="margin-top:14px" data-new>Aggiungi una prenotazione</button></div></div>`}
  ${gone.length ? `<details class="sv-gone"><summary>${gone.length} ${gone.length === 1 ? "cancellata o non presentata" : "cancellate o non presentate"}</summary><div class="tl-c">${gone.map(row).join("")}</div></details>` : ""}`;
}
// one row per booking: tap the row to change it, the big button marks the arrival
function row(r) {
 const act = r.status === "confirmed" ? `<button class="btn sec big" data-set="seated" data-id="${r.id}"><i class="ph ph-door-open"></i>Arrivati</button>`
  : r.status === "seated" ? `<button class="btn big here" data-set="confirmed" data-id="${r.id}" aria-label="Arrivati. Tocca per annullare"><i class="ph ph-check"></i>Arrivati</button>`
  : `<span class="pill s-${r.status}">${ST[r.status]}</span>`;
 return `<div class="gc st-${r.status} ${r.id === FLASH ? "flash" : ""}" data-open="${r.id}">
  <div class="gtb">${r.people}<small>${r.people > 1 ? "persone" : "persona"}</small></div>
  <div class="gnm"><b>${esc(r.name)}${langTag(r)}</b>
   <div class="gm"><span><i class="ph ph-${r.source === "sito" ? "globe-simple" : "phone"}"></i>${r.source === "sito" ? "dal sito" : "al telefono"}</span>${guarLine(r)}${noteChip(r)}</div></div>
  <div class="gact">${act}<button class="btn icon sec" data-open="${r.id}" aria-label="Modifica"><i class="ph ph-pencil-simple"></i></button></div></div>`;
}
function rSearch(q) {
 const hits = S.res.filter(r => r.date >= TODAY && (r.name.toLowerCase().includes(q) || String(r.phone).replace(/\s/g, "").includes(q.replace(/\s/g, "")))).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
 $("#v-serv").innerHTML = `<div class="toolbar"><span class="mute">${hits.length} risultati per "${esc(q)}" da oggi in poi</span><span class="sp"></span><button class="btn sm sec" id="clearq">Cancella ricerca</button></div>
  ${hits.length ? `<div class="tl">${hits.map(r => `<div class="tl-slot"><div class="tl-t"><b class="num">${r.time}</b><small style="text-transform:capitalize">${dayLabel(r.date)}</small></div><div class="tl-c">${row(r)}</div></div>`).join("")}</div>` : `<div class="card"><div class="empty"><i class="ph ph-magnifying-glass"></i>Nessuna prenotazione trovata.</div></div>`}`;
}

/* ---------- requests from the site: decide with the day in front of you ---------- */
const reqList = () => S.res.filter(r => r.status === "pending" && r.date >= TODAY).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
function waited(r) {
 if (!r.at) return "";
 const m = Math.max(1, Math.round((Date.now() - r.at) / 60000));
 return m < 60 ? `aspetta da ${m} min` : m < 1440 ? `aspetta da ${Math.round(m / 60)} ${Math.round(m / 60) === 1 ? "ora" : "ore"}` : `aspetta da ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? "giorno" : "giorni"}`;
}
let REQ_MODE = "", RQS = false;
const NARROW = () => matchMedia("(max-width: 1000px)").matches;
function reqSheet(anim) {
 const r = S.res.find(x => x.id === S.ui.req && x.status === "pending"); if (!r) { closeAll(); return; }
 $("#sheet").setAttribute("aria-label", "Richiesta di " + r.name);
 $("#sheet").innerHTML = `<div class="sh-grab"></div><div class="rq-d in-sheet ${anim && !CALM ? "swap" : ""}">${decide(r, true)}</div>`;
 if (!$("#sheet").classList.contains("on")) { openPanel("#sheet"); document.body.classList.add("sheet-open"); }
}
// the list is a day planner: one block per date, the time on the left, how full that service already is under each name
function rReq() {
 const L = reqList();
 if (!L.length) { $("#v-req").innerHTML = `<div class="card"><div class="empty"><i class="ph ph-check-circle"></i>Nessuna richiesta da decidere.<br>Quando qualcuno prenota dal sito, la richiesta arriva qui.</div></div>`; return; }
 const open = L.filter(r => !r.prop), prop = L.filter(r => r.prop);
 let tab = S.ui.rqTab === "prop" ? "prop" : "open"; if (!(tab === "prop" ? prop : open).length) tab = tab === "prop" ? "open" : "prop";
 const shown = tab === "prop" ? prop : open;
 const sel = shown.find(r => r.id === S.ui.req) || shown[0]; S.ui.req = sel.id;
 const cap = capacity(), days = [...new Set(shown.map(r => r.date))];
 const item = r => {
  const sv = svc(r.time), p = ppl(ofSvc(r.date, sv).filter(booked)), w = r.at ? waited(r).replace("aspetta da ", "") : "";
  return `<button class="rq-i" data-req="${r.id}" aria-pressed="${r.id === sel.id}">
   <span class="rq-t"><b class="num">${r.time}</b><small>${sv}</small></span>
   <span class="rq-m"><span class="rq-n">${esc(r.name)}${langTag(r)}</span><span class="rq-s">${PERS(r.people)}${r.notes ? " · " + esc(r.notes) : ""}</span>
    <span class="rq-f" aria-hidden="true"><i style="width:${Math.min(100, 100 * p / cap)}%"></i></span><span class="rq-fl">${sv === "cena" ? "Cena" : "Pranzo"}: ${p} su ${cap} posti</span></span>
   ${r.prop ? `<span class="rq-st in">→ ${r.prop}</span>` : w ? `<span class="rq-st ${r.date === TODAY ? "wait" : ""}">${w}</span>` : ""}</button>`;
 };
 $("#v-req").innerHTML = `<div class="rq-g">
  <div class="rq-l">
   <div class="seg rq-tabs" role="group" aria-label="Quali richieste"><button data-rqt="open" aria-pressed="${tab === "open"}">Da decidere <span class="c">${open.length}</span></button><button data-rqt="prop" aria-pressed="${tab === "prop"}">Proposte inviate <span class="c">${prop.length}</span></button></div>
   ${tab === "prop" ? `<p class="rq-note">Avete proposto un altro orario. Quando il cliente risponde, la richiesta si chiude da sola.</p>` : ""}
   ${days.map(x => { const rs = shown.filter(r => r.date === x), lbl = dayLabel(x);
    return `<div class="rq-day"><div class="rq-dh"><b>${x === TODAY ? "Oggi" : x === iso(addDays(new Date(), 1)) ? "Domani" : longDate(x).replace(/^./, c => c.toUpperCase())}</b><span>${x === TODAY || lbl === "domani" ? longDate(x) : ""}</span><em>${rs.length}</em></div>${rs.map(item).join("")}</div>`; }).join("")}
  </div>
  ${NARROW() ? "" : `<div class="card rq-d">${decide(sel)}</div>`}</div>`;
 if (NARROW()) { $$("#v-req .rq-i").forEach(b => b.setAttribute("aria-pressed", RQS && b.dataset.req === sel.id)); if (RQS) reqSheet(false); }
}
function decide(r, inSheet) {
 const sv = svc(r.time), cap = capacity(), max = S.rules.cap;
 const day = ofSvc(r.date, sv), p = ppl(day.filter(booked)), others = day.filter(x => x.status === "pending" && x.id !== r.id);
 const load = slotLoad(r.date, sv), mine = load.find(s => s.t === r.time) || { n: 0 };
 const over = mine.n + r.people > max;
 const freer = load.filter(s => s.t !== r.time && s.n + r.people <= max).sort((a, b) => a.n - b.n).slice(0, 2).sort((a, b) => a.t.localeCompare(b.t)).map(s => s.t);
 const h = history(r), sp = 100 / cap;
 const more = REQ_MODE === "alt" ? `<div class="dc-more"><p>Scegliete l'orario da proporre. Il cliente riceve un messaggio${LANG_IN[r.lang] || ""} e conferma con un tocco.</p>
   <div class="sh-times">${load.map(s => { const f = max - s.n, ok = f >= r.people && s.t !== r.time; return `<button data-alt="${s.t}" ${ok ? "" : "disabled"} class="${ok && f < r.people + 4 ? "low" : ""}">${s.t}<small>${s.t === r.time ? "richiesto" : f > 0 ? f + " liberi" : "pieno"}</small></button>`; }).join("")}</div></div>`
  : REQ_MODE === "no" ? `<div class="dc-more"><p>Perché? Il cliente riceve un messaggio gentile${LANG_IN[r.lang] || ""} con questo motivo.</p>
   <div class="sh-chips">${["Siamo al completo", "Quel giorno siamo chiusi", "Gruppo troppo numeroso", "Chiamateci per parlarne"].map(m => `<button data-no="${m}">${m}</button>`).join("")}</div></div>` : "";
 return `
  <div class="dc-top"><div><p class="dc-k"><i class="ph ph-globe-simple"></i>Richiesta dal sito</p><h2>${esc(r.name)}${langTag(r)}</h2>
   <p class="dc-w"><b>${PERS(r.people)}</b> · ${longDate(r.date).replace(/^./, c => c.toUpperCase())} alle <b>${r.time}</b></p></div>
   <span class="dc-call"><a class="btn sec" href="tel:${String(r.phone).replace(/\s/g, "")}"><i class="ph ph-phone"></i>${esc(r.phone)}</a>${inSheet ? `<button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button>` : ""}</span></div>
  ${r.prop ? `<div class="dc-prop"><i class="ph ph-paper-plane-tilt"></i><span>Avete proposto le <b>${r.prop}</b>. Quando il cliente accetta, la prenotazione si conferma da sola.</span><button class="btn sm sec" data-rq="acc">Ha accettato</button></div>` : ""}
  <div class="dc-sec"><div class="dc-h"><b>Com'è ${dayLabel(r.date)} a ${sv}</b><span>${p} su ${cap} posti${others.length ? ` · altre ${others.length} richieste in attesa` : ""}</span></div>
   <div class="fill two" aria-hidden="true"><i style="width:${Math.min(100, p * sp)}%"></i><i class="nw" style="width:${Math.min(100 - p * sp, r.people * sp)}%"></i></div>
   <div class="sl">${load.map(s => { const me = s.t === r.time, tot = s.n + (me ? r.people : 0), w = v => Math.min(100, 100 * v / max);
    return `<div class="sl-r ${me ? "me" : ""} ${tot > max ? "full" : ""}"><span class="sl-t num">${s.t}</span><span class="sl-b"><i style="width:${w(s.n)}%"></i>${me ? `<i class="nw" style="width:${Math.max(0, w(tot) - w(s.n))}%"></i>` : ""}</span><span class="sl-n num">${tot}/${max}</span></div>`; }).join("")}</div>
   <p class="dc-tip ${over ? "bad" : ""}"><i class="ph ph-${over ? "warning" : "check-circle"}"></i>${over ? `Alle ${r.time} sareste a ${mine.n + r.people} persone su ${max}.${freer.length ? ` Più liberi: ${freer.join(" e ")}.` : " Questo servizio è quasi pieno."}` : `C'è posto: alle ${r.time} sareste a ${mine.n + r.people} persone su ${max}.`}</p></div>
  <div class="dc-facts">
   <div><small>Cliente</small><b>${h.v ? `Già venuto ${h.v} ${h.v === 1 ? "volta" : "volte"}` : "Prima volta"}</b><span class="${h.n ? "bad" : ""}">${h.n ? `${h.n} ${h.n === 1 ? "volta non si è presentato" : "volte non si è presentato"}` : h.v ? "mai un'assenza" : "nessuno storico"}</span></div>
   <div><small>${CAPARRA ? "Caparra" : "Garanzia"}</small><b>${CAPARRA ? "50 € pagati" : "Carta lasciata"}</b><span>${cardOf(r)}</span></div>
   <div><small>Note</small><b>${r.notes ? esc(r.notes) : "Nessuna"}</b></div>
  </div>
  <div class="dc-act"><button class="btn ok big" data-rq="ok"><i class="ph ph-check"></i>Conferma ${r.time}</button><button class="btn sec big" data-rq="alt" aria-pressed="${REQ_MODE === "alt"}"><i class="ph ph-clock"></i>Altro orario</button><button class="btn sec big" data-rq="no" aria-pressed="${REQ_MODE === "no"}"><i class="ph ph-x"></i>Rifiuta</button></div>
  ${more}`;
}
function reqAct(t) {
 const r = S.res.find(x => x.id === S.ui.req); if (!r) return;
 const D = t.dataset, next = () => { const L = reqList(); S.ui.req = L[0]?.id; REQ_MODE = ""; if (RQS) closeAll(); };
 if (D.rqt) { S.ui.rqTab = D.rqt; S.ui.req = ""; REQ_MODE = ""; rReq(); enter($(".view.on")); return; }
 if (D.req) { S.ui.req = D.req; REQ_MODE = ""; if (NARROW()) { RQS = true; rReq(); reqSheet(true); return; } rReq(); if (!CALM) $(".rq-d")?.classList.add("swap"); return; }
 if (D.rq === "alt" || D.rq === "no") { REQ_MODE = REQ_MODE === D.rq ? "" : D.rq; rReq(); $(".dc-more")?.scrollIntoView({ block: "nearest", behavior: CALM ? "auto" : "smooth" }); return; }
 const prev = { ...r };
 const undo = () => { Object.assign(r, prev); delete r.reason; if (!prev.prop) delete r.prop; S.ui.req = r.id; refresh(); };
 if (D.rq === "ok" || D.rq === "acc") { if (D.rq === "acc") r.time = r.prop; delete r.prop; r.status = "confirmed"; next(); refresh(); toast(`${esc(r.name)} confermata per ${dayLabel(r.date)} alle ${r.time}. Il cliente riceve la conferma.`, "check-circle", undo); return; }
 if (D.alt) { r.prop = D.alt; REQ_MODE = ""; refresh(); toast(`Proposta inviata a ${esc(r.name)}: le ${D.alt} invece delle ${prev.time}. (Simulato nella bozza.)`, "paper-plane-tilt", undo); return; }
 if (D.no) { r.status = "cancelled"; r.reason = D.no; next(); refresh(); toast(`Richiesta di ${esc(r.name)} rifiutata: «${esc(D.no)}». Messaggio inviato.`, "x-circle", undo); }
}

/* ---------- change a booking: one sheet, day, time and people in sight ---------- */
let ED = null;
function openEdit(id) {
 const r = S.res.find(x => x.id === id); if (!r) return;
 if (r.status === "pending") { S.ui.req = id; REQ_MODE = ""; $("#q").value = ""; go("req"); return; }
 ED = { id, date: r.date, time: r.time, people: r.people, lang: r.lang || "it", notes: r.notes || "", sms: true, sure: "" };
 drawEdit(); openPanel("#sheet"); document.body.classList.add("sheet-open");
}
function drawEdit() {
 const e = ED, r = S.res.find(x => x.id === e.id), max = S.rules.cap, tomorrow = iso(addDays(new Date(), 1));
 const days = [...Array(14)].map((_, i) => iso(addDays(new Date(), i))); if (!days.includes(e.date)) days.push(e.date);
 const now = new Date(), soon = pad(now.getHours()) + ":" + pad(now.getMinutes());
 const times = (s, list) => { const load = slotLoad(e.date, s, r.id); return `<div class="sh-times">${list.map(t => { const f = max - load.find(x => x.t === t).n, past = e.date === TODAY && t < soon && t !== r.time, full = f < e.people;
  return `<button data-et="${t}" aria-pressed="${e.time === t}" class="${!full && f < e.people + 4 ? "low" : ""}" ${past ? "disabled" : ""}>${t}<small>${past ? "passato" : full ? "pieno" : f + " liberi"}</small></button>`; }).join("")}</div>`; };
 const changed = e.date !== r.date || e.time !== r.time || e.people !== r.people;
 const fmt = (d, t, p) => `<span style="text-transform:capitalize">${dayLabel(d)}</span> · ${t} · ${PERS(p)}`;
 const fullNow = max - slotLoad(e.date, svc(e.time), r.id).find(x => x.t === e.time).n < e.people;
 // the money action shows up only when it makes sense: deposit back after a cancellation, penalty after a no-show
 const money = r.source !== "sito" ? "" : CAPARRA
  ? (r.status === "cancelled" && !r.rimborso ? `<button class="btn sec" data-ex="ref">${e.sure === "ref" ? "Tocca ancora per confermare" : "Restituisci la caparra di 50 €"}</button>` : "")
  : (r.status === "noshow" && !r.penale ? `<button class="btn sec" data-ex="pen">${e.sure === "pen" ? "Tocca ancora per confermare" : `Addebita la penale · ${30 * r.people} €`}</button>` : "");
 const canNoShow = r.status === "confirmed" && (r.date < TODAY || (r.date === TODAY && r.time <= soon));
 $("#sheet").setAttribute("aria-label", "Modifica prenotazione");
 $("#sheet").innerHTML = `
  <div class="sh-grab"></div>
  <div class="sh-h"><h3>${esc(r.name)}</h3>${r.status !== "confirmed" ? `<span class="pill s-${r.status}">${ST[r.status]}</span>` : ""}<span class="sp"></span><a class="btn sec" href="tel:${String(r.phone).replace(/\s/g, "")}"><i class="ph ph-phone"></i>${esc(r.phone)}</a><button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
  <div class="sh-lab">Giorno</div>
  <div class="sh-days">${days.map(d => `<button data-ed="${d}" aria-pressed="${d === e.date}" ${isMon(d) ? "disabled" : ""}><small>${isMon(d) ? "chiuso" : d === TODAY ? "oggi" : d === tomorrow ? "domani" : dayName(d)}</small><b class="num">${+d.slice(8)}</b></button>`).join("")}
   <label class="sh-pick"><i class="ph ph-calendar-plus"></i><small>Altra data</small><input type="date" id="ed-date" min="${TODAY}" value="${e.date}" aria-label="Scegli un'altra data"></label></div>
  <div class="ed-g">
   <div><div class="sh-lab">Persone</div><div class="ed-ppl"><button data-ep="-1" aria-label="Una persona in meno" ${e.people <= 1 ? "disabled" : ""}><i class="ph ph-minus"></i></button><b class="num">${e.people}</b><button data-ep="1" aria-label="Una persona in più"><i class="ph ph-plus"></i></button></div>
    <div class="sh-lab" style="margin-top:18px">Note</div><input class="sh-mini" id="ed-note" value="${esc(e.notes)}" placeholder="Allergie, seggiolone, torta…" autocomplete="off" style="width:100%">
    <div class="sh-lab" style="margin-top:18px">Lingua dei messaggi</div>${langPick(e.lang, "el")}</div>
   <div><div class="sh-lab">Ora · posti ancora liberi</div>${times(svc(e.time), svc(e.time) === "cena" ? DINNER : LUNCH)}
    <button class="ed-sw" data-esw="${svc(e.time) === "cena" ? "pranzo" : "cena"}">Passa a ${svc(e.time) === "cena" ? "pranzo" : "cena"}</button></div>
  </div>
  ${changed ? `<div class="ed-diff on"><span class="was">${fmt(r.date, r.time, r.people)}</span><i class="ph ph-arrow-right"></i><b>${fmt(e.date, e.time, e.people)}</b>${fullNow ? `<span class="bad"><i class="ph ph-warning"></i>a quell'ora siete oltre i posti</span>` : ""}
   <label class="ed-sms"><input type="checkbox" id="ed-sms" ${e.sms ? "checked" : ""}>Avvisa il cliente</label></div>` : `<div class="ed-diff">Toccate giorno, persone o ora per cambiarli. Qui vedrete prima e dopo.</div>`}
  <button class="sh-save" id="ed-save"><i class="ph ph-check"></i>${changed ? "Salva la modifica" : "Fatto"}</button>
  <div class="ed-x">${money}${canNoShow ? `<button class="btn ghost" data-ex="noshow">${e.sure === "noshow" ? "Tocca ancora per confermare" : "Non si è presentato"}</button>` : ""}<span class="sp"></span>
   ${r.status === "cancelled" || r.status === "noshow" ? `<button class="btn ghost" data-ex="back">Rimetti in lista</button>` : `<button class="btn ghost danger" data-ex="cancel">${e.sure === "cancel" ? "Tocca ancora per cancellare" : "Cancella la prenotazione"}</button>`}</div>`;
 $("#ed-note").oninput = ev => { e.notes = ev.target.value; };
 const sm = $("#ed-sms"); if (sm) sm.onchange = ev => { e.sms = ev.target.checked; };
 $("#ed-date").onchange = ev => { const v = ev.target.value; if (!v || v < TODAY) return; if (isMon(v)) { toast("Il lunedì siete chiusi: scegliete un altro giorno.", "warning"); return; } e.date = v; drawEdit(); };
}
function edClick(ev) {
 const t = ev.target.closest("button"); if (!t || t.disabled || !ED) return;
 const e = ED, r = S.res.find(x => x.id === e.id), D = t.dataset;
 if (D.ed) { e.date = D.ed; e.sure = ""; drawEdit(); }
 else if (D.el) { e.lang = D.el; $$("#sheet [data-el]").forEach(b => b.setAttribute("aria-pressed", b === t)); }
 else if (D.et) { e.time = D.et; e.sure = ""; drawEdit(); }
 else if (D.ep) { e.people = Math.max(1, Math.min(30, e.people + +D.ep)); e.sure = ""; drawEdit(); }
 else if (D.esw) { const l = D.esw === "cena" ? DINNER : LUNCH; e.time = l.find(x => x >= (D.esw === "cena" ? "20:00" : "13:00")) || l[0]; drawEdit(); }
 else if (t.id === "ed-save") {
  const prev = { ...r }, changed = e.date !== r.date || e.time !== r.time || e.people !== r.people;
  Object.assign(r, { date: e.date, time: e.time, people: e.people, lang: e.lang, notes: e.notes.trim() });
  ED = null; closeAll(); S.ui.day = r.date; S.ui.svc = svc(r.time); FLASH = r.id; refresh();
  if (changed) toast(`${esc(r.name)}: ${dayLabel(r.date)} alle ${r.time}, ${PERS(r.people)}.${e.sms ? " Il cliente riceve un SMS." : ""}`, "check-circle", () => { Object.assign(r, prev); S.ui.day = r.date; refresh(); });
  else if (prev.notes !== r.notes || prev.lang !== r.lang) toast("Modifica salvata.");
 }
 else if (D.ex) {
  if (D.ex !== "back" && e.sure !== D.ex) { e.sure = D.ex; drawEdit(); return; }
  const prev = { ...r }, undo = () => { Object.assign(r, prev); refresh(); };
  if (D.ex === "cancel") { r.status = "cancelled"; ED = null; closeAll(); refresh(); toast(`Prenotazione di ${esc(r.name)} cancellata.`, "x-circle", undo); }
  if (D.ex === "noshow") { r.status = "noshow"; e.sure = ""; refresh(); drawEdit(); toast(`${esc(r.name)} segnato come non presentato.`, "user-minus", undo); }
  if (D.ex === "back") { r.status = "confirmed"; e.sure = ""; refresh(); drawEdit(); toast("Di nuovo in lista.", "arrow-counter-clockwise"); }
  if (D.ex === "pen") { r.penale = 30 * r.people; e.sure = ""; refresh(); drawEdit(); toast(`Penale di ${r.penale} € addebitata a ${esc(r.name)}. (Simulato nella bozza.)`, "credit-card"); }
  if (D.ex === "ref") { r.rimborso = true; e.sure = ""; refresh(); drawEdit(); toast(`Caparra di 50 € restituita a ${esc(r.name)}. (Simulato nella bozza.)`, "coins"); }
 }
}
function openPanel(sel) { $("#scrim").classList.add("on"); $(sel).classList.add("on"); $(sel).setAttribute("aria-hidden", "false"); }
function closeAll() { ED = null; if (RQS) { RQS = false; $$("#v-req .rq-i[aria-pressed=true]").forEach(b => b.setAttribute("aria-pressed", "false")); } $("#scrim").classList.remove("on"); document.body.classList.remove("sheet-open"); ["#drawer", "#modal", "#sheet"].forEach(s => { $(s).classList.remove("on"); $(s).setAttribute("aria-hidden", "true"); }); }

/* new booking: a sheet from the bottom with big keys; people, time, name. The day row on top defaults to today */
let NB = null;
const NB_TAGS = ["Allergie", "Celiaco", "Seggiolone", "Compleanno", "Anniversario"];
function openNew() {
 let d = S.ui.day >= TODAY ? S.ui.day : TODAY; while (isMon(d)) d = iso(addDays(new Date(d + "T12:00"), 1));
 ED = null; $("#sheet").setAttribute("aria-label", "Nuova prenotazione");
 NB = { date: d, people: "", time: "", name: "", lang: "it", phone: "", where: "", whereTxt: "", tags: [], note: "", step: 0, max: 0 };
 drawNew(); openPanel("#sheet"); document.body.classList.add("sheet-open");
}
function drawNew() {
 const n = NB, days = [...Array(14)].map((_, i) => iso(addDays(new Date(), i))), tomorrow = iso(addDays(new Date(), 1));
 const ppl = n.people === "10+" ? 10 : +n.people;
 const free = t => S.rules.cap - S.res.filter(r => r.date === n.date && r.time === t && active(r)).reduce((a, r) => a + r.people, 0);
 const now = new Date(), soon = pad(now.getHours() + 1) + ":" + pad(now.getMinutes());
 const times = list => `<div class="sh-times">${list.map(t => { const f = free(t), past = n.date === TODAY && t < soon, full = f < ppl;
  return `<button data-nt="${t}" aria-pressed="${n.time === t}" class="${!full && f < ppl + 4 ? "low" : ""}" ${past || full ? "disabled" : ""}>${t}<small>${past ? "passato" : full ? "pieno" : f + " liberi"}</small></button>`; }).join("")}</div>`;
 const step = [
  () => `<p class="sh-q">Quante persone?</p><div class="sh-num">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "10+"].map(p => `<button data-np="${p}" aria-pressed="${String(p) === n.people}">${p}</button>`).join("")}</div>`,
  () => `<p class="sh-q">A che ora?<small>sotto ogni orario, i posti ancora liberi</small></p><div class="sh-lab">Cena</div>${times(DINNER)}<div class="sh-lab">Pranzo</div>${times(LUNCH)}`,
  () => `<div class="sh-who"><div><p class="sh-q">Nome e telefono</p><input class="sh-in" id="nb-name" placeholder="Cognome" autocomplete="off" value="${esc(n.name)}"><div class="sh-ph ${n.phone ? "has" : ""}" id="nb-ph">${esc(n.phone) || "Telefono"}</div>
     <div class="sh-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "+", 0, "del"].map(k => `<button data-key="${k}" aria-label="${k === "del" ? "Cancella" : k}">${k === "del" ? '<i class="ph ph-backspace"></i>' : k}</button>`).join("")}</div></div>
    <div><p class="sh-q">Lingua<small>dei messaggi al cliente</small></p><div class="sh-langrow">${langPick(n.lang, "nl")}</div>
     <p class="sh-q">Note<small>facoltative</small></p>
     <textarea class="sh-note" id="nb-note" rows="4" placeholder="Allergie, seggiolone, compleanno…">${esc(n.note)}</textarea>
     <p class="sh-err" id="nb-err"></p>
     <button class="sh-save" id="nb-save"><i class="ph ph-check"></i>Salva la prenotazione</button></div></div>`
 ][n.step];
 $("#sheet").innerHTML = `
  <div class="sh-grab"></div>
  <div class="sh-h"><h3>Nuova prenotazione</h3><span class="sp"></span><span class="mute" style="font-size:13px"><i class="ph ph-phone"></i> presa al telefono o in sala</span><button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
  <div class="sh-days">${days.map(d => `<button data-nd="${d}" aria-pressed="${d === n.date}" ${isMon(d) ? "disabled" : ""}><small>${isMon(d) ? "chiuso" : d === TODAY ? "oggi" : d === tomorrow ? "domani" : dayName(d)}</small><b class="num">${+d.slice(8)}</b></button>`).join("")}
   ${days.includes(n.date) ? "" : `<button data-nd="${n.date}" aria-pressed="true"><small>${new Date(n.date + "T12:00").toLocaleDateString("it-IT", { month: "short" })}</small><b class="num">${+n.date.slice(8)}</b></button>`}
   <label class="sh-pick"><i class="ph ph-calendar-plus"></i><small>Altra data</small><input type="date" id="nb-date" min="${TODAY}" max="${iso(addDays(new Date(), 365))}" value="${n.date}" aria-label="Scegli un'altra data"></label></div>
  <div class="sh-sum">${[["users", n.people ? n.people + (ppl > 1 ? " persone" : " persona") : "Persone"], ["clock", n.time || "Ora"], ["user", n.name || "Nome"]].map(([ic, l], i) => `<button data-ns="${i}" class="${i === n.step ? "on" : ""} ${(i === 0 && n.people) || (i === 1 && n.time) || (i === 2 && n.name) ? "set" : ""}" ${i > n.max ? "disabled" : ""}><i class="ph ph-${ic}"></i>${esc(l)}</button>`).join("")}</div>
  <div class="sh-b" key="${n.step}">${step()}</div>`;
 // a call for next month: the native date picker, any day in the next year except Mondays
 $("#nb-date").onchange = e => { const v = e.target.value; if (!v || v < TODAY) return; if (isMon(v)) { toast("Il lunedì siete chiusi: scegliete un altro giorno.", "warning"); e.target.value = n.date; return; } n.date = v; n.time = ""; if (n.step > 1) n.step = 1; drawNew(); $("#sheet .sh-days [aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" }); };
 const wt = $("#nb-where"); if (wt) wt.oninput = () => { n.whereTxt = wt.value; $$("#sheet [data-nw]").forEach(b => b.setAttribute("aria-pressed", !wt.value.trim() && b.dataset.nw === n.where)); };
 const nt = $("#nb-note"); if (nt) nt.oninput = () => { n.note = nt.value; };
 const nm = $("#nb-name"); if (nm) nm.oninput = () => { n.name = nm.value; $("#nb-err").textContent = ""; const c = $$("#sheet .sh-sum button")[2]; c.lastChild.textContent = n.name || "Nome"; c.classList.toggle("set", !!n.name.trim()); };
}
function nbStep(s) { NB.step = s; NB.max = Math.max(NB.max, s); drawNew(); }
function nbClick(e) {
 const t = e.target.closest("button"); if (!t || t.disabled || !NB) return;
 const n = NB, D = t.dataset;
 if (D.nd) { n.date = D.nd; if (n.time) n.time = ""; if (n.step > 1) n.step = 1; drawNew(); }
 else if (D.np) { n.people = D.np; n.time = ""; setTimeout(() => nbStep(1), 180); t.setAttribute("aria-pressed", "true"); }
 else if (D.nt) { n.time = D.nt; t.setAttribute("aria-pressed", "true"); setTimeout(() => { nbStep(2); setTimeout(() => $("#nb-name")?.focus(), 350); }, 180); }
 else if (D.ns) nbStep(+D.ns);
 else if (D.nl) { n.lang = D.nl; $$("#sheet [data-nl]").forEach(b => b.setAttribute("aria-pressed", b === t)); }
 else if (D.key) { n.phone = D.key === "del" ? n.phone.slice(0, -1) : (n.phone + D.key).slice(0, 16); const p = $("#nb-ph"); p.textContent = n.phone || "Telefono"; p.classList.toggle("has", !!n.phone); }
 else if (D.nw !== undefined) { n.where = D.nw; n.whereTxt = ""; const w = $("#nb-where"); if (w) w.value = ""; $$("#sheet [data-nw]").forEach(b => b.setAttribute("aria-pressed", b === t)); }
 else if (D.tag) { n.tags = n.tags.includes(D.tag) ? n.tags.filter(x => x !== D.tag) : [...n.tags, D.tag]; t.setAttribute("aria-pressed", n.tags.includes(D.tag)); }
 else if (t.id === "nb-save") {
  if (!n.name.trim()) { $("#nb-err").textContent = "Scrivete almeno il cognome."; $("#nb-name").focus(); return; }
  const r = { id: uid(), name: n.name.trim(), phone: n.phone || "Non indicato", people: n.people === "10+" ? 10 : +n.people, date: n.date, time: n.time, status: "confirmed", table: "", where: n.whereTxt.trim() || n.where, notes: [...n.tags, n.note.trim()].filter(Boolean).join(", "), source: "telefono", lang: n.lang, created: TODAY };
  S.res.push(r); save(); renderNav();
  $("#sheet .sh-b").innerHTML = `<div class="sh-ok"><i class="ph ph-check-circle"></i><p class="sh-q" style="margin:10px 0 4px">Prenotata.</p><p class="mute">${esc(r.name)}, ${r.people} ${r.people > 1 ? "persone" : "persona"}, ${n.date === TODAY ? "oggi" : longDate(n.date)} alle ${r.time}.</p></div>`;
  $("#sheet .sh-sum").style.visibility = "hidden";
  setTimeout(() => { if (NB) return; closeAll(); S.ui.day = r.date; S.ui.svc = svc(r.time); go("serv"); }, 1300);
  NB = null;
 }
}

/* ---------- catch of the day ---------- */
function rFish() {
 const f = S.fish;
 $("#v-fish").innerHTML = `
  <div class="fish-g">
   <div class="card"><div class="card-h"><h2>Il pescato di oggi</h2><span class="sp"></span><label class="sw" title="Mostra sul sito"><input type="checkbox" id="f-on" ${f.on ? "checked" : ""} aria-label="Mostra sul sito"><span></span></label></div>
    <div class="card-b" style="display:grid;gap:16px">
     <label class="drop ${f.img ? "has" : ""}" style="background-image:url('${f.img}')"><input type="file" accept="image/*" id="f-img" aria-label="Foto del pescato"><span><i class="ph ph-camera" style="font-size:26px"></i><br>Scattate o caricate la foto del banco</span></label>
     ${f.sample ? `<p class="mute" style="margin:-6px 0 0;font-size:13px"><i class="ph ph-info"></i> Foto di esempio: sostituitela con quella di oggi.</p>` : ""}
     <div class="grid2"><label class="f">Titolo<input class="in" id="f-t" value="${esc(f.t)}" placeholder="Il pescato di oggi"></label><label class="f">Titel (Deutsch)<input class="in" id="f-tde" value="${esc(f.tde)}" placeholder="Der Fang des Tages"></label></div>
     <div class="grid2"><label class="f">Cosa c'è oggi<textarea class="in" id="f-p" placeholder="Scrivete il pesce arrivato stamattina">${esc(f.p)}</textarea></label><label class="f">Was es heute gibt<textarea class="in" id="f-pde" placeholder="Auf Deutsch">${esc(f.pde)}</textarea></label></div>
     <label class="f">Prezzo <small>Facoltativo, per esempio "al kg" o "all'etto"</small><input class="in" id="f-price" value="${esc(f.price)}"></label>
     <div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn pri" id="f-save"><i class="ph ph-paper-plane-tilt"></i>Pubblica sul sito</button></div>
    </div></div>
   <div><div class="prev-l">Come appare sul sito</div>
    <div class="post"><div class="im" id="f-prev-img" style="background-image:url('${f.img}')"></div><div class="tx"><small>Oggi dal mercato</small><h4 id="f-prev-t">${esc(f.t) || "Il pescato di oggi"}</h4><p id="f-prev-p">${esc(f.p) || "Qui comparirà il testo che scrivete."}</p></div></div>
   </div>
  </div>`;
 const live = () => { $("#f-prev-t").textContent = $("#f-t").value || "Il pescato di oggi"; $("#f-prev-p").textContent = $("#f-p").value || "Qui comparirà il testo che scrivete."; };
 ["#f-t", "#f-p"].forEach(s => $(s).oninput = live);
 $("#f-img").onchange = e => { const file = e.target.files[0]; if (!file) return; const rd = new FileReader(); rd.onload = () => { f.img = rd.result; f.sample = false; $(".drop").style.backgroundImage = `url(${rd.result})`; $("#f-prev-img").style.backgroundImage = `url(${rd.result})`; }; rd.readAsDataURL(file); };
 $("#f-on").onchange = e => { f.on = e.target.checked; save(); toast(f.on ? "Il pescato è visibile sul sito." : "Il pescato è nascosto dal sito.", f.on ? "eye" : "eye-slash"); };
 $("#f-save").onclick = () => { Object.assign(f, { at: TODAY, t: $("#f-t").value, tde: $("#f-tde").value, p: $("#f-p").value, pde: $("#f-pde").value, price: $("#f-price").value }); save(); toast("Pubblicato. Il sito mostra il pescato di oggi.", "paper-plane-tilt"); };
}

/* ---------- articles: what the press wrote about you, on the site under "Articoli" ---------- */
// the first one shown is the big clipping on the site, the others go in the list below it.
// Every text has an Italian and a German version: the site shows the one the guest is reading in.
// A photo of the page can fill the form: it goes to our reader (ai/worker.js), is read and thrown away.
const AI_URL = "https://marechiaro-ai.wafcon.workers.dev";
const ART_IMGS = ["05", "18", "02", "08", "15", "01", "07", "16"];
const ART_EMPTY = () => ({ id: uid(), on: true, mag: "", issue: "", date: "", page: "", t: "", tde: "", sub: "", subde: "", p: "", pde: "", body: "", bodyde: "", q: "", qde: "", img: "05", url: "" });
let ART = null, ART_NEW = false, ART_LANG = "it", ART_BUSY = false;
const artWhen = d => d ? new Date(d + "-15T12:00").toLocaleDateString(ART_LANG === "de" ? "de-DE" : "it-IT", { month: "long", year: "numeric" }) : "";
const artSize = t => (t || "").length > 42 ? "s2" : (t || "").length > 24 ? "s1" : "";
const L2 = (a, k) => ART_LANG === "de" && a[k + "de"] ? a[k + "de"] : a[k];
function artClip(a) {
 const ws = (a.issue || "").split(" "), body = L2(a, "body") || L2(a, "p");
 return `<div class="ar-clip" aria-hidden="true"><div class="ar-ch">${a.issue ? `<b>${esc(ws[0])}</b> ${esc(ws.slice(1).join(" "))}` : ""}</div>
  <p class="ar-ct ${artSize(L2(a, "t"))}">${esc(L2(a, "t")) || "Titolo"}</p>${a.sub ? `<p class="ar-cs">${esc(L2(a, "sub"))}</p>` : ""}
  <div class="ar-cc"><img src="../web/${esc(a.img || "05")}.jpg" alt="">${body ? `<p>${esc(body)}</p>` : `<i></i>`}${a.q ? `<blockquote>«${esc(L2(a, "q"))}»</blockquote>` : ""}</div>
  <div class="ar-cf"><span>${esc(a.mag) || "Giornale"}</span><span>${esc(a.page)}</span></div></div>`;
}
function artPrev(a) {
 if (!a) return `<div class="card"><div class="card-b"><p class="mute" style="margin:0">Nessun articolo visibile: sul sito la sezione non compare.</p></div></div>`;
 return `<div class="ar-site">${artClip(a)}<div class="ar-stx"><small>${esc([a.mag, a.issue, artWhen(a.date)].filter(Boolean).join(" · "))}</small><h4>${esc(L2(a, "t")) || "Titolo dell'articolo"}</h4>
  <p>${esc(L2(a, "p")) || "Qui va il riassunto con parole vostre."}</p>${a.q ? `<blockquote>«${esc(L2(a, "q"))}»</blockquote>` : ""}${a.url ? `<span class="ar-lk">${ART_LANG === "de" ? "Den Artikel lesen" : "Leggi l'articolo"} <i class="ph ph-arrow-up-right"></i></span>` : ""}</div></div>`;
}
// the photo, made smaller in the browser (faster to send, no location data), then read
function artShrink(file) {
 return new Promise((ok, ko) => {
  const im = new Image(), u = URL.createObjectURL(file);
  im.onload = () => { const k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
   c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .86).split(",")[1]); };
  im.onerror = () => { URL.revokeObjectURL(u); ko(new Error("img")); }; im.src = u;
 });
}
async function artRead(file) {
 if (!AI_URL) return toast("La lettura dalla foto si attiva appena colleghiamo il vostro account. Intanto scrivete i campi a mano.", "info");
 ART_BUSY = true; rArts();
 try {
  const image = await artShrink(file);
  const ac = new AbortController(), stop = setTimeout(() => ac.abort(), 100e3);
  const r = await fetch(AI_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image, mime: "image/jpeg" }), signal: ac.signal }).finally(() => clearTimeout(stop));
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || r.status);
  const map = { mag: "mag", issue: "issue", date: "date", page: "page", t: "title_it", tde: "title_de", sub: "sub_it", subde: "sub_de", p: "summary_it", pde: "summary_de", body: "body_it", bodyde: "body_de", q: "quote_it", qde: "quote_de" };
  for (const [k, v] of Object.entries(map)) if (d[v]) ART[k] = d[v];
  ART_BUSY = false; rArts();
  toast(d.about === false ? "Letto, ma non sembra un articolo sul ristorante. Controllate bene prima di salvare." : "Letto. Controllate i campi, in italiano e in tedesco, poi salvate.", d.about === false ? "warning" : "sparkle");
 } catch (e) {
  ART_BUSY = false; rArts();
  const m = e.name === "AbortError" ? "slow" : String(e.message);
  toast(m === "nokey" ? "La lettura non è ancora attiva. Scrivete i campi a mano."
   : m === "busy" || m === "slow" || m === "upstream" || m === "Failed to fetch" || m === "Load failed" ? "Il servizio di lettura è molto occupato in questo momento. Riprovate tra qualche minuto: la foto va bene."
   : "Non sono riuscito a leggere la foto. Provate con una foto più dritta e luminosa, o scrivete a mano.", "warning");
 }
}
function rArts() {
 const A = S.arts, top = A.find(a => a.on);
 const fld = (k, label, extra = "", hint = "") => `<label class="f">${label}${hint ? ` <small>${hint}</small>` : ""}<input class="in" data-ar-f="${k}" value="${esc(ART[k])}" ${extra}></label>`;
 const two = (k, label, ph = "", hint = "") => `<div class="grid2">${fld(k, label, ph ? `placeholder="${ph}"` : "", hint)}${fld(k + "de", "Auf Deutsch", "", hint ? "Facoltativo" : "")}</div>`;
 const area = (k, label, hint, rows = 3) => `<div class="grid2"><label class="f">${label} <small>${hint}</small><textarea class="in" rows="${rows}" data-ar-f="${k}">${esc(ART[k])}</textarea></label>
  <label class="f">Auf Deutsch <small>Vuoto, resta in italiano</small><textarea class="in" rows="${rows}" data-ar-f="${k}de">${esc(ART[k + "de"])}</textarea></label></div>`;
 $("#v-arts").innerHTML = `
  <div class="fish-g ar-g">
   <div style="display:grid;gap:16px;min-width:0">
    <div class="card"><div class="card-h"><h2>Articoli sul sito</h2><span class="sp"></span><button class="btn pri sm" data-ar-new><i class="ph ph-plus"></i>Aggiungi</button></div>
     <div class="card-b ar-list">
      ${A.length ? A.map((a, i) => `<div class="ar-row ${ART && ART.id === a.id ? "sel" : ""} ${a.on ? "" : "off"}">
       <button class="ar-pick" data-ar-edit="${a.id}"><span class="ar-mini ${artSize(a.t)}"><b>${esc(a.t)}</b></span><span class="ar-rt"><b>${esc(a.t) || "Senza titolo"}</b>
        <small>${a === top ? '<em>In evidenza</em>' : ""}${esc([a.mag, artWhen(a.date)].filter(Boolean).join(" · "))}${a.on ? "" : " · nascosto"}</small></span></button>
       <span class="ar-ord"><button class="icon-btn" data-ar-mv="${i}" data-d="-1" aria-label="Sposta su" ${i ? "" : "disabled"}><i class="ph ph-arrow-up"></i></button><button class="icon-btn" data-ar-mv="${i}" data-d="1" aria-label="Sposta giù" ${i < A.length - 1 ? "" : "disabled"}><i class="ph ph-arrow-down"></i></button></span>
       <label class="sw" title="Mostra sul sito"><input type="checkbox" data-ar-on="${a.id}" ${a.on ? "checked" : ""} aria-label="Mostra sul sito"><span></span></label></div>`).join("")
       : `<p class="mute" style="margin:0">Ancora nessun articolo. Aggiungete il primo: sul sito comparirà come ritaglio di giornale.</p>`}
      ${A.length > 1 ? `<p class="mute ar-tip"><i class="ph ph-info"></i> Il primo visibile è quello grande sul sito, gli altri vanno nell'elenco sotto. Con le frecce cambiate l'ordine.</p>` : ""}
     </div></div>
    ${ART ? `<div class="card" id="ar-ed"><div class="card-h"><h2>${ART_NEW ? "Nuovo articolo" : "Modifica articolo"}</h2><span class="sp"></span><button class="icon-btn" data-ar-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
     <div class="card-b" style="display:grid;gap:14px">
      <label class="ar-read ${ART_BUSY ? "busy" : ""}"><input type="file" accept="image/*" id="ar-photo" aria-label="Foto dell'articolo" ${ART_BUSY ? "disabled" : ""}>
       <i class="ph ${ART_BUSY ? "ph-circle-notch" : "ph-camera"}"></i><span><b>${ART_BUSY ? "Sto leggendo l'articolo…" : "Fotografate la pagina dell'articolo"}</b>
       <small>${ART_BUSY ? "Di solito qualche secondo, a volte fino a un minuto." : "Compilo io i campi, in italiano e in tedesco. La foto non va sul sito."}</small></span></label>
      <div class="grid2">${fld("mag", "Giornale o rivista", 'placeholder="Alto Adige"')}${fld("issue", "Rubrica o speciale", 'placeholder="Speciale Bolzano"', "Facoltativo")}</div>
      ${two("t", "Titolo dell'articolo", "Il titolo come è stampato")}
      ${two("sub", "Sottotitolo", "", "Facoltativo")}
      <div class="grid2">${fld("date", "Uscito", 'type="month"', "Mese e anno")}${fld("page", "Pagina", 'inputmode="numeric"', "Facoltativo")}</div>
      ${area("p", "Di cosa parla", "Due o tre righe, sotto il titolo")}
      ${area("body", "Testo del ritaglio", "Facoltativo: piccolo, dentro il ritaglio", 5)}
      ${two("q", "Una frase dall'articolo", "Esce tra virgolette", "Facoltativa")}
      <div class="f">Foto nel ritaglio <small>Una delle vostre</small><div class="ar-imgs" role="group" aria-label="Foto nel ritaglio">${ART_IMGS.map(n => `<button type="button" data-ar-img="${n}" aria-pressed="${ART.img === n}" aria-label="Foto ${n}" style="background-image:url('../web/${n}.jpg')"></button>`).join("")}</div></div>
      ${fld("url", "Link all'articolo", 'type="url" inputmode="url" placeholder="https://"', "Se è anche online")}
      <div class="ar-act">${ART_NEW ? "" : `<button class="btn sec" data-ar-del><i class="ph ph-trash"></i>Elimina</button><button class="btn sec" data-ar-story><i class="ph ph-instagram-logo"></i>Fanne un post</button>`}<span class="sp"></span>
       <button class="btn pri" data-ar-save><i class="ph ph-paper-plane-tilt"></i>${ART_NEW ? "Aggiungi al sito" : "Salva sul sito"}</button></div>
     </div></div>` : ""}
   </div>
   <div class="ar-side"><div class="prev-l"><span>${ART ? "Come apparirà sul sito" : "Sul sito, in evidenza"}</span>
    <span class="seg" role="group" aria-label="Lingua"><button data-ar-lang="it" aria-pressed="${ART_LANG === "it"}">IT</button><button data-ar-lang="de" aria-pressed="${ART_LANG === "de"}">DE</button></span></div><div id="ar-prev">${artPrev(ART || top)}</div></div>
  </div>`;
 const v = $("#v-arts");
 v.oninput = e => { const k = e.target.dataset.arF; if (!k || !ART) return; ART[k] = e.target.value; $("#ar-prev").innerHTML = artPrev(ART); };
 v.onchange = e => {
  if (e.target.id === "ar-photo") { const f = e.target.files[0]; if (f) artRead(f); return; }
  const id = e.target.dataset.arOn; if (!id) return; const a = A.find(x => x.id === id); a.on = e.target.checked; save(); rArts(); toast(a.on ? "L'articolo è di nuovo sul sito." : "Articolo nascosto dal sito. Lo potete rimettere quando volete.", a.on ? "eye" : "eye-slash");
 };
 v.onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.arLang) { ART_LANG = D.arLang; rArts(); return; }
  if (D.arImg) { ART.img = D.arImg; $$("[data-ar-img]").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#ar-prev").innerHTML = artPrev(ART); return; }
  if (D.arNew !== undefined) { ART = ART_EMPTY(); ART_NEW = true; rArts(); $("#ar-ed").scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
  if (D.arEdit) { const a = A.find(x => x.id === D.arEdit); if (ART && ART.id === a.id) { ART = null; rArts(); return; } ART = { ...ART_EMPTY(), ...a }; ART_NEW = false; rArts(); $("#ar-ed").scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
  if (D.arClose !== undefined) { ART = null; rArts(); return; }
  if (D.arMv) { const i = +D.arMv, j = i + +D.d; [A[i], A[j]] = [A[j], A[i]]; save(); rArts(); return; }
  if (D.arSave !== undefined) {
   Object.keys(ART).forEach(k => { if (typeof ART[k] === "string") ART[k] = ART[k].trim(); });
   if (!ART.mag) { toast("Scrivete il nome del giornale o della rivista.", "warning"); return $('#ar-ed [data-ar-f="mag"]').focus(); }
   if (!ART.t) { toast("Scrivete il titolo dell'articolo.", "warning"); return $('#ar-ed [data-ar-f="t"]').focus(); }
   if (ART.url && !/^https?:\/\//i.test(ART.url)) ART.url = "https://" + ART.url;
   const i = A.findIndex(x => x.id === ART.id);
   if (i < 0) A.unshift(ART); else A[i] = ART;
   const isNew = ART_NEW; ART = null; ART_NEW = false; save(); rArts();
   toast(isNew ? "Aggiunto. Sul sito è il primo, in evidenza." : "Salvato. Il sito mostra l'articolo aggiornato.", "paper-plane-tilt"); return;
  }
  if (D.arDel !== undefined) { const i = A.findIndex(x => x.id === ART.id); if (i < 0) return; const [gone] = A.splice(i, 1); ART = null; save(); rArts(); toast("Articolo eliminato.", "trash", () => { A.splice(i, 0, gone); save(); rArts(); }); return; }
  if (D.arStory !== undefined) { const a = A.find(x => x.id === ART.id) || ART; ART = null; go("social"); window.sxFromArt && sxFromArt(a); return; }
 };
}

/* ---------- hours and rules ---------- */
const RULES = { maxOnline: [7, 1, 20], days: [14, 1, 60], notice: [2, 0, 12], cap: [24, 4, 80] };
const rv = k => S.rules[k] ?? RULES[k][0];
const stepper = (k, unit) => `<div class="stp"><button type="button" data-rs="${k}" data-d="-1" aria-label="Meno" ${rv(k) <= RULES[k][1] ? "disabled" : ""}><i class="ph ph-minus"></i></button><span><b class="num">${rv(k)}</b><small>${unit}</small></span><button type="button" data-rs="${k}" data-d="1" aria-label="Più" ${rv(k) >= RULES[k][2] ? "disabled" : ""}><i class="ph ph-plus"></i></button></div>`;
function rHours() {
 const R = S.rules;
 $("#v-hours").innerHTML = `
  <div class="ov-g">
   <div class="card"><div class="card-h"><h2>Orari settimanali</h2><span class="sp"></span><span class="mute" style="font-size:13px">Il sito accetta prenotazioni solo in questi orari</span></div><div class="card-b week">
    ${S.week.map((w, i) => `<div class="wrow ${w.open ? "" : "closed"}"><b>${new Date(2024, 0, 1 + ((w.d + 6) % 7)).toLocaleDateString("it-IT", { weekday: "long" })}</b><label class="sw"><input type="checkbox" data-wk="${i}" ${w.open ? "checked" : ""} aria-label="Aperto"><span></span></label>
     <div class="range"><span class="mute" style="font-size:13px;width:52px">Pranzo</span><input class="num" data-wr="${i}.l.0" value="${w.l[0]}"><span class="mute">-</span><input class="num" data-wr="${i}.l.1" value="${w.l[1]}"></div>
     <div class="range"><span class="mute" style="font-size:13px;width:52px">Cena</span><input class="num" data-wr="${i}.c.0" value="${w.c[0]}"><span class="mute">-</span><input class="num" data-wr="${i}.c.1" value="${w.c[1]}"></div></div>`).join("")}
   </div></div>
   <div style="display:grid;gap:16px;align-content:start">
    <div class="card"><div class="card-h"><h2>Chiusure e ferie</h2></div><div class="card-b">
     ${S.closures.length ? S.closures.map((c, i) => `<div class="clos"><i class="ph ph-calendar-x"></i><div><b>${esc(c.why || "Chiuso")}</b><br><small class="mute">${dayName(c.from, { day: "numeric", month: "long" })}${c.to && c.to !== c.from ? " - " + dayName(c.to, { day: "numeric", month: "long" }) : ""}</small></div><button class="icon-btn" data-delc="${i}" aria-label="Elimina" style="width:34px;height:34px"><i class="ph ph-x"></i></button></div>`).join("") : `<p class="mute" style="margin:0 0 14px;font-size:14px">Nessuna chiusura in programma. In quei giorni il sito non accetta prenotazioni.</p>`}
     <div class="grid2" style="margin-top:8px"><label class="f">Dal<input class="in" type="date" id="c-from" min="${TODAY}"></label><label class="f">Al<input class="in" type="date" id="c-to" min="${TODAY}"></label></div>
     <div style="display:flex;gap:10px;margin-top:12px"><input class="in" id="c-why" placeholder="Motivo (es. ferie)"><button class="btn sec" id="c-add"><i class="ph ph-plus"></i>Aggiungi</button></div>
    </div></div>
    <div class="card rules"><div class="card-h"><h2>Regole per chi prenota dal sito</h2></div><div class="card-b">
     <p class="mute" style="margin:0 0 6px;font-size:14px">Valgono solo per il sito. Al telefono e in sala decidete voi.</p>
     <div class="setrow"><div><b>Prenotazioni dal sito</b><small>Spento, il sito non prende prenotazioni e invita a telefonare. Utile per una sera già piena o un imprevisto.</small></div><label class="sw"><input type="checkbox" data-rule="online" ${R.online ? "checked" : ""}><span></span></label></div>
     <div class="setrow"><div><b>Gruppi fino a</b><small>Da ${rv("maxOnline") + 1} persone in su il sito chiede di telefonare.</small></div>${stepper("maxOnline", "persone")}</div>
     <div class="setrow"><div><b>Si prenota fino a</b><small>Più avanti di così, sul calendario del sito i giorni sono chiusi.</small></div>${stepper("days", "giorni prima")}</div>
     <div class="setrow"><div><b>Ultima prenotazione online</b><small>Con ${rv("notice")}: per le 20:00 si prenota dal sito fino alle ${pad(20 - rv("notice"))}:00. Dopo, solo al telefono.</small></div>${stepper("notice", rv("notice") === 1 ? "ora prima" : "ore prima")}</div>
     <div class="setrow"><div><b>Persone al massimo per orario</b><small>Quando un orario arriva a questo numero, sul sito risulta pieno e nelle Richieste diventa rosso.</small></div>${stepper("cap", "persone")}</div>
    </div></div>
    <div class="card"><div class="card-b" style="display:flex;align-items:center;gap:14px"><i class="ph ph-arrow-counter-clockwise" style="font-size:22px;color:var(--mute)"></i><div style="flex:1"><b>Dati di esempio</b><br><small class="mute">Questa bozza salva tutto solo in questo browser.</small></div><button class="btn sec sm" id="reset">Ripristina</button></div></div>
   </div>
  </div>`;
 $("#c-add").onclick = () => { const from = $("#c-from").value; if (!from) return toast("Scegliete almeno il primo giorno.", "warning"); S.closures.push({ from, to: $("#c-to").value || from, why: $("#c-why").value.trim() }); refresh(); toast("Chiusura aggiunta. Il sito non accetta prenotazioni in quei giorni.", "calendar-x"); };
 $("#reset").onclick = () => { S = demo(); S.ui.view = "hours"; refresh(); toast("Dati di esempio ripristinati.", "arrow-counter-clockwise"); };
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
 const t = e.target;
 const g = t.closest("[data-go]"); if (g) { if (g.dataset.sxcal !== undefined && S.social) S.social.tab = "cal"; if (g.dataset.day) S.ui.day = g.dataset.day; if (g.dataset.svc) S.ui.svc = g.dataset.svc; go(g.dataset.go); return; }
 const rs = t.closest("[data-rs]"); if (rs) { const k = rs.dataset.rs, [, lo, hi] = RULES[k]; S.rules[k] = Math.max(lo, Math.min(hi, rv(k) + +rs.dataset.d)); save(); rHours(); return; }
 const s = t.closest("[data-set]"); if (s) { e.stopPropagation(); setStatus(s.dataset.id, s.dataset.set); return; }
 if (t.closest("[data-close]") || t === $("#scrim")) { closeAll(); return; }
 const o = t.closest("[data-open]"); if (o) { openEdit(o.dataset.open); return; }
 const rq = t.closest("#v-req button, #sheet .rq-d button"); if (rq && (rq.dataset.req || rq.dataset.rq || rq.dataset.alt || rq.dataset.no || rq.dataset.rqt)) { reqAct(rq); return; }
 if (t.closest("[data-new]")) { openNew(); return; }
 const d = t.closest("[data-day]"); if (d) { S.ui.day = d.dataset.day; refresh(); enter($(".view.on")); return; }
 const sv = t.closest("[data-svc]"); if (sv) { S.ui.svc = sv.dataset.svc; refresh(); enter($(".view.on")); return; }
 if (t.closest("#clearq")) { $("#q").value = ""; refresh(); return; }
 const pl = t.closest("[data-pl]"); if (pl) { S.ui.plang = pl.dataset.pl; refresh(); return; }
 const dc = t.closest("[data-delc]"); if (dc) { S.closures.splice(+dc.dataset.delc, 1); refresh(); toast("Chiusura eliminata.", "trash"); return; }
});
document.addEventListener("change", e => {
 const t = e.target, d = S.menu?.[S.ui.cat]?.dishes;
 if (t.dataset.price !== undefined) { d[+t.dataset.price].price = t.value.trim(); refresh(); toast("Prezzo salvato."); }
 if (t.dataset.on !== undefined) { const x = d[+t.dataset.on]; x.on = t.checked; refresh(); toast(x.on ? `${esc(x.n)} di nuovo disponibile.` : `${esc(x.n)} finito per oggi: sul sito non compare.`, x.on ? "eye" : "eye-slash"); }
 if (t.dataset.wk !== undefined) { S.week[+t.dataset.wk].open = t.checked; refresh(); }
 if (t.dataset.wr !== undefined) { const [i, k, j] = t.dataset.wr.split("."); S.week[+i][k][+j] = t.value; save(); toast("Orari salvati."); }
 if (t.dataset.rule !== undefined) { S.rules[t.dataset.rule] = t.type === "checkbox" ? t.checked : +t.value; save(); toast("Regola salvata."); if (t.dataset.rule === "online") $(".live span").textContent = t.checked ? "Prenotazioni online attive" : "Prenotazioni online in pausa"; }
});
$("#q").addEventListener("input", () => { if (S.ui.view !== "serv") go("serv"); else rServ(); });
$("#fab").onclick = openNew;
$("#sheet").addEventListener("click", nbClick);
$("#sheet").addEventListener("click", edClick);
$("#bell").onclick = () => go("req");
addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); if (e.key === "n" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !$("#sheet").classList.contains("on")) { e.preventDefault(); openNew(); } });
(() => {
 // ?tema=scuro or ?tema=chiaro in the link wins over the last choice in this browser
 const q = new URLSearchParams(location.search).get("tema");
 let th = q ? (q === "scuro" ? "dark" : "light") : null;
 if (!th) try { th = localStorage.getItem("mc-admin-theme"); } catch (e) {}
 if (th) document.documentElement.dataset.theme = th;
 $("#theme").onclick = () => {
  const th = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = th; icon();
  try { localStorage.setItem("mc-admin-theme", th); } catch (e) {}
 };
 const icon = () => { const d = document.documentElement.dataset.theme === "dark"; $("#theme").innerHTML = `<i class="ph ph-${d ? "sun" : "moon"}"></i>`; $('meta[name="theme-color"]').content = d ? "#0b1716" : "#f3f4f2"; };
 icon();
})();

/* ---------- accounts (administrators only) ---------- */
const DEMO_USERS = [
 { uid: "a", nome: "Alessandro D'Elia", email: "alessandro@esempio.it", ruolo: "admin", attivo: true },
 { uid: "g", nome: "Giuseppe D'Elia", email: "giuseppe@esempio.it", ruolo: "admin", attivo: true },
 { uid: "s", nome: "Marco", email: "marco@esempio.it", ruolo: "sala", attivo: true }
];
const users = () => (MC.demo ? DEMO_USERS : MC.users);
const ROLE = { admin: "Amministratore", sala: "Personale" };
function rAccount() {
 const me = MC.demo ? "a" : MC.user.uid;
 $("#v-account").innerHTML = `
  <div class="ov-g">
   <div class="card"><div class="card-h"><h2>Chi usa il pannello</h2></div><div class="card-b">
    ${users().map(u => `<div class="acc-row ${u.attivo ? "" : "off"}"><div class="av">${esc(initials(u.nome))}</div>
     <div class="who"><b>${esc(u.nome)}${u.uid === me ? " · voi" : ""}</b><small>${esc(u.email)}${u.attivo ? "" : " · disattivato"}</small></div>
     ${u.uid === me ? `<span class="pill s-confirmed">${ROLE[u.ruolo]}</span>` : `
     <div class="role" role="group" aria-label="Ruolo">${["admin", "sala"].map(r => `<button data-role="${u.uid}:${r}" aria-pressed="${u.ruolo === r}">${ROLE[r]}</button>`).join("")}</div>
     <label class="sw" title="Attivo"><input type="checkbox" data-act="${u.uid}" ${u.attivo ? "checked" : ""} aria-label="Account attivo"><span></span></label>`}
    </div>`).join("")}
   </div></div>
   <div class="card" style="align-self:start"><div class="card-h"><h2>Nuovo account</h2></div><div class="card-b">
    <form id="acc-new" style="display:grid;gap:12px">
     <label class="f">Nome<input class="in" name="nome" required></label>
     <label class="f">Email<input class="in" name="email" type="email" required></label>
     <div class="role" role="group" aria-label="Ruolo" id="acc-role"><button type="button" data-r="sala" aria-pressed="true">Personale</button><button type="button" data-r="admin" aria-pressed="false">Amministratore</button></div>
     <small class="mute">Personale: vede la giornata e gestisce le prenotazioni. Amministratore: anche sito, orari e account.<br>La persona riceve una mail per scegliere la sua password.</small>
     <button class="btn pri" type="submit"><i class="ph ph-user-plus"></i>Crea account</button>
    </form>
   </div></div>
  </div>`;
 const rr = $("#acc-role"); let role = "sala";
 rr.onclick = e => { const b = e.target.closest("button"); if (!b) return; role = b.dataset.r; $$("button", rr).forEach(x => x.setAttribute("aria-pressed", x === b)); };
 $("#acc-new").onsubmit = async e => {
  e.preventDefault(); const f = e.target, nome = f.nome.value.trim(), email = f.email.value.trim();
  if (MC.demo) { DEMO_USERS.push({ uid: uid(), nome, email, ruolo: role, attivo: true }); rAccount(); return toast(`Account per ${esc(nome)} creato (demo).`, "user-plus"); }
  f.querySelector("[type=submit]").disabled = true;
  try { await MC.createUser(nome, email, role); toast(`Account creato: a ${esc(email)} arriva la mail per la password.`, "envelope-simple"); f.reset(); }
  catch (x) { toast(MC.err(x), "warning"); }
  f.querySelector("[type=submit]").disabled = false;
 };
}
window.MC_users = () => { if (S.ui.view === "account") rAccount(); };
document.addEventListener("click", e => {
 const b = e.target.closest("[data-role]"); if (!b) return;
 const [id, r] = b.dataset.role.split(":");
 if (MC.demo) { DEMO_USERS.find(u => u.uid === id).ruolo = r; rAccount(); return; }
 MC.setUser(id, { ruolo: r }).then(() => toast("Ruolo aggiornato.")).catch(() => toast("Non è stato possibile cambiare il ruolo.", "warning"));
});
document.addEventListener("change", e => {
 const t = e.target; if (t.dataset.act === undefined) return;
 if (MC.demo) { DEMO_USERS.find(u => u.uid === t.dataset.act).attivo = t.checked; rAccount(); return; }
 MC.setUser(t.dataset.act, { attivo: t.checked }).then(() => toast(t.checked ? "Account riattivato." : "Account disattivato: non può più entrare.")).catch(() => toast("Modifica non riuscita.", "warning"));
});
// who is signed in, with the sign-out button
(() => {
 const u = MC.demo ? { nome: "Alessandro D'Elia", ruolo: "admin" } : MC.user;
 $("#me").innerHTML = `<div class="av">${esc(initials(u.nome))}</div><div>${esc(u.nome)}<br><small>${MC.demo ? "Demo" : ROLE[u.ruolo]}</small></div>${MC.demo ? "" : '<button class="out" id="logout" aria-label="Esci"><i class="ph ph-sign-out"></i></button>'}`;
 if (!MC.demo) $("#logout").onclick = () => MC.logout();
})();

$("#today").textContent = new Date().toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
go(S.ui.view || "home");
