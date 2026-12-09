/* Marechiaro panel: sign-in, roles and the shared data in Firestore.
   Demo mode (?demo, inside the tablet frame, or the "Prova la demo" button) keeps the old local-only behaviour. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, onSnapshot, collection, writeBatch, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { FB } from "./firebase-config.js";

const q = new URLSearchParams(location.search);
const boot = mc => { window.MC = mc; document.getElementById("login")?.remove(); const s = document.createElement("script"); s.src = "app.js?v=35"; s.onload = () => { const x = document.createElement("script"); x.src = "social.js?v=14"; document.body.append(x); }; document.body.append(s); };
if (q.has("demo") || window.top !== window || !FB.apiKey) { boot({ demo: true }); }
else start();

function start() {
 const app = initializeApp(FB), auth = getAuth(app), db = getFirestore(app);
 auth.languageCode = "it";
 const L = document.getElementById("login"), f = L.querySelector("form"), msg = L.querySelector(".lg-msg");
 const say = (t, ok) => { msg.textContent = t; msg.classList.toggle("ok", !!ok); };
 const err = e => ({ "auth/invalid-credential": "Email o password non corrette.", "auth/invalid-email": "Email non valida.", "auth/too-many-requests": "Troppi tentativi: riprovate tra qualche minuto.", "auth/weak-password": "La password deve avere almeno 6 caratteri.", "auth/email-already-in-use": "Esiste già un account con questa email.", "auth/network-request-failed": "Nessuna connessione." }[e.code] || "Qualcosa non ha funzionato. Riprovate.");
 let setup = false, hold = false;
 getDoc(doc(db, "config", "setup")).then(d => { setup = !d.exists(); L.classList.toggle("first", setup); }).catch(() => {});
 L.classList.add("on");

 f.onsubmit = async e => {
  e.preventDefault(); say("");
  const em = f.email.value.trim(), pw = f.pw.value, nm = f.nome.value.trim();
  f.querySelector("button[type=submit]").disabled = true;
  try {
   if (setup) {
    if (!nm) throw { code: "x-name" };
    // hold the sign-in handler until the account and its admin record exist together
    hold = true;
    let c;
    try { c = await createUserWithEmailAndPassword(auth, em, pw); }
    catch (x) { if (x.code !== "auth/email-already-in-use") throw x; c = await signInWithEmailAndPassword(auth, em, pw); }
    const b = writeBatch(db);
    b.set(doc(db, "utenti", c.user.uid), { nome: nm, email: em, ruolo: "admin", attivo: true, creato: serverTimestamp() });
    b.set(doc(db, "config", "setup"), { da: c.user.uid, il: serverTimestamp() });
    await b.commit();
    hold = false; enter(c.user);
   } else await signInWithEmailAndPassword(auth, em, pw);
  } catch (x) { hold = false; say(x.code === "x-name" ? "Scrivete il vostro nome." : err(x)); }
  f.querySelector("button[type=submit]").disabled = false;
 };
 L.querySelector("[data-forgot]").onclick = async () => {
  const em = f.email.value.trim(); if (!em) return say("Scrivete prima la vostra email.");
  try { await sendPasswordResetEmail(auth, em); say("Vi abbiamo mandato una mail per scegliere una nuova password.", true); } catch (x) { say(err(x)); }
 };
 L.querySelector("[data-demo]").onclick = () => boot({ demo: true });

 let started = false;
 onAuthStateChanged(auth, user => { if (user && !hold) enter(user); });
 async function enter(user) {
  if (started) return;
  const me = await getDoc(doc(db, "utenti", user.uid)).catch(() => null);
  if (!me?.exists() || !me.data().attivo) { await signOut(auth); return say("Questo account non è attivo. Chiedete a un amministratore."); }
  started = true;
  const U = { uid: user.uid, ...me.data() }, admin = U.ruolo === "admin";
  const rP = doc(db, "ristorante", "prenotazioni"), rI = doc(db, "ristorante", "impostazioni");
  const [p, i] = await Promise.all([getDoc(rP), getDoc(rI)]);
  const state = p.exists() && i.exists() ? { ...i.data().s, res: p.data().res } : null;
  let last = { p: JSON.stringify(state?.res ?? null), i: "" }, timer;
  if (state) { const { res, ...rest } = state; last.i = JSON.stringify(rest); }

  const mc = {
   demo: false, user: U, admin, state, users: [],
   push(S) {
    clearTimeout(timer);
    timer = setTimeout(() => {
     const { ui, res, ...rest } = S, jp = JSON.stringify(res), ji = JSON.stringify(rest);
     if (jp !== last.p) { last.p = jp; setDoc(rP, { res: JSON.parse(jp), agg: serverTimestamp(), da: U.nome }).catch(() => window.toast?.("Prenotazioni non salvate: controllate la connessione.", "warning")); }
     if (admin && ji !== last.i) { last.i = ji; setDoc(rI, { s: JSON.parse(ji), agg: serverTimestamp() }).catch(() => window.toast?.("Impostazioni non salvate.", "warning")); }
    }, 350);
   },
   logout: () => signOut(auth).then(() => location.reload()),
   async createUser(nome, email, ruolo) {
    const sec = initializeApp(FB, "nuovo-" + Date.now()), sa = getAuth(sec);
    const pw = crypto.getRandomValues(new Uint32Array(4)).join("-") + "Aa!";
    const c = await createUserWithEmailAndPassword(sa, email, pw);
    await setDoc(doc(db, "utenti", c.user.uid), { nome, email, ruolo, attivo: true, creato: serverTimestamp() });
    await signOut(sa);
    await sendPasswordResetEmail(auth, email);
   },
   setUser: (uid, data) => updateDoc(doc(db, "utenti", uid), data),
   err
  };
  // other tablets see changes live
  onSnapshot(rP, s => { if (s.metadata.hasPendingWrites || !s.exists()) return; const j = JSON.stringify(s.data().res); if (j === last.p) return; last.p = j; window.MC_apply?.({ res: s.data().res }); });
  onSnapshot(rI, s => { if (s.metadata.hasPendingWrites || !s.exists()) return; const j = JSON.stringify(s.data().s); if (j === last.i) return; last.i = j; window.MC_apply?.(s.data().s); });
  onSnapshot(collection(db, "utenti"), s => { mc.users = s.docs.map(d => ({ uid: d.id, ...d.data() })).sort((a, b) => (a.ruolo > b.ruolo ? 1 : -1) || a.nome.localeCompare(b.nome)); window.MC_users?.(); });
  boot(mc);
 }
}
