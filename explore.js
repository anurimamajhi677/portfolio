// 3D "project universe" + free "Ask my portfolio" agent. No API keys, no cost.
const PROJECTS = [
  { name: 'ClassFeed', tag: 'edtech · live app', color: 0xec4899, href: '#classfeed' },
  { name: 'PrepPilot', tag: 'AI interview coach', color: 0x38bdf8, href: 'https://www.figma.com/proto/DX3csxsp42LK6zbLXCDCg3?node-id=1-2&starting-point-node-id=1-2' },
  { name: 'Client Feedback Agent', tag: 'LLM agent · evals', color: 0x22d3ee, href: 'projects/client-feedback-agent.html' },
  { name: 'CreatorReady', tag: 'creator economy', color: 0xa78bfa, href: 'projects/creatorready.html' },
  { name: 'Groww case study', tag: 'fintech research', color: 0x34d399, href: '#groww' },
  { name: 'ShareChat teardown', tag: 'social · growth', color: 0x22c55e, href: '#sharechat' },
  { name: 'Beespoke teardown', tag: 'AI fashion', color: 0xf472b6, href: '#beespoke' },
  { name: 'FirstClub teardown', tag: 'quick commerce', color: 0xfbbf24, href: '#firstclub' },
  { name: 'FRND teardown', tag: 'paid social · safety', color: 0xd9466f, href: '#frnd' },
];

function go(href) {
  if (href.startsWith('#')) { location.hash = href; } else { window.open(href, '_blank', 'noopener'); }
}

// ---------- Simple list fallback (phones, reduced motion, no WebGL) ----------
function fallback(stage) {
  stage.classList.add('flat');
  const tip = document.getElementById('xtip'); if (tip) tip.textContent = 'Tap a card to open the project';
  stage.innerHTML = PROJECTS.map(p =>
    `<a class="xcard" href="${p.href}" ${p.href.startsWith('#') ? '' : 'target="_blank" rel="noopener noreferrer"'} style="--c:#${p.color.toString(16).padStart(6, '0')}"><b>${p.name}</b><span>${p.tag}</span></a>`).join('');
}

async function universe() {
  const stage = document.getElementById('xstage');
  if (!stage) return;
  const small = matchMedia('(max-width: 760px)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let THREE;
  try {
    if (small || calm) throw new Error('flat');
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    const t = document.createElement('canvas');
    if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw new Error('no webgl');
  } catch { return fallback(stage); }

  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, W() / H(), 0.1, 100);
  camera.position.set(0, 1.2, 9);
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const sun = new THREE.PointLight(0x9be7ff, 40, 30); sun.position.set(0, 0, 0); scene.add(sun);

  // core: "you"
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1),
    new THREE.MeshStandardMaterial({ color: 0x7c5cff, emissive: 0x3b1fa8, wireframe: true }));
  scene.add(core);

  const label = (text, sub, hex) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(8,10,30,0.82)'; g.beginPath(); g.roundRect(4, 4, 504, 152, 28); g.fill();
    g.strokeStyle = '#' + hex.toString(16).padStart(6, '0'); g.lineWidth = 4; g.stroke();
    g.fillStyle = '#fff'; g.font = '600 44px Inter, Arial, sans-serif'; g.fillText(text, 28, 70);
    g.fillStyle = '#9aa3c7'; g.font = '30px Inter, Arial, sans-serif'; g.fillText(sub, 28, 118);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
    s.scale.set(2.4, 0.75, 1); return s;
  };

  const group = new THREE.Group(); scene.add(group);
  const hits = [];
  PROJECTS.forEach((p, i) => {
    const a = (i / PROJECTS.length) * Math.PI * 2, r = 3.6;
    const node = new THREE.Group();
    node.position.set(Math.cos(a) * r, Math.sin(i * 1.7) * 0.9, Math.sin(a) * r);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32),
      new THREE.MeshStandardMaterial({ color: p.color, emissive: p.color, emissiveIntensity: 0.35, roughness: 0.4 }));
    planet.userData = p; hits.push(planet);
    const tag = label(p.name, p.tag, p.color); tag.position.y = 0.75; tag.userData = p; hits.push(tag);
    node.add(planet, tag); group.add(node);
    const pts = [new THREE.Vector3(0, 0, 0), node.position.clone()];
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: p.color, transparent: true, opacity: 0.25 })));
  });

  // stars
  const sg = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 500; i++) sp.push((Math.random() - 0.5) * 40, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 30 - 6);
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x8aa0ff, size: 0.04 })));

  // drag to rotate, click to open
  let drag = false, lastX = 0, lastY = 0, vel = 0.0025, moved = 0, tilt = 0;
  const ray = new THREE.Raycaster(), m = new THREE.Vector2();
  const tip = document.getElementById('xtip');
  const pick = e => {
    const b = renderer.domElement.getBoundingClientRect();
    m.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(m, camera); const h = ray.intersectObjects(hits)[0];
    return h && h.object.userData;
  };
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { drag = true; moved = 0; lastX = e.clientX; lastY = e.clientY; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (drag) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY; moved += Math.abs(dx) + Math.abs(dy);
      group.rotation.y += dx * 0.006; tilt = Math.max(-0.5, Math.min(0.5, tilt + dy * 0.003)); vel = dx * 0.0006;
      lastX = e.clientX; lastY = e.clientY;
    }
    const p = pick(e); el.style.cursor = p ? 'pointer' : (drag ? 'grabbing' : 'grab');
    if (tip) { tip.textContent = p ? `Open ${p.name} →` : 'Drag to spin · click a planet'; }
  });
  el.addEventListener('pointerup', e => { drag = false; if (moved < 6) { const p = pick(e); if (p) go(p.href); } });

  const resize = () => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(stage);
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (!drag) { group.rotation.y += vel; vel += (0.0025 - vel) * 0.02; }
    group.rotation.x += (tilt - group.rotation.x) * 0.08;
    core.rotation.y = t * 0.4; core.rotation.x = t * 0.2;
    renderer.render(scene, camera);
  })();
}

// ---------- Free "Ask my portfolio" agent ----------
const KB = [
  { k: ['edtech', 'education', 'student', 'classfeed', 'learning', 'study', 'school', 'lms'],
    a: 'ClassFeed is a 0→1 study app for school students. From a student interview (doubts took 2–3 days to clear), Anurima wrote the PRD, designed it in Figma and launched a live app in Lovable, with study cards, quizzes, chapter search, a focus timer, a weekly league, and an AI Study Buddy that says "not sure" instead of guessing.',
    s: [['ClassFeed case study', '#classfeed'], ['Live app', 'https://class-cards-and-quiz.lovable.app']] },
  { k: ['ai', 'agent', 'llm', 'eval', 'evals', 'prompt', 'genai', 'model'],
    a: 'She builds and tests AI products: a Client Feedback Agent that turns Hinglish client emails into tasks and flags risks (eval pass rate 64% → 100% on 28 cases), ClassFeed\'s AI Study Buddy, and PrepPilot, an AI interview coach with a 25-case test set.',
    s: [['Client Feedback Agent', 'projects/client-feedback-agent.html'], ['PrepPilot prototype', 'https://www.figma.com/proto/DX3csxsp42LK6zbLXCDCg3?node-id=1-2&starting-point-node-id=1-2']] },
  { k: ['interview', 'preppilot', 'coach', 'survey'],
    a: 'PrepPilot is an AI interview coach for product roles. She surveyed 11 PM candidates (top pain: AI feedback is too generic and too nice), wrote a PRD and 25 test cases, and designed a clickable prototype where every question and score has a reason.',
    s: [['PrepPilot prototype', 'https://www.figma.com/proto/DX3csxsp42LK6zbLXCDCg3?node-id=1-2&starting-point-node-id=1-2']] },
  { k: ['trust', 'safety', 'cognizant', 'policy', 'monetization', 'monetized', 'impact', 'biggest', 'achievement'],
    a: 'At Cognizant (for a global video platform), she found about 20,000 AI-generated videos wrongly monetized, confirmed it with a 20% sample check and rewrote the review policy. It was rolled out worldwide to 1 lakh+ creators, and wrong monetization fell about 80% in 4 months.',
    s: [['Experience', '#experience']] },
  { k: ['research', 'user', 'users', 'interviews', 'discovery', 'case', 'groww', 'fintech'],
    a: 'She starts every project with users. Example: her Groww case study came from interviews with salaried investors, who invest ₹20–30k less than they plan because savings get used up, which led to a salary-day "Set-Aside Pot".',
    s: [['Groww case study', '#groww'], ['Case studies', '#case-studies']] },
  { k: ['teardown', 'teardowns', 'sharechat', 'beespoke', 'firstclub', 'frnd', 'safety', 'grocery', 'commerce', 'competitor'],
    a: 'She has written product teardowns of ShareChat chatrooms (why Tier 2 users won\'t pay, compared with Bigo, TikTok LIVE and Yalla) Beespoke (an AI fashion app) and FirstClub (why shoppers check quality there, then buy on Blinkit), and FRND (helping strangers stay friends, with Dosti Streak, a daily audio streak between two friends that earns him 25 paise toward a recharge, and repeat voice checks for hosts), each with fixes, one feature to build and metrics.',
    s: [['FRND teardown', '#frnd'], ['ShareChat teardown', '#sharechat'], ['Beespoke teardown', '#beespoke'], ['FirstClub teardown', '#firstclub']] },
  { k: ['sql', 'data', 'analytics', 'mixpanel', 'ab', 'a/b', 'experiment', 'metrics', 'python'],
    a: 'Data skills: SQL (CTEs, window functions), Mixpanel, funnels, cohort retention, A/B testing and Python. Examples: an e-commerce retention analysis on 100,000 real orders, and a Mixpanel dashboard for 60 agents that helped cut review errors 40%.',
    s: [['More work', '#work'], ['GitHub', 'https://github.com/anurimamajhi677']] },
  { k: ['growth', 'marketing', 'youtube', 'ctr', 'views', 'client', 'usiru', 'current', 'now', 'job'],
    a: 'She is a Project Manager at Usiru Media (since Sep 2026). She grew a client\'s YouTube views and CTR about 400% in 4 months using weekly data, and won a Canadian client on a CAD 8,000/month retainer.',
    s: [['Experience', '#experience']] },
  { k: ['skills', 'tools', 'figma', 'lovable', 'claude', 'jira', 'notion'],
    a: 'Product: user interviews, usability testing, PRDs, prototyping, prioritisation, metrics. Building: Claude Code, Lovable, Figma. Data: SQL, Mixpanel, Python. Tools: Jira, Notion, Monday.com, GitHub.',
    s: [['Experience and skills', '#experience']] },
  { k: ['hire', 'contact', 'email', 'reach', 'available', 'location', 'relocate', 'role', 'roles', 'open'],
    a: 'She is open to Associate Product Manager (APM) roles in Bengaluru, Hyderabad, Pune or Delhi NCR. The best way to reach her is by email, and she replies within a day.',
    s: [['Email Anurima', 'mailto:anurimamajhi677@gmail.com'], ['LinkedIn', 'https://www.linkedin.com/in/anurimamajhi/']] },
];
const SUGGEST = ['What has she built in edtech?', 'Show her AI work', 'Her biggest impact?', 'How does she do user research?', 'How can I contact her?'];

function answer(q) {
  const words = q.toLowerCase().replace(/[^a-z0-9/ ]/g, ' ').split(/\s+/).filter(Boolean);
  let best = null, score = 0;
  for (const e of KB) {
    const s = e.k.reduce((n, k) => n + (words.some(w => w === k || (w.length > 3 && (w.startsWith(k) || k.startsWith(w)))) ? 1 : 0), 0);
    if (s > score) { score = s; best = e; }
  }
  return score ? best : null;
}

// Google Apps Script web app URL that adds a row to the visitors Sheet. Empty = logging off.
const LOG_URL = 'https://script.google.com/macros/s/AKfycbyUMf8CYydbpuW2zkEE6AFDa-_wtN2wDmmnjKfMOp6sXz05boSjusLaIO7TI4yhw4bD/exec';

function agent() {
  const btn = document.createElement('button');
  btn.className = 'ask-btn'; btn.type = 'button'; btn.innerHTML = '<i></i> Ask my portfolio';
  const box = document.createElement('div');
  box.className = 'ask-box'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Ask my portfolio');
  box.innerHTML = `<div class="ask-h"><b>Ask my portfolio</b><span>Answers only from Anurima's real work, with sources</span><button type="button" class="ask-x" aria-label="Close">×</button></div>
  <div class="ask-log" aria-live="polite"></div>
  <div class="ask-chips">${SUGGEST.map(s => `<button type="button">${s}</button>`).join('')}</div>
  <form class="ask-f"><input type="text" placeholder="e.g. What has she built with AI?" aria-label="Your question" maxlength="200"><button type="submit">Ask</button></form>`;
  document.body.append(btn, box);
  const log = box.querySelector('.ask-log'), input = box.querySelector('input');
  const add = (who, html) => { const d = document.createElement('div'); d.className = 'ask-m ' + who; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ask = q => {
    if (!q.trim()) return;
    add('me', esc(q));
    const typing = add('bot', '<span class="dots"><i></i><i></i><i></i></span>');
    setTimeout(() => {
      const hit = answer(q);
      typing.innerHTML = hit
        ? `${esc(hit.a)}<div class="src">Sources: ${hit.s.map(([t, h]) => `<a href="${h}" ${h.startsWith('#') ? '' : 'target="_blank" rel="noopener noreferrer"'}>${t}</a>`).join(' · ')}</div>`
        : `I don't know that from her portfolio, and I won't guess. Try asking about her edtech, AI, research or experience, or <a href="mailto:anurimamajhi677@gmail.com">email Anurima</a>.`;
      log.scrollTop = log.scrollHeight;
    }, 550);
  };
  const qs = new URLSearchParams(location.search);
  const src = (qs.get('src') || qs.get('utm_source') || (document.referrer ? new URL(document.referrer).hostname : 'direct')).slice(0, 40);
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (_) { return null; } };
  const logVisit = name => {
    if (!LOG_URL) return;
    const q = '?name=' + encodeURIComponent(name.slice(0, 60)) + '&source=' + encodeURIComponent(src) + '&t=' + Date.now();
    try { new Image().src = LOG_URL + q; } catch (_) {}
    try { fetch(LOG_URL + q, { mode: 'no-cors' }); } catch (_) {}
  };
  const greet = () => add('bot', 'Ask me about Anurima\'s projects, skills or experience. I answer only from her real work.');
  const askName = () => {
    const m = add('bot', `Hi! What's your name? <span class="muted">(optional: it's saved so Anurima knows who visited)</span>
      <form class="ask-name"><input type="text" maxlength="60" placeholder="Your name" aria-label="Your name"><button type="submit">Save</button><button type="button" class="skip">Skip</button></form>`);
    const f = m.querySelector('form'), ni = f.querySelector('input');
    const done = name => { f.remove(); store('pf:named', '1'); if (name) { logVisit(name); add('bot', `Nice to meet you, ${esc(name)}!`); } greet(); input.focus(); };
    f.onsubmit = e => { e.preventDefault(); done(ni.value.trim()); };
    f.querySelector('.skip').onclick = () => done('');
    ni.focus();
  };
  const open = () => { box.hidden = false; if (!log.children.length) { store('pf:named') ? (greet(), input.focus()) : askName(); } else input.focus(); };
  btn.onclick = () => box.hidden ? open() : (box.hidden = true);
  if (qs.has('ask') || location.hash === '#ask') setTimeout(open, 600);
  box.querySelector('.ask-x').onclick = () => { box.hidden = true; btn.focus(); };
  box.querySelector('.ask-chips').onclick = e => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); };
  box.querySelector('form').onsubmit = e => { e.preventDefault(); ask(input.value); input.value = ''; };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { box.hidden = true; btn.focus(); } });
}

universe();
agent();
