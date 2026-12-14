/* Concert gallery for live.html: running poster rows, filtered grid with reveal, lightbox. */
(function () {
  const ARTISTS = {
    marracash: { name: 'Marracash', place: 'Unipol Forum, Assago', year: '2025' },
    ernia: { name: 'Ernia', place: 'Arena di Jesolo, data zero', year: '2026' },
    mace: { name: 'Mace', place: 'Unipol Forum, Assago', year: '2026' },
    nayt: { name: 'Nayt', place: 'Unipol Forum, Assago', year: '2026' },
  };
  const ORDER = ['marracash', 'ernia', 'mace', 'nayt'];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = ORDER.flatMap(a => window.LIVE[a].map(p => ({ ...p, a })));

  /* ---------- poster rows ---------- */
  const rows = [...document.querySelectorAll('.row[data-speed]')];
  rows.forEach(row => {
    if (row.dataset.mode === 'names') {
      const shift = +(row.dataset.shift || 0);
      const span = document.createElement('span');
      [...ORDER.slice(shift % 4), ...ORDER.slice(0, shift % 4)].forEach((a, i) => {
        const picks = window.LIVE[a].filter(p => p.s);
        const p = picks[(shift + i) % picks.length] || window.LIVE[a][0];
        const rot = ((i * 7 + shift * 3) % 9) - 4;
        span.insertAdjacentHTML('beforeend',
          `${ARTISTS[a].name}<i class="pic" style="--r:${rot}deg;aspect-ratio:${(p.w / p.h).toFixed(3)}"><img src="${p.t}" alt="" decoding="async"></i>`);
      });
      row.appendChild(span);
    }
    const unit = row.firstElementChild;
    if (!row.matches('h1')) row.setAttribute('aria-hidden', 'true');
    /* repeat the unit until the row is at least twice the screen, so the loop never shows a gap */
    const fill = () => {
      while (row.children.length > 1) row.lastElementChild.remove();
      const w = unit.getBoundingClientRect().width || 1;
      const n = Math.max(2, Math.ceil((innerWidth * 2) / w) + 1);
      for (let i = 1; i < n; i++) row.appendChild(unit.cloneNode(true)).setAttribute('aria-hidden', 'true');
      row._w = w;
    };
    fill();
    row._fill = fill;
    row._x = -row._w * (rows.indexOf(row) * 0.37 % 1);
    row._on = true;
  });
  addEventListener('resize', () => rows.forEach(r => r._fill()));
  document.fonts && document.fonts.ready.then(() => rows.forEach(r => r._fill()));
  rows.forEach(r => r.firstElementChild.querySelectorAll('img').forEach(im => im.addEventListener('load', () => r._fill(), { once: true })));

  /* watch the section, not the row: the row itself is translated off to the left */
  const seen = new IntersectionObserver(es => es.forEach(e =>
    rows.forEach(r => { if (r.parentElement === e.target) r._on = e.isIntersecting; })));
  new Set(rows.map(r => r.parentElement)).forEach(s => seen.observe(s));

  /* scrolling speeds the rows up and turns them the way you scroll */
  let lastY = scrollY, vel = 0, dir = 1;
  addEventListener('scroll', () => {
    const d = scrollY - lastY; lastY = scrollY;
    vel = Math.min(Math.abs(d), 80);
    if (d) dir = d > 0 ? 1 : -1;
  }, { passive: true });

  let t0 = performance.now();
  function tick(t) {
    const dt = Math.min(t - t0, 50); t0 = t;
    vel *= 0.92;
    rows.forEach(r => {
      if (!r._on) return;
      r._x -= +r.dataset.speed * dt * 0.06 * (1 + vel * 0.12) * dir;
      if (r._x <= -r._w) r._x += r._w;
      if (r._x > 0) r._x -= r._w;
      r.style.transform = `translate3d(${r._x}px,0,0)`;
    });
    requestAnimationFrame(tick);
  }
  if (!still) requestAnimationFrame(tick);

  /* ---------- grid ---------- */
  const grid = document.getElementById('grid');
  const now = document.getElementById('now');
  const chips = document.querySelectorAll('[data-f]');
  const pools = ORDER.map(a => all.filter(p => p.a === a));
  const mixed = [];   /* "Tutte" alternates the four nights */
  for (let i = 0; pools.some(p => p[i]); i++) pools.forEach(p => p[i] && mixed.push(p[i]));
  const counts = { all: mixed.length };
  ORDER.forEach(a => (counts[a] = window.LIVE[a].length));
  chips.forEach(c => (c.querySelector('i').textContent = counts[c.dataset.f]));

  const reveal = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    reveal.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });

  const card = (p, i, list) => {
    const b = document.createElement('button');
    b.className = 'ph'; b.type = 'button';
    b.style.setProperty('--ar', (p.w / p.h).toFixed(3));
    b.style.setProperty('--d', `${(i % 4) * 0.07}s`);
    b.setAttribute('aria-label', `Apri foto ${i + 1} di ${list.length}, ${ARTISTS[p.a].name}`);
    const im = document.createElement('img');
    im.src = p.t; im.loading = 'lazy'; im.decoding = 'async';
    im.width = p.w; im.height = p.h; im.alt = `${ARTISTS[p.a].name} live, foto di Abdellah Khanani`;
    b.appendChild(im);
    b.addEventListener('click', () => open(list, i));
    if (still) b.classList.add('in'); else reveal.observe(b);
    return b;
  };

  const show = (f, scroll) => {
    const list = f === 'all' ? mixed : all.filter(p => p.a === f);
    grid.replaceChildren(...list.map((p, i) => card(p, i, list)));
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.f === f));
    const info = ARTISTS[f];
    now.innerHTML = info
      ? `<h2>${info.name}</h2><p>${info.place} · ${info.year} · ${list.length} foto</p>`
      : `<h2>Tutte</h2><p>Quattro concerti · ${list.length} foto</p>`;
    if (scroll) {
      const y = now.getBoundingClientRect().top + scrollY - 60;
      if (scrollY > y) scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
    }
  };
  chips.forEach(c => c.addEventListener('click', () => show(c.dataset.f, true)));
  show('all');

  /* ---------- lightbox ---------- */
  const lb = document.getElementById('lb');
  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('.lb__cap');
  let current = [], idx = 0;
  function render() {
    const p = current[idx];
    lbImg.classList.add('swap');
    const next = new Image();
    next.onload = () => { if (current[idx] === p) { lbImg.src = p.f; lbImg.classList.remove('swap'); } };
    next.src = p.f;
    lbImg.alt = `${ARTISTS[p.a].name} live`;
    lbCap.innerHTML = `<b>${ARTISTS[p.a].name}</b>${idx + 1} / ${current.length}`;
    [current[idx + 1], current[idx - 1]].forEach(n => { if (n) new Image().src = n.f; });
  }
  function open(list, i) {
    current = list; idx = i; render();
    lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; lb.focus();
  }
  function close() {
    lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  const step = d => { idx = (idx + d + current.length) % current.length; render(); };
  lb.querySelector('.lb__x').addEventListener('click', close);
  lb.querySelector('.lb__p').addEventListener('click', () => step(-1));
  lb.querySelector('.lb__n').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('on')) return;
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
