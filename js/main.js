// asal.os — behaviour only. All content is in index.html, so the page reads fine without this file.
(() => {
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ---------- Lisbon clock ---------- */
  const clock = $('#clock');
  const tick = () => {
    clock.textContent = 'Lisbon ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 15000);

  /* ---------- terminal: retype the static text ---------- */
  const tty = $('#tty');
  if (!reduce) {
    const lines = [...tty.children].map((s) => [s.className, s.textContent]);
    const esc = (c) => (c === '<' ? '&lt;' : c === '&' ? '&amp;' : c);
    let li = 0, ci = 0, out = '';
    tty.setAttribute('aria-busy', 'true');
    const type = () => {
      if (li >= lines.length) {
        tty.innerHTML = out + '<span class="caret" aria-hidden="true"></span>';
        tty.removeAttribute('aria-busy');
        return;
      }
      const [cls, txt] = lines[li];
      if (ci === 0) out += `<span class="${cls}">`;
      out += esc(txt[ci++]);
      tty.innerHTML = out + '</span><span class="caret" aria-hidden="true"></span>';
      if (ci >= txt.length) {
        out += '</span>\n';
        li++; ci = 0;
        setTimeout(type, cls === 'p' ? 220 : 480);
      } else {
        setTimeout(type, cls === 'p' ? 55 : 14);
      }
    };
    tty.innerHTML = '';
    setTimeout(type, 700);
  }

  /* ---------- draggable windows (desktop only) ---------- */
  if (fine && innerWidth > 760) {
    document.querySelectorAll('[data-drag]').forEach((el) => {
      el.classList.add('draggable');
      const handle = el.querySelector('.bar');
      let sx, sy, ox, oy, dragging = false;
      handle.addEventListener('pointerdown', (e) => {
        dragging = true;
        handle.setPointerCapture(e.pointerId);
        const r = el.getBoundingClientRect(), pr = el.offsetParent.getBoundingClientRect();
        ox = r.left - pr.left; oy = r.top - pr.top; sx = e.clientX; sy = e.clientY;
        Object.assign(el.style, { left: ox + 'px', top: oy + 'px', right: 'auto', bottom: 'auto', zIndex: 20 });
      });
      handle.addEventListener('pointermove', (e) => {
        if (dragging) { el.style.left = ox + e.clientX - sx + 'px'; el.style.top = oy + e.clientY - sy + 'px'; }
      });
      handle.addEventListener('pointerup', () => { dragging = false; });
    });
  }

  /* ---------- sparkle trail ---------- */
  if (fine && !reduce) {
    let last = 0;
    const glyphs = ['✦', '✧', '✦', '⋆', '♡'], colours = ['#ff3ea5', '#b48cff', '#5fb8ff', '#ffd23f', '#ffffff', '#ff7cc4'];
    const pick = (a) => a[(Math.random() * a.length) | 0];
    addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - last < 35) return;
      last = now;
      for (let k = 0; k < 2; k++) {
        const s = document.createElement('span');
        s.className = 'spk';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = pick(glyphs);
        const c = pick(colours);
        Object.assign(s.style, {
          left: e.clientX + (Math.random() * 16 - 8) + 'px', top: e.clientY + (Math.random() * 16 - 8) + 'px',
          color: c, fontSize: 12 + Math.random() * 10 + 'px', textShadow: `0 0 6px ${c}, 0 0 12px ${c}`,
        });
        s.style.setProperty('--dx', Math.random() * 60 - 30 + 'px');
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 1300);
      }
    });
  }

  /* ---------- monoculture: varied dots converge to one colour ---------- */
  const mc = $('#mono'), mg = mc.getContext('2d'), meter = $('#div');
  const dots = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(), h0: Math.random() * 360,
    vx: (Math.random() - 0.5) * 0.002, vy: (Math.random() - 0.5) * 0.002,
  }));
  const fit = () => { mc.width = mc.offsetWidth * 2; mc.height = mc.offsetHeight * 2; };
  fit();
  addEventListener('resize', fit);
  const TARGET_HUE = 328;
  const draw = (k) => {
    mg.clearRect(0, 0, mc.width, mc.height);
    for (const d of dots) {
      const dh = ((TARGET_HUE - d.h0 + 540) % 360) - 180;
      const x = d.x + (0.5 - d.x) * k * 0.5, y = d.y + (0.5 - d.y) * k * 0.5;
      mg.fillStyle = `hsl(${d.h0 + dh * k},${90 - k * 10}%,${68 - k * 6}%)`;
      mg.beginPath(); mg.arc(x * mc.width, y * mc.height, 5, 0, 7); mg.fill();
    }
    meter.textContent = 'diversity ' + Math.round(100 - k * 88) + '%';
  };
  if (reduce) {
    draw(0.5);
  } else {
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(mc);
    const t0 = performance.now();
    const loop = (now) => {
      if (visible) {
        for (const d of dots) {
          d.x += d.vx; d.y += d.vy;
          if (d.x < 0 || d.x > 1) d.vx *= -1;
          if (d.y < 0 || d.y > 1) d.vy *= -1;
        }
        const cyc = ((now - t0) / 1000) % 10;
        draw(Math.min(1, Math.max(0, (cyc - 2) / 5)));
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- paper toggle ---------- */
  const answers = [
    'Was a human present? Was one assigned? Tick, tick. Nobody records what they saw or whether they ever disagreed.',
    'Regulate what the system is allowed to suggest, and record the overseer’s own view, so presence can be tested against judgement.',
  ];
  const btns = document.querySelectorAll('.toggle button');
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('#oq').textContent = answers[b.dataset.q];
  }));

  /* ---------- grade bars fill on view ---------- */
  new IntersectionObserver((es, obs) => {
    if (es.some((e) => e.isIntersecting)) { $('#bento').classList.add('seen'); obs.disconnect(); }
  }, { threshold: 0.08 }).observe($('#bento'));
})();
