/* Concert gallery for live.html: builds the grid from window.LIVE and runs the lightbox. */
(function () {
  const ARTISTS = {
    marracash: { name: 'Marracash', place: 'Unipol Forum, Assago', year: '2025' },
    ernia: { name: 'Ernia', place: 'Arena di Jesolo, data zero', year: '2026' },
    mace: { name: 'Mace', place: 'Unipol Forum, Assago', year: '2026' },
    nayt: { name: 'Nayt', place: 'Unipol Forum, Assago', year: '2026' },
  };
  const ORDER = ['marracash', 'ernia', 'mace', 'nayt'];
  let current = [];   // photos in the lightbox's order
  let idx = 0;

  const img = (p, i, list) => {
    const fig = document.createElement('button');
    fig.className = 'ph';
    fig.type = 'button';
    fig.style.setProperty('--ar', (p.w / p.h).toFixed(3));
    fig.setAttribute('aria-label', `Apri foto ${i + 1} di ${list.length}, ${ARTISTS[p.a].name}`);
    const im = document.createElement('img');
    im.src = p.t; im.loading = 'lazy'; im.decoding = 'async';
    im.width = p.w; im.height = p.h; im.alt = `${ARTISTS[p.a].name} live, foto di Abdellah Khanani`;
    fig.appendChild(im);
    fig.addEventListener('click', () => open(list, i));
    return fig;
  };

  const all = ORDER.flatMap(a => window.LIVE[a].map(p => ({ ...p, a })));

  const grid = document.getElementById('grid');
  const chips = document.querySelectorAll('[data-f]');
  /* "Tutte" alternates the four concerts, so no single night fills the first screen */
  const pools = ORDER.map(a => all.filter(p => p.a === a));
  const mixed = [];
  for (let i = 0; pools.some(p => p[i]); i++) pools.forEach(p => p[i] && mixed.push(p[i]));
  const counts = { all: mixed.length };
  ORDER.forEach(a => (counts[a] = window.LIVE[a].length));
  chips.forEach(c => (c.querySelector('i').textContent = counts[c.dataset.f]));
  const show = f => {
    const list = f === 'all' ? mixed : all.filter(p => p.a === f);
    grid.replaceChildren(...list.map((p, i) => img(p, i, list)));
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.f === f));
  };
  chips.forEach(c => c.addEventListener('click', () => show(c.dataset.f)));
  show('all');

  /* lightbox */
  const lb = document.getElementById('lb');
  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('.lb__cap');
  function render() {
    const p = current[idx];
    lbImg.src = p.f; lbImg.alt = `${ARTISTS[p.a].name} live`;
    lbCap.textContent = `${ARTISTS[p.a].name} · ${idx + 1} / ${current.length}`;
    [current[idx + 1], current[idx - 1]].forEach(n => { if (n) new Image().src = n.f; });
  }
  function open(list, i) { current = list; idx = i; render(); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; lbImg.src = ''; }
  const step = d => { idx = (idx + d + current.length) % current.length; render(); };
  lb.querySelector('.lb__x').addEventListener('click', close);
  lb.querySelector('.lb__p').addEventListener('click', () => step(-1));
  lb.querySelector('.lb__n').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    x0 = null;
  });
})();
