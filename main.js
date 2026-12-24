{
const red = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* neural network canvas (hero) */
const c = document.getElementById('net');
if (c && !red) {
  const x = c.getContext('2d'); let W = 0, H = 0, P = [], mx = -999, my = -999;
  const size = () => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); const n = Math.min(90, Math.round(W * H / 13000)); P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 })); };
  const netObs = new ResizeObserver(size); netObs.observe(c); size();
  c.parentElement.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  const draw = () => {
    x.clearRect(0, 0, W, H);
    for (const p of P) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    for (let i = 0; i < P.length; i++) { const a = P[i];
      for (let j = i + 1; j < P.length; j++) { const b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 120) { x.strokeStyle = 'rgba(139,123,255,' + (0.16 * (1 - d / 120)) + ')'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } }
      const dm = Math.hypot(a.x - mx, a.y - my); if (dm < 170) { x.strokeStyle = 'rgba(34,211,238,' + (0.38 * (1 - dm / 170)) + ')'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(mx, my); x.stroke(); }
      x.fillStyle = i % 4 ? 'rgba(196,184,255,.65)' : 'rgba(34,211,238,.9)'; x.beginPath(); x.arc(a.x, a.y, 1.6, 0, 7); x.fill(); }
    if (!document.hidden) requestAnimationFrame(draw);
  };
  draw(); document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
}

/* 3D tilt on the hero card */
const card = document.querySelector('.os');
if (card && !red) {
  const stage = card.parentElement;
  stage.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `rotateY(${px * 14}deg) rotateX(${-py * 12}deg)`; card.style.setProperty('--gx', (px + .5) * 100 + '%'); card.style.setProperty('--gy', (py + .5) * 100 + '%'); card.classList.add('on'); });
  stage.addEventListener('pointerleave', () => { card.style.transform = ''; card.classList.remove('on'); });
}

/* count-up numbers */
const counters = [...document.querySelectorAll('.cnt')];
const run = el => { const to = +el.dataset.to, pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1400), e = 1 - (1 - k) ** 3; el.textContent = pre + Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
if (!red && counters.length) {
  const cntObs = new IntersectionObserver(es => { for (const en of es) if (en.isIntersecting) { run(en.target); cntObs.unobserve(en.target); } }, { threshold: .6 });
  counters.forEach(el => cntObs.observe(el));
}

/* spotlight that follows the mouse on cards */
document.addEventListener('pointermove', e => { const el = e.target.closest?.('.spot'); if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });

/* typing agent log */
const log = document.getElementById('log');
if (log) {
  const L = [['dim', '$ run eval --set client_emails_28'], ['', '> 28 test emails: English, Hindi, Hinglish'], ['', '> case 07: "kal tak final cut chahiye, budget same"'], ['warn', '  ! flag: deadline risk (due tomorrow)'], ['warn', '  ! flag: scope change, budget unchanged'], ['ok', '  ✓ 4 tasks extracted with owner and due date'], ['', '> case 19: "please add 2 more reels this week"'], ['ok', '  ✓ scope change sent to human review'], ['ok', '> result: 28/28 passed (was 18/28)'], ['ok', '> unseen emails: 9/10 correct'], ['dim', '$ ship --with-guardrails']];
  const esc = t => t.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
  const max = +(log.dataset.lines || 7);
  if (red) { log.innerHTML = L.map(([k, t]) => '<span class="' + k + '">' + esc(t) + '</span>').join('\n'); }
  else { let i = 0, k = 0, done = []; const tick = () => { if (i >= L.length) { setTimeout(() => { i = 0; k = 0; done = []; tick(); }, 3500); return; }
      const [cl, t] = L[i]; k += 2; const cur = '<span class="' + cl + '">' + esc(t.slice(0, k)) + '</span><span class="cur"></span>';
      log.innerHTML = [...done, cur].slice(-max).join('\n');
      if (k >= t.length) { done.push('<span class="' + cl + '">' + esc(t) + '</span>'); i++; k = 0; setTimeout(tick, 380); } else setTimeout(tick, 22); }; tick(); }
}
}

/* custom cursor */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const d = document.createElement('div'), r = document.createElement('div');
  d.className = 'cur-dot'; r.className = 'cur-ring'; document.body.append(d, r);
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, on = false;
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; d.style.transform = `translate(${x}px,${y}px)`; if (!on) { on = true; rx = x; ry = y; document.documentElement.classList.add('has-cur'); } r.classList.toggle('hov', !!e.target.closest('a,button,summary,.os')); });
  document.addEventListener('pointerleave', () => { document.documentElement.classList.remove('has-cur'); on = false; });
  addEventListener('pointerdown', () => r.classList.add('down')); addEventListener('pointerup', () => r.classList.remove('down'));
  const loop = () => { rx += (x - rx) * .18; ry += (y - ry) * .18; r.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); }; loop();
}

// Items with data-added show a "New" tag for 7 days. Newest goes first in its list,
// and an item added today gets a "Latest" bar at the top of the page (today only).
(() => {
  const DAYS = 7, now = Date.now();
  const t = el => Date.parse(el.dataset.added + 'T00:00:00+05:30');
  const fresh = [...document.querySelectorAll('[data-added]')]
    .filter(el => { const a = t(el); return !isNaN(a) && now >= a && now - a <= DAYS * 864e5; })
    .sort((a, b) => t(a) - t(b));
  fresh.forEach(el => {
    el.classList.add('is-new');
    const tag = document.createElement('span');
    tag.className = 'new-tag';
    tag.textContent = el.dataset.newLabel || 'New';
    (el.tagName === 'DETAILS' ? el.querySelector('summary') : el).prepend(tag);
    const first = el.parentElement && [...el.parentElement.children].find(c => c.tagName === el.tagName);
    if (first && first !== el) first.before(el);
  });
  const top = fresh[fresh.length - 1], bar = document.getElementById('latest');
  if (top && top.id && bar && now - t(top) < 864e5) {
    const h = top.querySelector('h3');
    bar.href = '#' + top.id;
    bar.innerHTML = '<b>New</b> ' + (h ? h.textContent : 'Latest work') + ' <span>Open →</span>';
    bar.hidden = false;
  }
  // Opening a link like /#sharechat opens that card and scrolls to it.
  const go = () => {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    el.classList.add('rv', 'in');
    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2400);
  };
  addEventListener('hashchange', go); go();
})();
