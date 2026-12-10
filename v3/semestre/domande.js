/* Domande delle prove. Per aggiornarle basta sostituire questo file sul sito.
   type "mc"   = risposta multipla: options (5 testi), answer = indice della giusta (0-4)
   type "comp" = completamento: accept = elenco delle risposte accettate
   "src" = testo mostrato in cima alla materia (fonte, avvisi). */
/* Appello: cambia id e nome a ogni nuovo appello. Le risposte dei vecchi appelli restano nel pannello. */
window.APPELLO = { id: "2026-12-10", name: "Primo appello · 10 dicembre 2026" };

window.SUBJECTS = [
  { id: "chimica",  name: "Chimica",  icon: "⚗️", src: "", qs: [] },
  { id: "fisica",   name: "Fisica",   icon: "🧲", src: "", qs: [] },
  { id: "biologia", name: "Biologia", icon: "🧬", src: "", qs: [] },
  { id: "prova", name: "Prova", icon: "✏️",
    src: "Domande di esempio, solo per vedere come funziona.",
    qs: [
      { type: "mc", text: "Qual è il numero atomico del carbonio?", options: ["4", "6", "8", "12", "14"], answer: 1 },
      { type: "mc", text: "Quale organello produce la maggior parte dell'ATP nella cellula eucariote?", options: ["Ribosoma", "Apparato di Golgi", "Mitocondrio", "Lisosoma", "Nucleo"], answer: 2 },
      { type: "comp", text: "L'unità di misura della forza nel Sistema Internazionale è il ______.", accept: ["newton", "N"] }
    ] }
];
