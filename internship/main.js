// Asal Ochyan / internship: behaviour only. All content is in index.html, so the page reads fine without this file.
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast, for links that are not ready yet (none right now) ---------- */
  const toast = $('#toast');
  let toastT;
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.toggle('show', false), 2600);
  };
  $$('[data-todo="email"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    say('My public email goes here before launch. Download the CV for now.');
  }));

  /* ---------- nav: border once scrolled, highlight the current section ---------- */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const links = [...$$('.nav nav a')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['work', 'path', 'skills', 'contact'].forEach((id) => spy.observe(document.getElementById(id)));

  /* ---------- hero: the name, drawn with 1,500 dots ---------- */
  // One dot per prompt in the thesis. Dots start in many colours and sizes (human variety);
  // "Align the model" turns them all the same colour and size, and the wobble stops.
  const stage = $('#stage'), cv = $('#dots'), h1 = $('#name');
  const ctx = cv.getContext('2d');
  const N = 1500;
  const PALETTE = ['#6b3bff', '#ff4f98', '#12b386', '#3d95f5', '#f5b324', '#b48cff', '#ff8a5b'];
  const ALIGNED = '#6b3bff';
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const ALIGNED_RGB = hex(ALIGNED);
  let dots = [], W = 0, H = 0, dpr = 1, aligned = false, mix = 0, running = false, visible = true;
  const mouse = { x: -1e4, y: -1e4 };

  const sample = () => {
    const r = stage.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);

    // Draw the h1's words into an offscreen canvas at the exact spot CSS puts them.
    const off = document.createElement('canvas');
    off.width = Math.ceil(W); off.height = Math.ceil(H);
    const o = off.getContext('2d');
    const cs = getComputedStyle(h1);
    o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
    o.textBaseline = 'alphabetic';
    o.fillStyle = '#000';
    // Put the cap height in the middle of each word's line box, the way CSS does.
    const cap = o.measureText('H').actualBoundingBoxAscent;
    h1.querySelectorAll('.w').forEach((w) => {
      const wr = w.getBoundingClientRect();
      o.fillText(w.textContent, wr.left - r.left, wr.top - r.top + wr.height / 2 + cap / 2);
    });

    // Collect candidate points inside the letters, then pick exactly 1,500 of them.
    const img = o.getImageData(0, 0, off.width, off.height).data;
    let filled = 0;
    for (let i = 3; i < img.length; i += 16) if (img[i] > 128) filled++;
    const area = filled * 4;
    const step = Math.max(1.5, Math.sqrt(area / N) * 0.94);
    const cand = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = Math.round(y / step) % 2 ? step / 2 : 0; x < off.width; x += step) {
        if (img[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] > 128) cand.push([x, y]);
      }
    }
    for (let i = cand.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [cand[i], cand[j]] = [cand[j], cand[i]]; }
    const pts = cand.slice(0, N);
    const base = step * 0.42;

    const old = dots;
    dots = pts.map(([x, y], i) => {
      const prev = old[i];
      const col = PALETTE[(Math.random() * PALETTE.length) | 0];
      return {
        tx: x, ty: y,
        x: prev ? prev.x : (reduce ? x : Math.random() * W),
        y: prev ? prev.y : (reduce ? y : H + Math.random() * H * 0.6),
        vx: 0, vy: 0,
        rgb: prev ? prev.rgb : hex(col),
        r: prev ? prev.r : base * (0.6 + Math.random() * 0.75),
        base,
        ph: Math.random() * Math.PI * 2,
        sp: 0.6 + Math.random() * 1.2,
      };
    });
  };

  const draw = (t) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      const r = d.rgb, a = ALIGNED_RGB;
      const R = r[0] + (a[0] - r[0]) * mix, G = r[1] + (a[1] - r[1]) * mix, B = r[2] + (a[2] - r[2]) * mix;
      const rad = d.r + (d.base * 0.9 - d.r) * mix;
      ctx.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const tick = (t) => {
    if (!running) return;
    const target = aligned ? 1 : 0;
    mix += (target - mix) * 0.06;
    const wob = (1 - mix) * (dots[0] ? dots[0].base * 0.45 : 1);
    const R = Math.max(60, W * 0.06), R2 = R * R;
    for (const d of dots) {
      const gx = d.tx + Math.sin(t * 0.001 * d.sp + d.ph) * wob;
      const gy = d.ty + Math.cos(t * 0.0012 * d.sp + d.ph) * wob;
      d.vx += (gx - d.x) * 0.045;
      d.vy += (gy - d.y) * 0.045;
      const dx = d.x - mouse.x, dy = d.y - mouse.y, dist2 = dx * dx + dy * dy;
      if (dist2 < R2) {
        const f = (1 - dist2 / R2) * 7;
        const dist = Math.sqrt(dist2) || 1;
        d.vx += (dx / dist) * f;
        d.vy += (dy / dist) * f;
      }
      d.vx *= 0.82; d.vy *= 0.82;
      d.x += d.vx; d.y += d.vy;
    }
    draw(t);
    requestAnimationFrame(tick);
  };
  const start = () => { if (!running && visible && !reduce) { running = true; requestAnimationFrame(tick); } };
  const stop = () => { running = false; };

  const toy = $('#toy'), alignBtn = $('#align'), note = $('#toy-note');
  const initHero = () => {
    sample();
    stage.classList.add('drawn');
    toy.hidden = false;
    if (reduce) draw(0); else start();
  };
  (document.fonts && document.fonts.load ? document.fonts.load('800 100px "Bricolage Grotesque"').then(() => document.fonts.ready) : Promise.resolve())
    .then(initHero, initHero);

  let rsT;
  addEventListener('resize', () => {
    clearTimeout(rsT);
    rsT = setTimeout(() => { if (!dots.length) return; sample(); if (reduce) draw(0); }, 150);
  });

  const setMouse = (e) => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  };
  cv.addEventListener('pointermove', setMouse);
  cv.addEventListener('pointerdown', setMouse);
  cv.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }).observe(stage);

  alignBtn.addEventListener('click', () => {
    aligned = !aligned;
    alignBtn.setAttribute('aria-pressed', String(aligned));
    alignBtn.textContent = aligned ? 'Bring the variety back' : 'Align the model';
    note.textContent = aligned
      ? 'Same colour, same size, no wobble. That loss of variety is what my thesis measured.'
      : 'Back to 1,500 different answers.';
    if (reduce) { mix = aligned ? 1 : 0; draw(0); }
  });

  /* ---------- thesis panel: human answers spread out, AI answers cluster ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const fill = (svg, spread, colours) => {
    for (let i = 0; i < 26; i++) {
      const c = document.createElementNS(NS, 'circle');
      const ang = Math.random() * Math.PI * 2, rad = Math.sqrt(Math.random()) * spread;
      c.setAttribute('cx', (100 + Math.cos(ang) * rad * 1.35).toFixed(1));
      c.setAttribute('cy', (70 + Math.sin(ang) * rad).toFixed(1));
      c.setAttribute('r', (4 + Math.random() * 3).toFixed(1));
      c.setAttribute('fill', colours[i % colours.length]);
      c.setAttribute('fill-opacity', '.85');
      svg.appendChild(c);
    }
  };
  fill($('#sv-h'), 58, PALETTE);
  fill($('#sv-a'), 16, [ALIGNED, '#8a63ff', '#5a2ee6']);

  /* ---------- citation lookup as a departure board ---------- */
  const CONC = window.AI_ACT_CONCORDANCE;
  if (CONC) {
    const lk = $('#lk'), lkN = $('#lk-n'), lkOut = $('#lk-out');
    $('#lk-static').hidden = true;
    lk.hidden = false;
    const WIDTH = 7;
    const rows = [...$$('#board .cells')].map((el) => {
      const cells = [];
      for (let i = 0; i < WIDTH; i++) { const s = document.createElement('span'); s.className = 'cell'; el.appendChild(s); cells.push(s); }
      return cells;
    });
    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const pad = (s) => s.padEnd(WIDTH, ' ').slice(0, WIDTH);
    let flipJobs = [];
    const setRow = (cells, text, cls) => {
      const str = pad(text);
      cells.forEach((cell, i) => {
        const ch = str[i];
        cell.className = 'cell' + (ch.trim() && cls ? ' ' + cls : '');
        if (reduce) { cell.textContent = ch; return; }
        let n = 4 + i * 2 + ((Math.random() * 3) | 0);
        const job = setInterval(() => {
          if (--n <= 0) { clearInterval(job); cell.textContent = ch; return; }
          cell.textContent = ch.trim() ? CHARS[(Math.random() * CHARS.length) | 0] : (n % 2 ? CHARS[(Math.random() * CHARS.length) | 0] : ' ');
          cell.classList.remove('flipping'); void cell.offsetWidth; cell.classList.add('flipping');
        }, 55);
        flipJobs.push(job);
      });
    };
    const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let last = null;
    const show = () => {
      const n = parseInt(lkN.value, 10);
      const r = CONC[n];
      if (!r) {
        lkOut.innerHTML = 'The 2021 proposal had Articles 1 to 85. Pick one of those.';
        return;
      }
      if (n === last) return;
      last = n;
      flipJobs.forEach(clearInterval); flipJobs = [];
      const [pt, fin, ft, rel, note] = r;
      setRow(rows[0], `ART ${n}`, 'on');
      setRow(rows[1], fin == null ? 'DELETED' : `ART ${fin}`, fin == null ? 'on' : 'ok');
      const noteHtml = note ? `<span class="note">${esc(note)}</span>` : '';
      lkOut.innerHTML = fin == null
        ? `Article ${n}, “${esc(pt)}”, has no article in the final law.<span class="rel">${esc(rel)}</span>${noteHtml}`
        : `Article ${n} of the proposal is Article ${fin} of the final law: ${esc(ft)}.<span class="rel">${esc(rel)}</span>${noteHtml}`;
    };
    lkN.addEventListener('input', show);
    lk.addEventListener('submit', (e) => { e.preventDefault(); show(); });
    $$('.quick button[data-art]').forEach((b) => b.addEventListener('click', () => { lkN.value = b.dataset.art; show(); }));
    $('#lk-rand').addEventListener('click', () => {
      const keys = Object.keys(CONC).filter((k) => CONC[k][3] !== 'same number' && +k !== last);
      lkN.value = keys[(Math.random() * keys.length) | 0];
      show();
    });
    show();
  }

  /* ---------- NER panel: tag the entities one by one when the panel scrolls in ---------- */
  const marks = [...$$('#ner mark')], nerBtn = $('#ner-run');
  if (!reduce) {
    let timers = [];
    const runTagger = () => {
      timers.forEach(clearTimeout);
      marks.forEach((m) => m.classList.add('off'));
      timers = marks.map((m, i) => setTimeout(() => m.classList.remove('off'), 450 + i * 380));
    };
    marks.forEach((m) => m.classList.add('off'));
    nerBtn.hidden = false;
    nerBtn.addEventListener('click', runTagger);
    const nerIO = new IntersectionObserver(([en]) => { if (en.isIntersecting) { runTagger(); nerIO.disconnect(); } }, { threshold: 0.6 });
    nerIO.observe($('#ner'));
  }

  /* ---------- glitter trail: sparkles follow the cursor (or finger) over the top of the page ---------- */
  if (!reduce) {
    const SPARK = ['✦', '✧', '♡', '⋆'];
    const SC = ['#ff4f98', '#6b3bff', '#f5b324', '#12b386', '#b48cff'];
    let lastSpark = 0;
    $('.hero').addEventListener('pointermove', (e) => {
      if (e.timeStamp - lastSpark < 45) return;
      lastSpark = e.timeStamp;
      const s = document.createElement('span');
      s.className = 'spark';
      s.textContent = SPARK[(Math.random() * SPARK.length) | 0];
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      s.style.color = SC[(Math.random() * SC.length) | 0];
      s.style.fontSize = 10 + Math.random() * 12 + 'px';
      s.style.setProperty('--dx', (Math.random() * 40 - 20).toFixed(0) + 'px');
      s.style.setProperty('--dy', (10 + Math.random() * 30).toFixed(0) + 'px');
      document.body.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    });
  }

  /* ---------- a note for developers who open the console ---------- */
  console.log('%cHi! This page is hand-written HTML, CSS and JavaScript: no framework, no tracker.\nThe name is 1,500 dots, one per prompt in my thesis. Try “Align the model”.', 'font: 13px system-ui; color: #6b3bff');
})();
