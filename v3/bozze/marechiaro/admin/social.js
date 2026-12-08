/* Marechiaro, Social: make Instagram stories and posts from the panel, plan them, keep the photos.
   Graphics are drawn on a canvas at Instagram size (1080×1920 story, 1080×1350 post) so what you see is exactly what gets published.
   Publishing goes through the phone: the image is handed to Instagram with the share sheet and the caption is copied, ready to paste. */

const SX_UP_KEY = "mc-social-up";
const SX_FMT = { story: { name: "Storia", h: 1920, ratio: "9:16" }, post: { name: "Post", h: 1350, ratio: "4:5" } };
const C = { paper: "#f6f5f1", card: "#fbfbf9", ink: "#121518", mute: "#5b6168", soft: "#8a9096", acc: "#24456a", accSoft: "#dfe5ec", accLight: "#b9c9db", line: "#e3e1da" };
const SERIF = '"Playfair Display", Georgia, serif', SANS = '"Questrial", system-ui, sans-serif';
const PLACE = "Via Vicenza 14 · Bolzano";

/* ---------- what can be said ---------- */
const FISH = [["Branzino", "Wolfsbarsch"], ["Orata", "Goldbrasse"], ["Rombo", "Steinbutt"], ["San Pietro", "Petersfisch"], ["Ricciola", "Bernsteinmakrele"], ["Dentice", "Zahnbrasse"], ["Sogliola", "Seezunge"], ["Triglia", "Rotbarbe"], ["Tonno", "Thunfisch"], ["Pesce spada", "Schwertfisch"],
 ["Scampi", "Scampi"], ["Gamberi rossi", "Rote Garnelen"], ["Astice", "Hummer"], ["Aragostella", "Languste"], ["Granseola", "Seespinne"], ["Ostriche", "Austern"], ["Cozze", "Miesmuscheln"], ["Vongole", "Venusmuscheln"], ["Ricci di mare", "Seeigel"], ["Polpo", "Oktopus"], ["Calamari", "Kalmare"], ["Seppie", "Sepien"]];
const FISH_NOTE = [["", "", "Nessuna"], ["Fino a esaurimento", "Solange der Vorrat reicht", "Fino a esaurimento"], ["Solo stasera", "Nur heute Abend", "Solo stasera"], ["Anche a pranzo", "Auch mittags", "Anche a pranzo"]];
const AVVISI = {
 chiuso: { name: "Chiusi", it: "Oggi siamo chiusi", de: "Heute geschlossen", bi: "Vi aspettiamo domani.", bd: "Wir freuen uns auf morgen.", date: 1 },
 ferie: { name: "Ferie", it: "Chiusi per ferie", de: "Betriebsurlaub", bi: "", bd: "", range: 1 },
 completo: { name: "Al completo", it: "Stasera siamo al completo", de: "Heute Abend sind wir ausgebucht", bi: "Grazie! Per i prossimi giorni prenotate dal sito.", bd: "Danke! Für die nächsten Tage reservieren Sie online." },
 riapre: { name: "Riapriamo", it: "Siamo di nuovo aperti", de: "Wir sind wieder für Sie da", bi: "", bd: "", date: 1 },
 libero: { name: "Scrivo io", it: "", de: "", bi: "", bd: "", free: 1 }
};
const SALA = [["Il vostro tavolo vi aspetta", "Ihr Tisch wartet auf Sie"], ["Una sera al Marechiaro", "Ein Abend im Marechiaro"], ["Pesce fresco nel cuore di Bolzano", "Frischer Fisch im Herzen von Bozen"], ["Dal forno a legna", "Aus dem Holzofen"]];
const RIC = [["Guida Michelin 2026", "Guide Michelin 2026", "Nella Guida Michelin 2026", "Im Guide Michelin 2026"], ["Guida Michelin 2025", "Guide Michelin 2025", "Nella Guida Michelin 2025", "Im Guide Michelin 2025"],
 ["Falstaff Südtirol", "Falstaff Südtirol", "Nella guida Falstaff Südtirol", "Im Falstaff Südtirol"], ["Italian Wine List", "Italian Wine List", "Tra i luoghi del buon bere", "Ausgezeichnet von der Italian Wine List"],
 ["Tripadvisor", "Tripadvisor", "Certificato di Eccellenza", "Zertifikat für Exzellenz"]];
const MONTHS_DE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const DAYS_DE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const dIt = s => new Date(s + "T12:00").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
const dDe = s => { const d = new Date(s + "T12:00"); return `${DAYS_DE[d.getDay()]}, ${d.getDate()}. ${MONTHS_DE[d.getMonth()]}`; };
const dShortIt = s => new Date(s + "T12:00").toLocaleDateString("it-IT", { day: "numeric", month: "long" });
const dShortDe = s => { const d = new Date(s + "T12:00"); return `${d.getDate()}. ${MONTHS_DE[d.getMonth()]}`; };
const joinIt = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1];
const joinDe = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " und " + a[a.length - 1];

const TPL = {
 pescato: { name: "Pescato del giorno", icon: "fish", hint: "Foto del banco e i pesci di oggi. Aggiorna anche il sito.", cat: "pescato", photo: 1,
  init: () => ({ fish: ["Branzino", "Scampi", "Astice"], extra: [], note: 1, site: true }) },
 avviso: { name: "Avviso", icon: "megaphone-simple", hint: "Chiusure, ferie, serata al completo.", cat: "sala", photo: 0,
  init: () => ({ kind: "completo", date: TODAY, from: TODAY, to: TODAY, it: "", de: "", bi: "", bd: "" }) },
 piatto: { name: "Un piatto", icon: "bowl-food", hint: "La foto di un piatto, con il nome in due lingue.", cat: "piatti", photo: 1,
  init: () => ({ it: "", de: "", di: "", dd: "" }) },
 sala: { name: "La sala", icon: "armchair", hint: "Il locale, la tavola, la sera.", cat: "sala", photo: 1,
  init: () => ({ pick: 0, it: "", de: "" }) },
 ric: { name: "Riconoscimento", icon: "medal", hint: "Michelin, Falstaff, Wine List, Tripadvisor.", cat: "sala", photo: 0,
  init: () => ({ pick: 0, bi: "Grazie a chi ci sceglie ogni sera.", bd: "Danke an alle, die jeden Abend zu uns kommen." }) },
 stampa: { name: "Dalla stampa", icon: "newspaper", hint: "Un articolo che parla di voi.", cat: "sala", photo: 0,
  init: () => ({ title: "Pesce fresco a Bolzano", mag: "PIÙ Salute & Benessere", page: "p. 59" }) }
};

// fields → what the graphic says, in both languages
function content(p) {
 const f = p.f, T = p.tpl, c = { kick: ["", ""], title: ["", ""], lines: [], body: ["", ""], note: ["", ""] };
 if (T === "pescato") {
  c.kick = ["Oggi dal mercato", "Heute frisch vom Markt"]; c.title = ["Il pescato di oggi", "Der Fang des Tages"];
  c.lines = [...f.fish.map(n => FISH.find(x => x[0] === n) || [n, n]), ...f.extra.filter(x => x[0])];
  c.note = FISH_NOTE[f.note] || ["", ""];
 } else if (T === "avviso") {
  const a = AVVISI[f.kind]; c.kick = ["Avviso", "Hinweis"];
  if (a.free) { c.title = [f.it, f.de]; c.body = [f.bi, f.bd]; }
  else {
   c.title = [a.it, a.de]; c.body = [a.bi, a.bd];
   if (f.kind === "chiuso" && f.date !== TODAY) c.title = [`Chiusi ${dIt(f.date)}`, `Geschlossen am ${dDe(f.date)}`];
   if (f.kind === "riapre") c.body = f.date > TODAY ? [`Da ${dIt(f.date)} vi aspettiamo.`, `Ab ${dDe(f.date)} sind wir wieder da.`] : ["Vi aspettiamo.", "Wir freuen uns auf Sie."];
   if (f.kind === "ferie") c.body = [`dal ${dShortIt(f.from)} al ${dShortIt(f.to)}`, `vom ${dShortDe(f.from)} bis ${dShortDe(f.to)}`];
  }
 } else if (T === "piatto") {
  c.kick = ["Dalla cucina", "Aus der Küche"]; c.title = [f.it || "Il nome del piatto", f.de || f.it || "Name des Gerichts"]; c.body = [f.di, f.dd];
 } else if (T === "sala") {
  const s = SALA[f.pick]; c.kick = ["Marechiaro", "Marechiaro"]; c.title = f.pick === -1 ? [f.it, f.de] : [s[0], s[1]];
 } else if (T === "ric") {
  const r = RIC[f.pick]; c.kick = [r[0], r[1]]; c.title = [r[2], r[3]]; c.body = [f.bi, f.bd];
 } else if (T === "stampa") {
  c.kick = ["Dicono di noi", "Presse"]; c.title = [`«${f.title}»`, `«${f.title}»`]; c.body = [[f.mag, f.page].filter(Boolean).join(" · "), [f.mag, f.page].filter(Boolean).join(" · ")];
 }
 // which language leads
 const L = p.lang || "both", pick = a => L === "de" ? [a[1], ""] : L === "it" ? [a[0], ""] : [a[0], a[1] && a[1] !== a[0] ? a[1] : ""];
 return { kick: pick(c.kick)[0], title: pick(c.title), body: pick(c.body), note: pick(c.note), lines: c.lines.map(l => L === "de" ? [l[1], ""] : L === "it" ? [l[0], ""] : [l[0], l[1] !== l[0] ? l[1] : ""]), both: L === "both" };
}

// the caption written under the post, in both languages
function caption(p) {
 const f = p.f, T = p.tpl, it = [], de = [], tags = ["#marechiaro", "#bolzano", "#bozen"];
 if (T === "pescato") {
  const L = [...f.fish.map(n => FISH.find(x => x[0] === n) || [n, n]), ...f.extra.filter(x => x[0])];
  it.push(`Oggi dal mercato: ${joinIt(L.map(x => x[0].toLowerCase()))}.`); de.push(`Heute frisch vom Markt: ${joinDe(L.map(x => x[1]))}.`);
  const n = FISH_NOTE[f.note]; if (n && n[0]) { it.push(n[0] + "."); de.push(n[1] + "."); }
  it.push("Vi aspettiamo."); de.push("Wir freuen uns auf Sie."); tags.push("#pescefresco", "#frischerfisch");
 } else if (T === "avviso") { const c = content({ ...p, lang: "both" }); it.push(c.title[0] + ".", c.body[0]); de.push(c.title[1] + ".", c.body[1]); }
 else if (T === "piatto") { it.push(`${f.it || "Il piatto"}.`, f.di); de.push(`${f.de || f.it || "Das Gericht"}.`, f.dd); tags.push("#cucinadimare"); }
 else if (T === "sala") { const c = content({ ...p, lang: "both" }); it.push(c.title[0] + "."); de.push(c.title[1] + "."); }
 else if (T === "ric") { const r = RIC[f.pick]; it.push(`${r[2]}.`, f.bi); de.push(`${r[3]}.`, f.bd); }
 else if (T === "stampa") { it.push(`«${f.title}»: l'articolo su ${f.mag}${f.page ? ", " + f.page : ""}.`); de.push(`«${f.title}»: der Artikel in ${f.mag}${f.page ? ", " + f.page.replace("p.", "S.") : ""}.`); }
 const t = s => s.filter(Boolean).join(" ").replace(/\.\./g, ".");
 const parts = p.lang === "de" ? [t(de)] : p.lang === "it" ? [t(it)] : [t(it), t(de)];
 const book = p.lang === "de" ? "Reservierung: Link in der Bio." : p.lang === "it" ? "Prenotazioni: link in bio." : "Prenotazioni · Reservierung: link in bio.";
 return [...parts, book, tags.join(" ")].join("\n\n");
}

/* ---------- drawing ---------- */
const IMGS = new Map();
const loadImg = src => { if (!src) return Promise.resolve(null); if (!IMGS.has(src)) IMGS.set(src, new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; })); return IMGS.get(src); };
let FONTS = null;
const fontsReady = () => FONTS || (FONTS = Promise.all([`italic 80px ${SERIF}`, `80px ${SERIF}`, `40px ${SANS}`].map(f => document.fonts.load(f))).catch(() => {}));

const font = (g, px, kind = "sans") => { g.font = kind === "it" ? `italic ${px}px ${SERIF}` : kind === "serif" ? `${px}px ${SERIF}` : `${px}px ${SANS}`; };
function wrap(g, text, w) {
 const out = []; for (const para of String(text || "").split("\n")) { let line = ""; for (const word of para.split(" ")) { const t = line ? line + " " + word : word; if (g.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; } out.push(line); }
 return out.filter((l, i, a) => l || a.length === 1);
}
// largest size from max down to min where the text fits in n lines
function fit(g, text, w, max, min, n, kind) { let s = max; for (; s > min; s -= 4) { font(g, s, kind); if (wrap(g, text, w).length <= n) break; } font(g, s, kind); return { s, lines: balance(g, text, w) }; }
// same number of lines, but even: no single word left alone on the last line
function balance(g, text, w) { const L = wrap(g, text, w); if (L.length < 2) return L; let lo = w * .4, hi = w; while (hi - lo > 4) { const m = (lo + hi) / 2; if (wrap(g, text, m).length > L.length) lo = m; else hi = m; } return wrap(g, text, hi); }
function lines(g, arr, x, y, lh, align = "left") { g.textAlign = align; arr.forEach((l, i) => g.fillText(l, x, y + i * lh)); g.textAlign = "left"; return y + arr.length * lh; }
function spaced(g, text, x, y, px, sp, color, align = "left") {
 font(g, px); g.fillStyle = color; const t = String(text || "").toUpperCase(); let w = 0; for (const ch of t) w += g.measureText(ch).width + sp; w -= sp;
 let cx = align === "center" ? x - w / 2 : align === "right" ? x - w : x; for (const ch of t) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + sp; } return w;
}
function cover(g, img, x, y, w, h, ph) {
 if (!img) { g.fillStyle = C.accSoft; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(36,69,106,.18)"; g.lineWidth = 3; for (let k = -h; k < w; k += 46) { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k + h, y); g.stroke(); } return; }
 const z = ph?.z || 1, sc = Math.max(w / img.width, h / img.height) * z, sw = w / sc, sh = h / sc;
 const sx = (img.width - sw) * (ph?.fx ?? .5), sy = (img.height - sh) * (ph?.fy ?? .5);
 g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(img, sx, sy, sw, sh, x, y, w, h); g.restore();
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const mark = (g, x, y, px, color, align = "left") => { font(g, px, "it"); g.fillStyle = color; g.textAlign = align; g.fillText("Marechiaro", x, y); g.textAlign = "left"; };
// the list of fish (or nothing): two columns, Italian and German
function list(g, L, x, y, w, px, color, sub, rule, align = "left") {
 const de = L.some(l => l[1]), lh = align === "center" ? px * (de ? 2.15 : 1.5) : px * 1.62;
 L.forEach((l, i) => {
  const yy = y + i * lh;
  if (align === "center") { font(g, px); g.fillStyle = color; g.textAlign = "center"; g.fillText(l[0], x + w / 2, yy); if (l[1]) { font(g, Math.round(px * .62), "it"); g.fillStyle = sub; g.fillText(l[1], x + w / 2, yy + px * .82); } g.textAlign = "left"; return; }
  font(g, px); g.fillStyle = color; g.fillText(l[0], x, yy);
  if (l[1]) { font(g, px * .8); g.fillStyle = sub; g.textAlign = "right"; g.fillText(l[1], x + w, yy); g.textAlign = "left"; }
  if (rule) { g.fillStyle = rule; g.fillRect(x, yy + px * .55, w, 2); }
 });
 return y + L.length * lh;
}
const listH = (n, px, center) => n * px * (center ? 2.15 : 1.62);
// list size: bigger when there are few names
const lpx = (n, story) => (story ? [52, 52, 52, 50, 48, 44, 42, 38, 36] : [46, 46, 46, 44, 42, 38, 36, 32, 30])[Math.min(n, 8)];

// the words of a graphic as one measured block: every style measures it first, then builds frame and photo around it
// parts: kick, title, sub (second language), orn (ornament), list, body, note. Scale s shrinks everything together.
function block(g, c, o, s) {
 const w = o.w, A = o.align || "left", K = o.col, only = o.only || ["kick", "title", "sub", "orn", "list", "body", "note"], ops = [];
 let h = 0;
 const add = (gap, hh, fn) => { const y0 = ops.length ? h + gap : 0; ops.push([y0, fn]); h = y0 + hh; };
 const ax = x => A === "center" ? x + w / 2 : x;
 const txt = (arr, px, lh, kind, color, gap) => { if (!arr.length) return; add(gap, (arr.length - 1) * lh + px * 1.08, (x, y) => { font(g, px, kind); g.fillStyle = color; lines(g, arr, ax(x), y + px * .82, lh, A); }); };
 const has = k => only.includes(k);
 if (has("kick") && c.kick) { const px = Math.round(24 * s); add(0, px * .8, (x, y) => spaced(g, c.kick, ax(x), y + px * .76, px, Math.round(8 * s), K.acc, A)); }
 let ts = 0;
 if (has("title") && c.title[0]) { const t = fit(g, c.title[0], w, Math.round(o.tmax * s), Math.round((o.tmin || 48) * s), o.tlines || 2, "it"); ts = t.s; txt(t.lines, t.s, t.s * 1.06, "it", K.ink, Math.round(28 * s)); }
 if (has("sub") && c.title[1]) { const px = Math.max(Math.round(26 * s), Math.round((ts || o.tmax * s) * .42)); font(g, px, "it"); txt(wrap(g, c.title[1], w), px, px * 1.3, "it", K.soft, Math.round(12 * s)); }
 if (has("orn") && o.orn) add(Math.round(30 * s), 4, (x, y) => { g.fillStyle = K.acc; g.fillRect(x + w / 2 - 40 * s, y + 1, 80 * s, 2); g.beginPath(); g.arc(x + w / 2, y + 2, 6 * s, 0, Math.PI * 2); g.fill(); });
 const L = c.lines;
 if (has("list") && L.length) {
  const mode = o.list || "rows", gap = Math.round(40 * s);
  if (mode === "inline") { const px = Math.round(34 * s); font(g, px); txt(wrap(g, L.map(l => l[0]).join("  ·  "), w), px, px * 1.36, "sans", K.ink, gap); }
  else { const px = Math.round(lpx(L.length, o.story) * s * (o.listK || 1)), center = mode === "center", de = L.some(l => l[1]);
   const lh = center ? px * (de ? 2.15 : 1.5) : px * 1.62, hh = (L.length - 1) * lh + (center && de ? px * 1.5 : px * 1.1);
   add(gap, hh, (x, y) => list(g, L, x, y + px * .86, w, px, K.ink, K.soft, center ? null : K.rule, center ? "center" : "left")); }
 }
 if (has("body") && c.body[0]) { let px = Math.round(36 * s); font(g, px); txt(wrap(g, c.body[0], w), px, px * 1.38, "sans", K.body, Math.round(36 * s));
  if (c.body[1]) { px = Math.round(30 * s); font(g, px); txt(wrap(g, c.body[1], w), px, px * 1.38, "sans", K.soft, Math.round(10 * s)); } }
 if (has("note") && c.note[0]) { const px = Math.round(30 * s); font(g, px, "it"); txt(wrap(g, c.note[0] + (c.note[1] ? "  ·  " + c.note[1] : ""), w), px, px * 1.3, "it", K.acc, Math.round(34 * s)); }
 return { h, s, draw(x, y) { ops.forEach(([dy, fn]) => fn(x, y + dy)); return y + h; } };
}
// the largest scale at which the block fits maxH
function fitBlock(g, c, o, maxH) { let b; for (let s = o.grow || 1; s >= .5; s -= .04) { b = block(g, c, o, s); if (b.h <= maxH) return b; } return b; }
// same scale for several blocks that share one height
function fitBlocks(g, c, os, maxH) { let bs; for (let s = os[0].grow || 1; s >= .5; s -= .04) { bs = os.map(o => block(g, c, o, s)); if (bs.reduce((a, b) => a + b.h, 0) <= maxH) return bs; } return bs; }

const INK = { ink: C.ink, soft: C.soft, mute: C.mute, body: C.mute, acc: C.acc, rule: C.line };
const ON_BLUE = { ink: "#fff", soft: C.accLight, mute: C.accLight, body: "#e8eef5", acc: C.accLight, rule: "rgba(255,255,255,.14)" };
const footer = (g, x, w, y, mk, place) => { mark(g, x, y, 40, mk); font(g, 24); g.fillStyle = place; g.textAlign = "right"; g.fillText(PLACE, x + w, y - 4); g.textAlign = "left"; };

// eight looks; each draws in a 1080-wide space of height H
const STYLES = {
 carta: { name: "Carta", draw(g, H, c, img, ph, story) {
  g.fillStyle = C.paper; g.fillRect(0, 0, 1080, H);
  const top = story ? 220 : 80, bot = story ? 240 : 80, x = 84, w = 912, avail = H - top - bot - 100;
  const wantPh = !!(img || ph?.want), o = { w, col: INK, tmax: story ? 104 : 92, tmin: 52, story, grow: wantPh ? 1.25 : 1.5 };
  let b = fitBlock(g, c, o, wantPh ? avail - 300 : avail), phH = 0;
  if (wantPh) { phH = Math.min(avail - b.h - 64, Math.round((H - top - bot) * .52)); if (phH < 240) { phH = 0; b = fitBlock(g, c, { ...o, grow: 1.5 }, avail); } }
  let y = top;
  if (phH) { cover(g, img, x, y, w, phH, ph); y += phH + 64 + Math.max(0, (avail - phH - 64 - b.h) * .3); }
  else y += Math.max(0, (avail - b.h) * .42);
  b.draw(x, y);
  g.fillStyle = C.accSoft; g.fillRect(x, H - bot - 56, w, 2);
  footer(g, x, w, H - bot, C.acc, C.mute);
 } },
 foto: { name: "Foto piena", draw(g, H, c, img, ph, story) {
  cover(g, img, 0, 0, 1080, H, ph);
  const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "rgba(0,0,0,.42)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 360);
  mark(g, 72, (story ? 210 : 70) + 40, 52, "#fff");
  const x = 60, w = 960, pad = 52, bot = story ? 230 : 60;
  const b = fitBlock(g, c, { w: w - pad * 2, col: INK, tmax: 78, tmin: 46, tlines: 3, list: "inline", story }, H * (story ? .5 : .62) - pad * 2);
  const h = b.h + pad * 2, y0 = H - bot - h;
  g.fillStyle = C.card; rrect(g, x, y0, w, h, 14); g.fill();
  b.draw(x + pad, y0 + pad);
 } },
 blu: { name: "Blu pieno", draw(g, H, c, img, ph, story) {
  g.fillStyle = C.acc; g.fillRect(0, 0, 1080, H);
  const top = story ? 230 : 84, bot = story ? 240 : 84, x = 90, w = 900, avail = H - top - bot - 110;
  const wantPh = !!(img || ph?.want), base = { w, col: ON_BLUE, tmax: story ? 124 : 104, tmin: 56, tlines: 3, story, listK: .92 };
  const os = g2 => [{ ...base, grow: g2, only: ["kick", "title", "sub"] }, { ...base, only: ["list", "body", "note"] }];
  let [hd, tl] = fitBlocks(g, c, os(wantPh ? 1.2 : 1.5), wantPh ? avail - 300 : avail - 50);
  let d = 0;
  if (wantPh) { d = Math.min(story ? 620 : 420, avail - hd.h - tl.h - 120);
   if (d < 220) { [hd, tl] = fitBlocks(g, c, os(1), avail - 340); d = Math.min(story ? 620 : 420, avail - hd.h - tl.h - 120); }
   if (d < 220) { d = 0; [hd, tl] = fitBlocks(g, c, os(1.5), avail - 50); } }
  let y = hd.draw(x, top + (d ? Math.max(0, (avail - hd.h - tl.h - d - 120) * .4) : Math.max(0, (avail - 50 - hd.h - tl.h) * .42)));
  if (d) { const cy = y + 60 + d / 2; g.save(); g.beginPath(); g.arc(540, cy, d / 2, 0, Math.PI * 2); g.clip(); cover(g, img, 540 - d / 2, cy - d / 2, d, d, ph); g.restore(); y = cy + d / 2 + 60; }
  else y += 50;
  if (tl.h) tl.draw(x, y);
  footer(g, x, w, H - bot, "#fff", C.accLight);
 } },
 cornice: { name: "Cornice", draw(g, H, c, img, ph, story) {
  g.fillStyle = "#ecebe5"; g.fillRect(0, 0, 1080, H);
  const top = story ? 56 : 60, bot = story ? 56 : 60, x = 90, w = 900, ch = H - top - bot;
  g.fillStyle = "#fff"; g.fillRect(x - 30, top, w + 60, ch); g.strokeStyle = C.line; g.lineWidth = 2; g.strokeRect(x - 30, top, w + 60, ch);
  // inside the card: photo, words, the name at the foot; in a story the words end above the reply bar
  const inner = ch - 30 - (story ? 230 : 120), minPh = Math.round(ch * .34);
  const b = fitBlock(g, c, { w: w - 40, align: "center", col: INK, tmax: 80, tmin: 46, list: "inline", story }, inner - minPh - 70);
  const phH = inner - b.h - 70;
  cover(g, img, x, top + 30, w, phH, ph);
  b.draw(x + 20, top + 30 + phH + 64);
  mark(g, 540, story ? top + 30 + phH + 64 + b.h + 74 : top + ch - 46, 34, C.acc, "center");
 } },
 diviso: { name: "Diviso", draw(g, H, c, img, ph, story) {
  const x = 84, w = 912, bot = story ? 240 : 80;
  const o = { w, col: ON_BLUE, tmax: 96, tmin: 52, story, listK: .88 };
  const b = fitBlock(g, c, o, H - bot - Math.round(H * .36) - 130);
  const split = Math.round(Math.max(H * .36, Math.min(H * .64, H - bot - b.h - 130)));
  cover(g, img, 0, 0, 1080, split, ph);
  g.fillStyle = C.acc; g.fillRect(0, split, 1080, H - split);
  if (story) { const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 320); }
  mark(g, 84, (story ? 210 : 60) + 40, 46, "#fff");
  b.draw(x, split + Math.max(70, (H - bot - split - b.h) * .6));
 } },
 menu: { name: "Menu", draw(g, H, c, img, ph, story) {
  g.fillStyle = C.card; g.fillRect(0, 0, 1080, H);
  const top = 56, bot = 56, fh = H - top - bot, safeT = story ? 200 : 0, safeB = story ? 190 : 0;
  g.strokeStyle = C.acc; g.lineWidth = 3; g.strokeRect(56, top, 968, fh); g.lineWidth = 1.5; g.strokeRect(72, top + 16, 936, fh - 32);
  // the name at the head and the address at the foot stay inside the inner frame
  const room = fh - 32 - 2 * 60 - 120 - 90 - safeT - safeB;
  const b = fitBlock(g, c, { w: 780, align: "center", col: INK, tmax: 92, tmin: 50, orn: 1, list: "center", story, listK: .92, grow: 1.4 }, room);
  const y0 = top + 16 + 60 + 120 + safeT + Math.max(0, (room - b.h) / 2);
  mark(g, 540, y0 - 70, 50, C.acc, "center");
  b.draw(150, y0);
  font(g, 22); g.fillStyle = C.mute; g.textAlign = "center"; g.fillText(PLACE, 540, top + fh - 16 - 50 - safeB); g.textAlign = "left";
 } },
 sera: { name: "Sera", draw(g, H, c, img, ph, story) {
  cover(g, img, 0, 0, 1080, H, ph); g.fillStyle = "rgba(10,18,28,.58)"; g.fillRect(0, 0, 1080, H);
  const top = story ? 230 : 70, bot = story ? 250 : 70, room = H - top - bot - 140;
  const b = fitBlock(g, c, { w: 860, align: "center", col: { ...ON_BLUE, body: "#e8eef5" }, tmax: 112, tmin: 56, tlines: 3, list: "center", story, listK: .92, grow: 1.4 }, room);
  b.draw(110, top + (room - b.h) / 2);
  mark(g, 540, H - bot, 44, "#fff", "center");
 } },
 biglietto: { name: "Biglietto", draw(g, H, c, img, ph, story) {
  g.fillStyle = C.paper; g.fillRect(0, 0, 1080, H);
  const top = story ? 240 : 80, bot = story ? 250 : 80, avail = H - top - bot - 100 - 60;
  mark(g, 540, top + 30, 40, C.acc, "center");
  const wantPh = !!(img || ph?.want), o = { w: 860, align: "center", col: INK, tmax: 76, tmin: 44, list: "inline", story, grow: wantPh ? 1.25 : 1.6 };
  let b = fitBlock(g, c, o, wantPh ? avail - 280 : avail), pw = 0, phH = 0;
  if (wantPh) { pw = story ? 600 : 440; phH = Math.min(Math.round(pw * (story ? 1.22 : 1.0)), avail - b.h - 80); if (phH < 240) { phH = 0; b = fitBlock(g, c, { ...o, grow: 1.6 }, avail); } }
  let y = top + 100;
  if (phH) { g.fillStyle = "rgba(18,21,24,.08)"; g.fillRect(540 - pw / 2 + 14, y + 18, pw, phH); cover(g, img, 540 - pw / 2, y, pw, phH, ph); y += phH + 80; }
  else y += Math.max(40, (avail - b.h) / 2);
  b.draw(110, y);
  font(g, 22); g.fillStyle = C.mute; g.textAlign = "center"; g.fillText(PLACE, 540, H - bot); g.textAlign = "left";
 } }
};
const STYLE_ORDER = ["sera", "carta", "foto", "blu", "cornice", "diviso", "menu", "biglietto"];
const NEEDS_PHOTO = { foto: 1, sera: 1, diviso: 1, cornice: 1 };

async function draw(cv, p, width) {
 await fontsReady();
 const H = SX_FMT[p.fmt].h, k = width / 1080; cv.width = width; cv.height = Math.round(H * k);
 const g = cv.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); g.textBaseline = "alphabetic";
 const img = p.photo?.src ? await loadImg(p.photo.src) : null;
 const st = STYLES[p.style] || STYLES.carta;
 st.draw(g, H, content(p), img, { ...(p.photo || {}), want: NEEDS_PHOTO[p.style] }, p.fmt === "story");
 return cv;
}

/* ---------- state ---------- */
const SEED_LIB = [["05", "pescato"], ["18", "pescato"], ["02", "pescato"], ["08", "piatti"], ["15", "piatti"], ["s3", "piatti"], ["s4", "piatti"], ["s2", "piatti"], ["04", "piatti"], ["11", "piatti"],
 ["01", "sala"], ["07", "sala"], ["03", "sala"], ["10", "sala"], ["12", "sala"], ["16", "sala"], ["19", "sala"], ["17", "sala"], ["13", "squadra"], ["s1", "squadra"], ["09", "vini"], ["14", "vini"]]
 .map(([n, cat], i) => ({ id: "w" + n, src: `../web/${n}.jpg`, cat, at: Date.now() - (i + 1) * 36e5 * 7 }));
const CATS = [["tutte", "Tutte"], ["pescato", "Pescato"], ["piatti", "Piatti"], ["sala", "Sala"], ["squadra", "Squadra"], ["vini", "Vini"]];
const at = (d, t) => `${iso(addDays(new Date(), d))}T${t}`;
function sxSeed() {
 const P = (o) => ({ id: uid(), lang: "both", fmt: "post", style: "carta", photo: null, ...o, cap: "" });
 const L = [
  P({ tpl: "ric", f: TPL.ric.init(), style: "menu", fmt: "post", when: at(3, "12:00"), status: "review", by: "ak" }),
  P({ tpl: "piatto", f: { it: "Crudo di mare", de: "Rohe Meeresfrüchte", di: "", dd: "" }, style: "cornice", photo: { src: "../web/08.jpg", fx: .5, fy: .45, z: 1 }, when: at(4, "18:30"), status: "review", by: "ak" }),
  P({ tpl: "sala", f: { pick: 0, it: "", de: "" }, style: "sera", fmt: "story", photo: { src: "../web/07.jpg", fx: .5, fy: .5, z: 1 }, when: at(1, "17:30"), status: "sched", by: "voi" }),
  P({ tpl: "pescato", f: { fish: ["Branzino", "Orata", "Scampi", "Astice"], extra: [], note: 1, site: true }, style: "carta", fmt: "story", photo: { src: "../web/18.jpg", fx: .5, fy: .5, z: 1 }, when: at(-1, "11:40"), status: "pub", by: "voi" }),
  P({ tpl: "stampa", f: TPL.stampa.init(), style: "biglietto", photo: { src: "../web/06.jpg", fx: .5, fy: .5, z: 1 }, when: at(-2, "12:00"), status: "pub", by: "ak" })
 ];
 L.forEach(p => p.cap = caption(p));
 return { posts: L, lib: SEED_LIB.map(x => ({ id: x.id, cat: x.cat })), hidden: [], tab: "crea", cat: "tutte", cur: null };
}
if (!S.social) S.social = sxSeed();
const X = S.social;
let UP = []; try { UP = JSON.parse(localStorage.getItem(SX_UP_KEY)) || []; } catch (e) {}
const saveUp = () => { try { localStorage.setItem(SX_UP_KEY, JSON.stringify(UP)); return true; } catch (e) { return false; } };
const library = () => [...UP, ...SEED_LIB.filter(s => !X.hidden.includes(s.id)).map(s => ({ ...s, cat: (X.lib.find(l => l.id === s.id) || s).cat }))].sort((a, b) => b.at - a.at);
const photoById = id => library().find(p => p.id === id);
const sxSave = () => save();

/* ---------- screen ---------- */
let DAY = "", PLAN_DAY = "", SURE = "", SCHED = false, DRAG = null, TIMER = 0, CAP_EDITED = false;
const reviewCount = () => X.posts.filter(p => p.status === "review").length;
const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
const isDue = p => p.status === "sched" && p.when <= nowLocal();
const dueCount = () => X.posts.filter(isDue).length;
window.sxBadge = reviewCount; window.sxDue = dueCount;

window.rSocial = function () {
 const v = $("#v-social"), rc = reviewCount();
 v.innerHTML = `<div class="sx-top">
   <div class="seg sx-tabs" role="group" aria-label="Sezione">${[["crea", "Crea", "plus-circle"], ["cal", "Calendario", "calendar-dots"], ["lib", '<span class="sx-long">Archivio </span><span>foto</span>', "images"]].map(([k, l, ic]) => `<button data-sx-tab="${k}" aria-pressed="${X.tab === k}"><i class="ph ph-${ic}"></i>${l}${k === "cal" && rc ? `<span class="sx-dot">${rc}</span>` : ""}</button>`).join("")}</div>
   </div>
  <div id="sx-body"></div>`;
 ({ crea: X.cur ? rEditor : rPick, cal: rCal, lib: rLib })[X.tab]();
};

/* --- pick what to make --- */
function rPick() {
 const rc = reviewCount(), last = t => X.posts.filter(p => p.tpl === t && p.status === "pub").sort((a, b) => b.when.localeCompare(a.when))[0];
 $("#sx-body").innerHTML = `
  ${dueCount() ? `<button class="card sx-alert due" data-sx-tab="cal"><i class="ph ph-instagram-logo"></i><span><b>${dueCount() === 1 ? "Un post da pubblicare adesso" : dueCount() + " post da pubblicare adesso"}</b><small>Un tocco: si apre Instagram con l'immagine pronta.</small></span><i class="ph ph-caret-right"></i></button>` : ""}
  ${rc ? `<button class="card sx-alert" data-sx-tab="cal"><i class="ph ph-seal-check"></i><span><b>${rc === 1 ? "Un post da approvare" : rc + " post da approvare"}</b><small>Preparati da AK Design. Guardateli e approvate con un tocco.</small></span><i class="ph ph-caret-right"></i></button>` : ""}
  <h2 class="sx-h">Cosa volete pubblicare?</h2>
  ${PLAN_DAY ? `<p class="sx-for"><i class="ph ph-calendar-check"></i>Per ${PLAN_DAY === TODAY ? "oggi" : dIt(PLAN_DAY)}<button class="icon-btn" data-sx-planx aria-label="Togli il giorno"><i class="ph ph-x"></i></button></p>` : ""}
  <div class="sx-tpls">${Object.entries(TPL).map(([k, t]) => { const l = last(k);
   return `<button class="card sx-tpl ${k === "pescato" ? "big" : ""}" data-sx-new="${k}"><i class="ph ph-${t.icon}"></i><b>${t.name}</b><small>${t.hint}</small>${l ? `<em>Ultimo: ${whenLabel(l.when)}</em>` : ""}</button>`; }).join("")}</div>`;
}

/* --- the editor --- */
// from the Articoli screen: a post about that article, ready to style
const artF = a => ({ title: a.t, mag: a.mag, page: a.page ? "p. " + a.page : "" });
window.sxFromArt = a => { newPost("stampa"); Object.assign(X.cur.f, artF(a)); X.cur.cap = caption(X.cur); sxSave(); rSocial(); };
function newPost(tpl, photo) {
 const t = TPL[tpl], ph = photo || (t.photo ? library().find(p => p.cat === t.cat) : null);
 X.cur = { id: uid(), tpl, f: t.init(), fmt: tpl === "pescato" || tpl === "avviso" ? "story" : "post", style: tpl === "avviso" ? "blu" : tpl === "ric" ? "menu" : tpl === "stampa" ? "biglietto" : "sera", lang: "both",
  photo: ph ? { src: ph.src, fx: .5, fy: .5, z: 1 } : null, cap: "", status: "draft", by: "voi" };
 X.cur.cap = caption(X.cur); CAP_EDITED = false; SURE = ""; SCHED = false; X.tab = "crea"; sxSave();
}
function rEditor() {
 const p = X.cur, t = TPL[p.tpl];
 $("#sx-body").innerHTML = `
  <div class="sx-eh"><button class="btn ghost sm" data-sx-back><i class="ph ph-arrow-left"></i>Modelli</button><h2><i class="ph ph-${t.icon}"></i>${t.name}</h2><span class="sp"></span>
   <div class="seg" role="group" aria-label="Formato">${Object.entries(SX_FMT).map(([k, f]) => `<button data-sx-fmt="${k}" aria-pressed="${p.fmt === k}">${f.name}<span class="c">${f.ratio}</span></button>`).join("")}</div></div>
  <div class="sx-ed">
   <div class="sx-form">${formHTML(p)}</div>
   <div class="sx-pv">
    <div class="sx-frame ${p.fmt}"><canvas id="sx-cv" aria-label="Anteprima"></canvas>${p.fmt === "story" ? `<div class="sx-safe t"><span>Qui Instagram mette nome e foto profilo</span></div><div class="sx-safe b"><span>Qui c'è la barra per rispondere</span></div>` : ""}
     ${p.photo ? `<div class="sx-hint"><i class="ph ph-hand-pointing"></i>Trascinate per spostare la foto</div>` : ""}</div>
   </div>
  </div>`;
 bindForm(); paint(true);
}
const chip = (attr, val, on, label) => `<button type="button" data-${attr}="${val}" aria-pressed="${on}">${label}</button>`;
function photoBlock(p) {
 const t = TPL[p.tpl];
 return `<div class="card sx-sec"><div class="sx-sh"><b>Foto</b>${t.photo ? "" : "<small>facoltativa</small>"}</div>
  <div class="sx-ph">${p.photo ? `<span class="sx-th" style="background-image:url('${p.photo.src}')"></span>` : `<span class="sx-th none"><i class="ph ph-image"></i></span>`}
   <div class="sx-phb"><button class="btn sec sm" data-sx-libpick><i class="ph ph-images"></i>Dall'archivio</button>
    <label class="btn sec sm"><i class="ph ph-camera"></i>Scatta o carica<input type="file" accept="image/*" capture="environment" id="sx-shot" hidden></label>
    ${p.photo && !t.photo ? `<button class="btn ghost sm" data-sx-nophoto>Senza foto</button>` : ""}</div></div>
  ${p.photo ? `<label class="sx-zoom"><i class="ph ph-magnifying-glass-minus"></i><input type="range" min="1" max="2.2" step=".05" value="${p.photo.z || 1}" id="sx-z" aria-label="Ingrandisci la foto"><i class="ph ph-magnifying-glass-plus"></i></label>` : ""}</div>`;
}
function formHTML(p) {
 const f = p.f, T = p.tpl; let body = "";
 if (T === "pescato") {
  body = `<div class="card sx-sec"><div class="sx-sh"><b>Cosa c'è oggi</b><small>${f.fish.length + f.extra.filter(x => x[0]).length} scelti · il tedesco è già pronto</small></div>
   <div class="chips sx-fish">${FISH.map(([n]) => chip("sx-fish", n, f.fish.includes(n), n)).join("")}</div>
   ${f.extra.map((x, i) => `<div class="grid2 sx-extra"><input class="in" data-sx-ex="${i}.0" value="${esc(x[0])}" placeholder="Altro pesce"><span class="sx-exr"><input class="in" data-sx-ex="${i}.1" value="${esc(x[1])}" placeholder="Auf Deutsch"><button class="icon-btn" data-sx-exdel="${i}" aria-label="Togli"><i class="ph ph-x"></i></button></span></div>`).join("")}
   <button class="btn ghost sm" data-sx-exadd><i class="ph ph-plus"></i>Un pesce che non c'è nella lista</button>
   <div class="sx-sh" style="margin-top:6px"><b>Una riga in più</b></div>
   <div class="chips">${FISH_NOTE.map((n, i) => chip("sx-note", i, f.note === i, n[2])).join("")}</div>
   <label class="sx-row"><span><b>Aggiorna anche il sito</b><small>Il riquadro «Pescato del giorno» mostra la stessa foto e gli stessi pesci.</small></span><span class="sw"><input type="checkbox" id="sx-site" ${f.site ? "checked" : ""}><span></span></span></label></div>`;
 } else if (T === "avviso") {
  const a = AVVISI[f.kind];
  body = `<div class="card sx-sec"><div class="sx-sh"><b>Che avviso?</b></div>
   <div class="chips">${Object.entries(AVVISI).map(([k, x]) => chip("sx-kind", k, f.kind === k, x.name)).join("")}</div>
   ${a.date ? `<label class="f">Giorno<input class="in" type="date" data-sx-f="date" value="${f.date}" min="${TODAY}"></label>` : ""}
   ${a.range ? `<div class="grid2"><label class="f">Dal<input class="in" type="date" data-sx-f="from" value="${f.from}" min="${TODAY}"></label><label class="f">Al<input class="in" type="date" data-sx-f="to" value="${f.to}" min="${f.from}"></label></div>` : ""}
   ${a.free ? `<div class="grid2"><label class="f">Titolo<input class="in" data-sx-f="it" value="${esc(f.it)}" placeholder="Stasera musica dal vivo"></label><label class="f">Titel<input class="in" data-sx-f="de" value="${esc(f.de)}" placeholder="Auf Deutsch"></label></div>
    <div class="grid2"><label class="f">Testo<input class="in" data-sx-f="bi" value="${esc(f.bi)}"></label><label class="f">Text<input class="in" data-sx-f="bd" value="${esc(f.bd)}"></label></div>` : `<p class="sx-say"><i class="ph ph-quotes"></i>${esc(content({ ...p, lang: "it" }).title[0])}${content({ ...p, lang: "it" }).body[0] ? " · " + esc(content({ ...p, lang: "it" }).body[0]) : ""}</p>`}</div>`;
 } else if (T === "piatto") {
  body = `<div class="card sx-sec"><div class="sx-sh"><b>Il piatto</b></div>
   <div class="grid2"><label class="f">Nome<input class="in" data-sx-f="it" value="${esc(f.it)}" placeholder="Linguine all'astice"></label><label class="f">Auf Deutsch<input class="in" data-sx-f="de" value="${esc(f.de)}" placeholder="Linguine mit Hummer"></label></div>
   <div class="grid2"><label class="f">Due parole <small>facoltative</small><input class="in" data-sx-f="di" value="${esc(f.di)}" placeholder="Con pomodorini"></label><label class="f">Kurz auf Deutsch<input class="in" data-sx-f="dd" value="${esc(f.dd)}" placeholder="Mit Kirschtomaten"></label></div></div>`;
 } else if (T === "sala") {
  body = `<div class="card sx-sec"><div class="sx-sh"><b>La frase</b></div>
   <div class="sx-opts">${SALA.map((s, i) => `<button type="button" data-sx-pick="${i}" aria-pressed="${f.pick === i}"><b>${s[0]}</b><small>${s[1]}</small></button>`).join("")}<button type="button" data-sx-pick="-1" aria-pressed="${f.pick === -1}"><b>Scrivo io</b><small>Una frase vostra</small></button></div>
   ${f.pick === -1 ? `<div class="grid2"><label class="f">Frase<input class="in" data-sx-f="it" value="${esc(f.it)}"></label><label class="f">Auf Deutsch<input class="in" data-sx-f="de" value="${esc(f.de)}"></label></div>` : ""}</div>`;
 } else if (T === "ric") {
  body = `<div class="card sx-sec"><div class="sx-sh"><b>Quale riconoscimento?</b></div>
   <div class="sx-opts">${RIC.map((r, i) => `<button type="button" data-sx-pick="${i}" aria-pressed="${f.pick === i}"><b>${r[0]}</b><small>${r[2]}</small></button>`).join("")}</div>
   <div class="grid2"><label class="f">Una frase<input class="in" data-sx-f="bi" value="${esc(f.bi)}"></label><label class="f">Auf Deutsch<input class="in" data-sx-f="bd" value="${esc(f.bd)}"></label></div></div>`;
 } else if (T === "stampa") {
  body = `<div class="card sx-sec"><div class="sx-sh"><b>L'articolo</b>${S.arts?.length ? "<small>Sceglietelo tra quelli del sito o scrivetelo</small>" : ""}</div>
   ${S.arts?.length ? `<div class="chips">${S.arts.map(a => `<button data-sx-art="${a.id}" aria-pressed="${f.title === a.t}">${esc(a.t)}</button>`).join("")}</div>` : ""}
   <label class="f">Titolo dell'articolo<input class="in" data-sx-f="title" value="${esc(f.title)}"></label>
   <div class="grid2"><label class="f">Giornale o rivista<input class="in" data-sx-f="mag" value="${esc(f.mag)}"></label><label class="f">Pagina<input class="in" data-sx-f="page" value="${esc(f.page)}"></label></div></div>`;
 }
 return `<div class="card sx-sec"><div class="sx-sh"><b>Stile</b><small>${STYLES[p.style].name} · toccate per cambiarlo</small></div>
   <div class="sx-styles ${p.fmt}" role="group" aria-label="Stile">${STYLE_ORDER.map(s => `<button data-sx-style="${s}" aria-pressed="${p.style === s}"><canvas data-th="${s}"></canvas><span>${STYLES[s].name}</span></button>`).join("")}</div></div>
  ${photoBlock(p)}${body}
  <div class="card sx-sec"><div class="sx-sh"><b>Lingue</b><small>Bolzano legge in due lingue</small></div>
   <div class="seg" role="group" aria-label="Lingue">${[["both", "Italiano e tedesco"], ["it", "Solo italiano"], ["de", "Solo tedesco"]].map(([k, l]) => `<button data-sx-lang="${k}" aria-pressed="${p.lang === k}">${l}</button>`).join("")}</div></div>
  <div class="card sx-sec"><div class="sx-sh"><b>Testo sotto il post</b><span class="sp"></span>${CAP_EDITED ? `<button class="btn ghost sm" data-sx-recap><i class="ph ph-arrow-counter-clockwise"></i>Riscrivilo</button>` : `<small>Scritto dal pannello, potete cambiarlo</small>`}</div>
   <textarea class="in sx-cap" id="sx-cap" rows="6">${esc(p.cap)}</textarea>${p.fmt === "story" ? `<small class="sx-mini">Nelle storie il testo non si vede: lo usiamo se la ripubblicate come post.</small>` : ""}</div>
  <div class="sx-act">${actHTML(p)}</div>`;
}
function actHTML(p) {
 if (SCHED) {
  const pd = p.planDay && p.planDay > TODAY ? Math.round((new Date(p.planDay + "T12:00") - new Date(TODAY + "T12:00")) / 864e5) : -1;
  const opts = [...(pd > 2 ? [[`${dayName(p.planDay, { weekday: "long", day: "numeric" })} mattina`, pd, "11:00"], [`${dayName(p.planDay, { weekday: "long", day: "numeric" })} sera`, pd, "18:00"]] : []),
   ["Stasera", 0, "18:00"], ["Domani mattina", 1, "11:00"], ["Domani sera", 1, "18:00"], ["Dopodomani", 2, "12:00"]].filter(o => o[1] > 0 || new Date().getHours() < 17);
  return `<div class="card sx-sched"><div class="sx-sh"><b>Quando lo pubblicate?</b><span class="sp"></span><button class="icon-btn" data-sx-schedx aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
   <div class="chips">${opts.map(o => `<button type="button" data-sx-when="${at(o[1], o[2])}">${o[0]} · ${o[2]}</button>`).join("")}</div>
   <label class="f">Oppure scegliete giorno e ora<input class="in" type="datetime-local" id="sx-dt" min="${new Date(Date.now() + 6e5).toISOString().slice(0, 16)}" value="${p.planDay && p.planDay > TODAY ? p.planDay + "T18:00" : ""}"></label>
   <button class="btn pri" data-sx-when="custom"><i class="ph ph-calendar-check"></i>Programma</button></div>`;
 }
 return `<button class="btn pri big" data-sx-pub><i class="ph ph-instagram-logo"></i>Pubblica su Instagram</button>
  <button class="btn sec" data-sx-sched aria-label="Programma"><i class="ph ph-calendar-plus"></i><span class="sx-bl">Programma</span></button>
  <button class="btn ghost" data-sx-dl aria-label="Scarica"><i class="ph ph-download-simple"></i><span class="sx-bl">Scarica</span></button>`;
}
function bindForm() {
 const p = X.cur;
 $$("#sx-body [data-sx-f]").forEach(i => i.oninput = () => { p.f[i.dataset.sxF] = i.value; if (i.type === "date") { if (i.dataset.sxF === "from" && p.f.to < p.f.from) p.f.to = p.f.from; } recap(); paint(); });
 $$("#sx-body [data-sx-ex]").forEach(i => i.oninput = () => { const [a, b] = i.dataset.sxEx.split("."); p.f.extra[+a][+b] = i.value; recap(); paint(); });
 const cap = $("#sx-cap"); if (cap) cap.oninput = () => { p.cap = cap.value; if (!CAP_EDITED) { CAP_EDITED = true; } sxSave(); };
 const z = $("#sx-z"); if (z) z.oninput = () => { p.photo.z = +z.value; paint(); };
 const s = $("#sx-site"); if (s) s.onchange = () => { p.f.site = s.checked; sxSave(); };
 const sh = $("#sx-shot"); if (sh) sh.onchange = e => upload(e.target.files, ph => { p.photo = { src: ph.src, fx: .5, fy: .5, z: 1 }; rEditor(); });
 const cv = $("#sx-cv"); if (cv && p.photo) {
  cv.onpointerdown = e => { DRAG = { x: e.clientX, y: e.clientY, fx: p.photo.fx, fy: p.photo.fy, k: 1080 / cv.clientWidth }; cv.setPointerCapture(e.pointerId); $(".sx-frame").classList.add("drag"); };
  cv.onpointermove = e => { if (!DRAG) return; const sp = .9 / (p.photo.z || 1); p.photo.fx = Math.max(0, Math.min(1, DRAG.fx - (e.clientX - DRAG.x) * DRAG.k / 1080 * sp * 1.6)); p.photo.fy = Math.max(0, Math.min(1, DRAG.fy - (e.clientY - DRAG.y) * DRAG.k / 1080 * sp * 1.6)); paint(); };
  cv.onpointerup = cv.onpointercancel = () => { DRAG = null; $(".sx-frame")?.classList.remove("drag"); sxSave(); };
 }
}
function recap() { const p = X.cur; if (!CAP_EDITED) { p.cap = caption(p); const c = $("#sx-cap"); if (c) c.value = p.cap; } sxSave(); }
// the big preview at once, the eight style thumbnails a moment later
function paint(all) {
 cancelAnimationFrame(TIMER); TIMER = requestAnimationFrame(async () => {
  const p = X.cur, cv = $("#sx-cv"); if (!cv) return;
  await draw(cv, p, 1080);
  clearTimeout(paint.t); paint.t = setTimeout(() => $$("#sx-body canvas[data-th]").forEach(c => draw(c, { ...p, style: c.dataset.th }, 216)), all ? 0 : 260);
 });
}

/* --- calendar --- */
const ST_L = { review: ["Da approvare", "wait"], changes: ["Modifica chiesta", "no"], sched: ["In programma", "in"], pub: ["Pubblicato", "ok"], draft: ["Bozza", "off"] };
function whenLabel(w) {
 const d = w.slice(0, 10), t = w.slice(11, 16), dd = (new Date(d + "T12:00") - new Date(TODAY + "T12:00")) / 864e5;
 return `${dd === 0 ? "oggi" : dd === 1 ? "domani" : dd === -1 ? "ieri" : new Date(d + "T12:00").toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" })} alle ${t}`;
}
function rCal() {
 const L = X.posts.slice().sort((a, b) => a.when.localeCompare(b.when));
 const grp = [["due", "Da pubblicare adesso", "Un tocco: si apre Instagram con l'immagine, il testo è già copiato.", L.filter(isDue)],
  ["review", "Da approvare", "Li prepara AK Design. Si pubblicano solo dopo il vostro sì.", L.filter(p => p.status === "review" || p.status === "changes")],
  ["sched", "In programma", "All'ora scritta li ritrovate qui sopra, pronti da pubblicare.", L.filter(p => p.status === "sched" && !isDue(p))],
  ["pub", "Pubblicati", "", L.filter(p => p.status === "pub").reverse()]];
 const days = [...Array(14)].map((_, i) => iso(addDays(new Date(), i)));
 $("#sx-body").innerHTML = `
  <div class="card sx-week"><div class="card-h"><h2>Le prossime due settimane</h2><span class="sp"></span><button class="btn sec sm" data-sx-tab="crea"><i class="ph ph-plus"></i>Nuovo post</button></div>
   <div class="sx-days" role="group" aria-label="Giorni">${days.map(d => { const ps = X.posts.filter(p => p.when.slice(0, 10) === d);
    return `<button class="sx-day ${d === TODAY ? "now" : ""}" data-sx-day="${d}" aria-pressed="${d === DAY}"><small>${d === TODAY ? "Oggi" : dayName(d)}</small><b class="num">${+d.slice(8)}</b><span>${ps.slice(0, 3).map(p => `<i class="${ST_L[p.status][1]}"></i>`).join("")}</span></button>`; }).join("")}</div>
   ${DAY ? (() => { const ps = L.filter(p => p.when.slice(0, 10) === DAY);
    return `<div class="sx-dayv"><div class="sx-dh"><b>${DAY === TODAY ? "Oggi, " : ""}${dIt(DAY)}</b><span class="sp"></span><button class="btn pri sm" data-sx-newday="${DAY}"><i class="ph ph-plus"></i>Un post per questo giorno</button></div>
     ${ps.length ? `<div class="sx-rows">${ps.map(p => `<button class="card sx-post" data-sx-post="${p.id}"><canvas data-pc="${p.id}"></canvas>
    <span class="sx-pm"><b>${esc(content({ ...p, lang: "it" }).title[0] || TPL[p.tpl].name)}</b><small>${TPL[p.tpl].name} · ${SX_FMT[p.fmt].name} · ${whenLabel(p.when)}</small>
     <small class="by">${p.by === "ak" ? '<i class="ph ph-sparkle"></i>Preparato da AK Design' : '<i class="ph ph-user"></i>Fatto da voi'}</small></span>
    <span class="pill ${isDue(p) ? "wait" : ST_L[p.status][1]}">${isDue(p) ? "È ora" : ST_L[p.status][0]}</span></button>`).join("")}</div>` : `<p class="sx-mini"><i class="ph ph-calendar-blank"></i>Niente per questo giorno.</p>`}</div>`; })() : `<p class="sx-tip">Toccate un giorno per vedere i post o prepararne uno.</p>`}</div>
  ${grp.map(([k, h, sub, ps]) => ps.length ? `<div class="sx-grp"><div class="sx-gh"><h3>${h}</h3><em>${ps.length}</em><small>${sub}</small></div>
   <div class="sx-rows">${ps.map(p => `<button class="card sx-post" data-sx-post="${p.id}"><canvas data-pc="${p.id}"></canvas>
    <span class="sx-pm"><b>${esc(content({ ...p, lang: "it" }).title[0] || TPL[p.tpl].name)}</b><small>${TPL[p.tpl].name} · ${SX_FMT[p.fmt].name} · ${whenLabel(p.when)}</small>
     <small class="by">${p.by === "ak" ? '<i class="ph ph-sparkle"></i>Preparato da AK Design' : '<i class="ph ph-user"></i>Fatto da voi'}</small></span>
    <span class="pill ${isDue(p) ? "wait" : ST_L[p.status][1]}">${isDue(p) ? "È ora" : ST_L[p.status][0]}</span></button>`).join("")}</div></div>` : "").join("")}`;
 $$("#sx-body canvas[data-pc]").forEach(c => draw(c, X.posts.find(p => p.id === c.dataset.pc), 180));
}
function openPost(id) {
 const p = X.posts.find(x => x.id === id); if (!p) return; SURE = "";
 const st = ST_L[p.status];
 $("#sheet").setAttribute("aria-label", "Post");
 $("#sheet").innerHTML = `<div class="sh-grab"></div>
  <div class="sh-h"><h3>${TPL[p.tpl].name}</h3><span class="pill ${st[1]}">${st[0]}</span><span class="sp"></span><button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
  <div class="sx-pg"><div class="sx-frame ${p.fmt} small"><canvas id="sx-pcv"></canvas></div>
   <div class="sx-pi"><p class="sx-meta"><i class="ph ph-clock"></i>${p.status === "pub" ? "Pubblicato" : "Da pubblicare"} ${whenLabel(p.when)} · ${SX_FMT[p.fmt].name}<br><i class="ph ph-${p.by === "ak" ? "sparkle" : "user"}"></i>${p.by === "ak" ? "Preparato da AK Design" : "Fatto da voi"}</p>
    ${p.note ? `<p class="sx-note"><i class="ph ph-chat-circle-text"></i>Avete chiesto: «${esc(p.note)}»</p>` : ""}
    <div class="sx-capv">${esc(p.cap).replace(/\n/g, "<br>")}</div>
    <div class="sx-pa" id="sx-pa">${postActs(p)}</div></div></div>`;
 draw($("#sx-pcv"), p, 720); openPanel("#sheet"); document.body.classList.add("sheet-open");
}
function postActs(p) {
 if (p.status === "review" || p.status === "changes") return `<button class="btn pri big" data-sx-ok="${p.id}"><i class="ph ph-check"></i>Approva per ${whenLabel(p.when)}</button>
  <div class="sx-ask"><textarea class="in" id="sx-ask" rows="2" placeholder="Cosa cambiereste? Per esempio: un'altra foto"></textarea><button class="btn sec" data-sx-ask="${p.id}"><i class="ph ph-chat-circle-text"></i>Chiedi una modifica</button></div>
  <button class="btn ghost danger" data-sx-drop="${p.id}">${SURE === "drop" ? "Tocca ancora per scartarlo" : "Scarta"}</button>`;
 if (p.status === "sched") return `<button class="btn pri big" data-sx-now="${p.id}"><i class="ph ph-instagram-logo"></i>Pubblica su Instagram</button>
  <button class="btn sec" data-sx-edit="${p.id}"><i class="ph ph-pencil-simple"></i>Modifica</button>
  <button class="btn ghost danger" data-sx-unsched="${p.id}">${SURE === "uns" ? "Tocca ancora per toglierlo" : "Togli dal programma"}</button>`;
 return `<button class="btn sec" data-sx-again="${p.id}"><i class="ph ph-copy"></i>Usalo di nuovo</button><button class="btn ghost" data-sx-share="${p.id}"><i class="ph ph-instagram-logo"></i>Condividi di nuovo</button><button class="btn ghost" data-sx-dlp="${p.id}"><i class="ph ph-download-simple"></i>Scarica l'immagine</button>`;
}

/* --- photo library --- */
function rLib() {
 const all = library(), cat = X.cat, shown = cat === "tutte" ? all : all.filter(p => p.cat === cat);
 $("#sx-body").innerHTML = `
  <div class="sx-lh"><div class="chips">${CATS.map(([k, l]) => `<button type="button" data-sx-cat="${k}" aria-pressed="${cat === k}">${l}<span class="c">${k === "tutte" ? all.length : all.filter(p => p.cat === k).length}</span></button>`).join("")}</div><span class="sp"></span>
   <label class="btn pri"><i class="ph ph-upload-simple"></i>Carica foto<input type="file" accept="image/*" multiple id="sx-up" hidden></label></div>
  <p class="sx-mini"><i class="ph ph-info"></i>Piatti, sala, banco del pesce, la squadra: caricatele da telefono o tablet. Le usate qui e le trova anche AK Design per preparare i post.</p>
  ${shown.length ? `<div class="sx-grid">${shown.map(p => `<button class="sx-img" data-sx-img="${p.id}" style="background-image:url('${p.src}')"><span>${(CATS.find(c => c[0] === p.cat) || ["", ""])[1]}</span>${p.up ? '<em>Nuova</em>' : ""}</button>`).join("")}</div>`
   : `<div class="card"><div class="empty"><i class="ph ph-images"></i>Nessuna foto in questa categoria.</div></div>`}`;
 $("#sx-up").onchange = e => upload(e.target.files, null, true);
}
// photos are shrunk to 1600 px before they are kept, like Instagram does
function upload(files, done, ask) {
 const list = [...files].slice(0, 12); if (!list.length) return;
 Promise.all(list.map(file => new Promise(res => { const r = new FileReader(); r.onload = () => { const i = new Image(); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .85)); }; i.onerror = () => res(null); i.src = r.result; }; r.readAsDataURL(file); })))
  .then(srcs => {
   const cat = X.cur ? TPL[X.cur.tpl].cat : X.cat !== "tutte" ? X.cat : "piatti";
   const added = srcs.filter(Boolean).map(src => ({ id: "u" + uid(), src, cat, at: Date.now(), up: 1 }));
   UP = [...added, ...UP]; const ok = saveUp();
   if (!ok) toast("Foto aggiunte. In questa bozza restano finché non chiudete la pagina.", "info");
   if (done && added[0]) { done(added[0]); return; }
   if (ask) askCat(added.map(a => a.id)); else rSocial();
  });
}
function askCat(ids) {
 $("#sheet").innerHTML = `<div class="sh-grab"></div><div class="sh-h"><h3>${ids.length === 1 ? "Che foto è?" : `Che foto sono? (${ids.length})`}</h3><span class="sp"></span><button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
  <div class="sx-new">${ids.map(id => `<span style="background-image:url('${photoById(id).src}')"></span>`).join("")}</div>
  <div class="chips sx-bigchips">${CATS.slice(1).map(([k, l]) => `<button type="button" data-sx-setcat="${k}" data-ids="${ids.join(",")}">${l}</button>`).join("")}</div>`;
 openPanel("#sheet"); document.body.classList.add("sheet-open");
}
function openImg(id) {
 const p = photoById(id); if (!p) return; SURE = "";
 const USE = { pescato: ["pescato"], piatti: ["piatto"], sala: ["sala", "avviso"], squadra: ["sala"], vini: ["piatto", "sala"] }, uses = (USE[p.cat] || ["sala"]).map(k => [k, TPL[k]]);
 $("#sheet").innerHTML = `<div class="sh-grab"></div><div class="sh-h"><h3>Foto</h3><span class="sp"></span><button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
  <div class="sx-pg"><img class="sx-big" src="${p.src}" alt="">
   <div class="sx-pi"><div class="sx-sh"><b>Categoria</b></div><div class="chips">${CATS.slice(1).map(([k, l]) => `<button type="button" data-sx-setcat="${k}" data-ids="${id}" data-stay aria-pressed="${p.cat === k}">${l}</button>`).join("")}</div>
    <div class="sx-sh" style="margin-top:18px"><b>Usala per</b></div>
    <div class="sx-uses">${uses.map(([k, t]) => `<button class="btn sec" data-sx-use="${k}" data-id="${id}"><i class="ph ph-${t.icon}"></i>${t.name}</button>`).join("")}</div>
    <button class="btn ghost danger" data-sx-del="${id}" style="margin-top:18px">${SURE === "del" ? "Tocca ancora per toglierla" : "Togli dall'archivio"}</button></div></div>`;
 openPanel("#sheet"); document.body.classList.add("sheet-open");
}
function libPick() {
 const p = X.cur, cat = TPL[p.tpl].cat, all = library(), first = all.filter(x => x.cat === cat), rest = all.filter(x => x.cat !== cat);
 $("#sheet").innerHTML = `<div class="sh-grab"></div><div class="sh-h"><h3>Scegliete una foto</h3><span class="sp"></span><button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div>
  <div class="sx-grid in-sheet">${[...first, ...rest].map(x => `<button class="sx-img" data-sx-choose="${x.id}" style="background-image:url('${x.src}')" aria-pressed="${p.photo?.src === x.src}"><span>${(CATS.find(c => c[0] === x.cat) || ["", ""])[1]}</span></button>`).join("")}</div>`;
 openPanel("#sheet"); document.body.classList.add("sheet-open");
}

/* --- publishing: the phone's share sheet hands the image to Instagram, the caption goes to the clipboard --- */
let READY = null; // { p, file } kept for a second tap when the browser wants a fresh one
async function copyText(t) {
 try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
 const a = document.createElement("textarea"); a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select();
 let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); return ok;
}
async function makeFile(p) {
 const c = await draw(document.createElement("canvas"), p, 1080);
 const b = await new Promise(r => c.toBlob(r, "image/jpeg", .92));
 return new File([b], `marechiaro-${p.tpl}-${p.fmt}.jpg`, { type: "image/jpeg" });
}
async function shareIG(p, done) {
 const copied = await copyText(p.cap || "");
 const file = await makeFile(p);
 READY = { p, file, copied, done };
 if (navigator.canShare && navigator.canShare({ files: [file] })) {
  try { await navigator.share({ files: [file] }); return askDone(); }
  catch (e) { if (e.name === "AbortError") return toast("Non è uscito niente: il post è ancora qui.", "arrow-counter-clockwise"); return guide(true); }
 }
 // computer, or a browser without sharing: the image is saved and the steps are shown
 const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
 guide(false);
}
const igSteps = p => p.fmt === "story"
 ? `<li>In Instagram toccate <b>+</b> e scegliete <b>Storia</b>.</li><li>Prendete l'immagine appena salvata: è già della misura giusta.</li><li>Toccate <b>La tua storia</b>.</li>`
 : `<li>In Instagram toccate <b>+</b> e scegliete <b>Post</b>.</li><li>Prendete l'immagine appena salvata e andate avanti.</li><li>Nella didascalia tenete premuto e <b>incollate</b>: il testo è già copiato.</li>`;
function sheetIG(inner) {
 $("#sheet").setAttribute("aria-label", "Instagram");
 $("#sheet").innerHTML = `<div class="sh-grab"></div><div class="sh-h"><h3>Su Instagram</h3><span class="sp"></span><button class="icon-btn" data-close aria-label="Chiudi"><i class="ph ph-x"></i></button></div><div class="sx-igs">${inner}</div>`;
 openPanel("#sheet"); document.body.classList.add("sheet-open");
}
function guide(retry) {
 const { p, copied } = READY;
 sheetIG(`${retry ? `<p>Tutto pronto. Toccate qui sotto e scegliete <b>Instagram</b> dall'elenco.</p><button class="btn pri big" data-sx-again-share><i class="ph ph-instagram-logo"></i>Apri Instagram</button>`
  : `<p class="sx-ok"><i class="ph ph-check-circle"></i>Immagine salvata${copied ? ", testo copiato" : ""}.</p><ol>${igSteps(p)}</ol>`}
  ${copied ? "" : `<p class="sx-mini"><i class="ph ph-info"></i>Il testo da incollare: <button class="btn ghost sm" data-sx-copy>Copialo</button></p>`}
  <div class="sx-igd"><button class="btn sec" data-sx-done><i class="ph ph-check"></i>Fatto, è uscito</button><button class="btn ghost" data-close>Non ancora</button></div>`);
}
function askDone() {
 const { p, copied } = READY;
 sheetIG(`<p>${p.fmt === "story" ? "Se avete scelto <b>Storia</b>, l'immagine è già della misura giusta." : `Nella didascalia tenete premuto e <b>incollate</b>${copied ? ": il testo è già copiato" : ""}.`}</p>
  <p class="sx-q">È uscito su Instagram?</p>
  <div class="sx-igd"><button class="btn pri big" data-sx-done><i class="ph ph-check"></i>Sì, segnalo come pubblicato</button><button class="btn ghost" data-close>Non ancora</button></div>`);
}
/* --- saving --- */
function finish(p, status, when) {
 const out = { ...JSON.parse(JSON.stringify(p)), id: p.id, status, when };
 X.posts = X.posts.filter(x => x.id !== p.id); X.posts.push(out);
 if (p.tpl === "pescato" && p.f.site && status === "pub") {
  const L = [...p.f.fish.map(n => FISH.find(x => x[0] === n) || [n, n]), ...p.f.extra.filter(x => x[0])];
  Object.assign(S.fish, { on: true, at: TODAY, img: p.photo?.src || S.fish.img, sample: false, t: "Il pescato di oggi", tde: "Der Fang des Tages", p: joinIt(L.map(x => x[0])) + ".", pde: joinDe(L.map(x => x[1])) + "." });
 }
 X.cur = null; SURE = ""; SCHED = false; sxSave();
}
async function download(p) {
 const c = await draw(document.createElement("canvas"), p, 1080);
 c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `marechiaro-${p.tpl}-${p.fmt}.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/jpeg", .92);
}

/* --- taps --- */
document.addEventListener("click", e => {
 const b = e.target.closest("button, label"); if (!b) return;
 const D = b.dataset, p = X.cur, inSx = b.closest("#v-social, #sheet");
 if (!inSx) return;
 if (D.sxTab) { X.tab = D.sxTab; if (D.sxTab === "crea") { /* keep the draft */ } sxSave(); rSocial(); enter($("#v-social")); return; }
 if (D.sxNew) { newPost(D.sxNew); if (PLAN_DAY) { X.cur.planDay = PLAN_DAY; PLAN_DAY = ""; } rSocial(); return; }
 if (D.sxArt) { const a = S.arts.find(x => x.id === D.sxArt); if (a) { Object.assign(p.f, artF(a)); p.cap = caption(p); rSocial(); } return; }
 if (D.sxDay) { DAY = DAY === D.sxDay ? "" : D.sxDay; rCal(); return; }
 if (D.sxNewday) { PLAN_DAY = D.sxNewday; X.cur = null; X.tab = "crea"; sxSave(); rSocial(); toast(`Scegliete cosa preparare per ${PLAN_DAY === TODAY ? "oggi" : dIt(PLAN_DAY)}.`, "calendar-check"); return; }
 if (D.sxPlanx !== undefined) { PLAN_DAY = ""; rSocial(); return; }
 if (D.sxBack !== undefined) { X.cur = null; sxSave(); rSocial(); return; }
 if (D.sxFmt) { p.fmt = D.sxFmt; sxSave(); rEditor(); return; }
 if (D.sxStyle) { p.style = D.sxStyle; $$("#sx-body [data-sx-style]").forEach(x => x.setAttribute("aria-pressed", x === b)); const l = b.closest(".sx-sec").querySelector(".sx-sh small"); if (l) l.textContent = `${STYLES[p.style].name} · toccate per cambiarlo`; sxSave(); paint(); return; }
 if (D.sxLang) { p.lang = D.sxLang; $$("#sx-body [data-sx-lang]").forEach(x => x.setAttribute("aria-pressed", x === b)); recap(); paint(); return; }
 if (D.sxFish) { const n = D.sxFish; p.f.fish = p.f.fish.includes(n) ? p.f.fish.filter(x => x !== n) : [...p.f.fish, n]; b.setAttribute("aria-pressed", p.f.fish.includes(n)); const s = $("#sx-body .sx-sec:nth-child(2) .sx-sh small"); if (s) s.textContent = `${p.f.fish.length + p.f.extra.filter(x => x[0]).length} scelti · il tedesco è già pronto`; recap(); paint(); return; }
 if (D.sxExadd !== undefined) { p.f.extra.push(["", ""]); rEditor(); $$("#sx-body [data-sx-ex]").at(-2)?.focus(); return; }
 if (D.sxExdel !== undefined) { p.f.extra.splice(+D.sxExdel, 1); recap(); rEditor(); return; }
 if (D.sxNote !== undefined) { p.f.note = +D.sxNote; $$("#sx-body [data-sx-note]").forEach(x => x.setAttribute("aria-pressed", x === b)); recap(); paint(); return; }
 if (D.sxKind) { p.f.kind = D.sxKind; recap(); rEditor(); return; }
 if (D.sxPick !== undefined) { p.f.pick = +D.sxPick; recap(); rEditor(); return; }
 if (D.sxNophoto !== undefined) { p.photo = null; sxSave(); rEditor(); return; }
 if (D.sxLibpick !== undefined) { libPick(); return; }
 if (D.sxChoose) { const x = photoById(D.sxChoose); X.cur.photo = { src: x.src, fx: .5, fy: .5, z: 1 }; sxSave(); closeAll(); rEditor(); return; }
 if (D.sxRecap !== undefined) { CAP_EDITED = false; recap(); rEditor(); return; }
 if (D.sxSched !== undefined) { SCHED = true; SURE = ""; $(".sx-act").innerHTML = actHTML(p); $(".sx-act").scrollIntoView({ block: "nearest", behavior: CALM ? "auto" : "smooth" }); return; }
 if (D.sxSchedx !== undefined) { SCHED = false; $(".sx-act").innerHTML = actHTML(p); return; }
 if (D.sxWhen) { let w = D.sxWhen; if (w === "custom") { w = $("#sx-dt").value; if (!w) { toast("Scegliete giorno e ora.", "warning"); return; } } const name = TPL[p.tpl].name; finish(p, "sched", w); X.tab = "cal"; rSocial(); toast(`${name}: in programma ${whenLabel(w)}. A quell'ora lo trovate pronto nel calendario.`, "calendar-check"); return; }
 if (D.sxPub !== undefined) { if (!p.cap) p.cap = caption(p); shareIG(p, () => { const site = p.tpl === "pescato" && p.f.site; finish(p, "pub", nowLocal()); X.tab = "cal"; rSocial(); toast(`Segnato come pubblicato${site ? ". Il pescato è aggiornato anche sul sito" : ""}.`, "instagram-logo"); }); return; }
 if (D.sxDl !== undefined) { download(p); return; }
 if (D.sxPost) { openPost(D.sxPost); return; }
 const P = id => X.posts.find(x => x.id === id);
 if (D.sxOk) { const q = P(D.sxOk); q.status = "sched"; q.note = ""; sxSave(); closeAll(); rSocial(); toast(`Approvato: ${whenLabel(q.when)} lo trovate pronto da pubblicare.`, "seal-check"); return; }
 if (D.sxAsk) { const q = P(D.sxAsk), t = $("#sx-ask").value.trim(); if (!t) { $("#sx-ask").focus(); toast("Scrivete cosa cambiereste.", "warning"); return; } q.status = "changes"; q.note = t; sxSave(); closeAll(); rSocial(); toast("Richiesta mandata ad AK Design.", "chat-circle-text"); return; }
 if (D.sxDrop) { if (SURE !== "drop") { SURE = "drop"; $("#sx-pa").innerHTML = postActs(P(D.sxDrop)); return; } X.posts = X.posts.filter(x => x.id !== D.sxDrop); sxSave(); closeAll(); rSocial(); toast("Post scartato.", "trash"); return; }
 if (D.sxNow) { const q = P(D.sxNow); shareIG(q, () => { finish(q, "pub", nowLocal()); rSocial(); toast("Segnato come pubblicato.", "instagram-logo"); }); return; }
 if (D.sxShare) { shareIG(P(D.sxShare), () => { closeAll(); toast("Fatto.", "instagram-logo"); }); return; }
 if (D.sxAgainShare !== undefined) { const r = READY; if (!r) return; navigator.share({ files: [r.file] }).then(askDone).catch(e => { if (e.name !== "AbortError") toast("Instagram non si è aperto. Scaricate l'immagine e caricatela da lì.", "warning"); }); return; }
 if (D.sxCopy !== undefined) { if (READY) copyText(READY.p.cap || "").then(ok => toast(ok ? "Testo copiato." : "Copia non riuscita.", ok ? "copy" : "warning")); return; }
 if (D.sxDone !== undefined) { const r = READY; READY = null; closeAll(); if (r?.done) r.done(); return; }
 if (D.sxUnsched) { if (SURE !== "uns") { SURE = "uns"; $("#sx-pa").innerHTML = postActs(P(D.sxUnsched)); return; } const q = P(D.sxUnsched); X.posts = X.posts.filter(x => x !== q); X.cur = { ...q, status: "draft" }; X.tab = "crea"; CAP_EDITED = true; sxSave(); closeAll(); rSocial(); toast("Tolto dal programma: lo trovate qui da modificare.", "arrow-counter-clockwise"); return; }
 if (D.sxEdit) { const q = P(D.sxEdit); X.posts = X.posts.filter(x => x !== q); X.cur = { ...q, status: "draft" }; X.tab = "crea"; CAP_EDITED = true; sxSave(); closeAll(); rSocial(); return; }
 if (D.sxAgain) { const q = P(D.sxAgain); X.cur = { ...JSON.parse(JSON.stringify(q)), id: uid(), status: "draft", by: "voi" }; X.tab = "crea"; CAP_EDITED = false; X.cur.cap = caption(X.cur); sxSave(); closeAll(); rSocial(); return; }
 if (D.sxDlp) { download(P(D.sxDlp)); return; }
 if (D.sxCat) { X.cat = D.sxCat; sxSave(); rLib(); return; }
 if (D.sxImg) { openImg(D.sxImg); return; }
 if (D.sxSetcat) {
  D.ids.split(",").forEach(id => { const u = UP.find(x => x.id === id); if (u) u.cat = D.sxSetcat; else { const l = X.lib.find(x => x.id === id); if (l) l.cat = D.sxSetcat; } });
  saveUp(); sxSave();
  if (D.stay !== undefined) { $$("#sheet [data-sx-setcat]").forEach(x => x.setAttribute("aria-pressed", x === b)); rLib(); return; }
  closeAll(); rSocial(); toast("Foto nell'archivio.", "images"); return;
 }
 if (D.sxUse) { const ph = photoById(D.id); closeAll(); newPost(D.sxUse, ph); rSocial(); return; }
 if (D.sxDel) { if (SURE !== "del") { SURE = "del"; b.textContent = "Tocca ancora per toglierla"; return; } if (UP.some(x => x.id === D.sxDel)) { UP = UP.filter(x => x.id !== D.sxDel); saveUp(); } else X.hidden.push(D.sxDel); sxSave(); closeAll(); rLib(); toast("Foto tolta dall'archivio.", "trash"); return; }
});

if (S.ui.view === "social") rSocial();
renderNav(); if (S.ui.view === "home") rHome();
