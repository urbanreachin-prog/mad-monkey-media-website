(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = '917470637758';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  document.documentElement.classList.add('js');

  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- preloader (first visit per session only) ---------- */
  const start = () => { document.body.classList.add('ready'); setTimeout(reveal, 50); };
  start();

  /* ---------- reveal on scroll ---------- */
  let io;
  function reveal() {
    io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-r], .split').forEach(el => io.observe(el));
    $$('.cnt').forEach(el => co.observe(el));
  }
  // hero split lines get a stagger
  $$('.split').forEach(s => $$('.ln > span', s).forEach((l, i) => l.style.transitionDelay = (i * 0.12) + 's'));

  /* ---------- counters ---------- */
  const run = el => {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '', t0 = performance.now(), dur = 1800;
    (function tick(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (to * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  };
  const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }), { threshold: .6 });

  /* ---------- scroll progress + scrubbed statement ---------- */
  const prog = $('.progress');
  const words = [];
  $$('.stmt').forEach(st => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p.trim()) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s); words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(st);
  });
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement;
      if (prog) prog.style.transform = 'scaleX(' + (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ')';
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (words.length) {
    const wio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -22% 0px' });
    words.forEach(w => wio.observe(w));
  }

  /* ---------- hero glow waves (animated on desktop, one still frame elsewhere) ---------- */
  (function () {
    const cv = $('.waves'); if (!cv) return;
    const cx = cv.getContext('2d'); if (!cx) return;
    const N = 6; let W = 0, H = 0, t = 0, run = false, last = 0;
    const size = () => { const r = cv.getBoundingClientRect(); const k = .6; W = cv.width = Math.max(300, Math.round(r.width * k)); H = cv.height = Math.max(200, Math.round(r.height * k)); };
    const draw = () => {
      cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
      const fx = W * .42;
      for (let i = 0; i < N; i++) {
        const o = i - (N - 1) / 2;
        for (const [lw, al] of [[16, .07], [6, .18], [1.8, .85]]) {
          cx.beginPath();
          for (let x = 0; x <= W; x += 10) {
            const u = x / W, spread = Math.abs(x - fx) / W;
            const c = H * (.52 + .2 * Math.sin(u * 3.2 + t * .5) * (.35 + u) + .06 * Math.sin(u * 7 - t * .8));
            const y = c + o * (5 + spread * H * .5) * Math.sin(u * 2.4 + t * .35 + i * .6 + 1.2);
            x ? cx.lineTo(x, y) : cx.moveTo(x, y);
          }
          const g = cx.createLinearGradient(0, 0, W, 0);
          g.addColorStop(0, 'rgba(255,240,220,0)'); g.addColorStop(.45, 'rgba(255,200,170,' + al + ')'); g.addColorStop(.75, 'rgba(255,240,220,' + al * 1.6 + ')'); g.addColorStop(1, 'rgba(224,65,76,' + al + ')');
          cx.strokeStyle = g; cx.lineWidth = lw * (.6 + i % 3 * .25); cx.stroke();
        }
      }
    };
    const loop = n => { if (!run) return; requestAnimationFrame(loop); if (n - last < 33) return; last = n; t += .033; draw(); };
    size(); draw();
    addEventListener('resize', () => { size(); draw(); });
    if (fine && !reduce && innerWidth >= 900) {
      new IntersectionObserver(es => { run = es[0].isIntersecting && !document.hidden; if (run) requestAnimationFrame(loop); }, { threshold: 0 }).observe(cv);
      document.addEventListener('visibilitychange', () => { if (document.hidden) run = false; });
    }
  })();

  /* ---------- closing CTA grows to full width on scroll ---------- */
  (function () {
    const c = $('.cta'); if (!c || reduce) return;
    let tk = false;
    const upd = () => { tk = false; const r = c.getBoundingClientRect(), vh = innerHeight; c.style.setProperty('--grow', Math.max(0, Math.min(1, (vh - r.top) / (vh * .95))).toFixed(3)); };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  })();

  /* ---------- mobile menu + dropdown ---------- */
  const burger = $('#burger'), links = $('#links');
  if (burger) {
    burger.addEventListener('click', () => burger.setAttribute('aria-expanded', links.classList.toggle('open')));
  }
  const dd = $('.dd');
  if (dd) {
    const b = $('.dd-btn', dd);
    b.addEventListener('click', e => { e.stopPropagation(); b.setAttribute('aria-expanded', dd.classList.toggle('open')); });
    document.addEventListener('click', () => dd.classList.remove('open'));
  }

  /* ---------- page transitions ---------- */
  const cur = $('.curtain');
  $$('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (!h || h.startsWith('#') || /^(https?:|tel:|mailto:)/.test(h) || a.target === '_blank') return;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || !cur) return;
      e.preventDefault(); cur.classList.add('go');
      try { sessionStorage.setItem('mm-nav', '1'); } catch (x) {}
      setTimeout(() => { location.href = h; }, 260);
    });
  });
  addEventListener('pageshow', e => { if (e.persisted && cur) cur.classList.remove('go'); });
  (function () {
    const root = document.documentElement;
    if (!root.classList.contains('arrive')) return;
    if (!location.hash) scrollTo(0, 0);
    let done = false;
    const open = () => { if (done) return; done = true; if (!location.hash) scrollTo(0, 0); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('arrive'))); };
    if (document.readyState === 'complete') open(); else addEventListener('load', open);
    setTimeout(open, 900);
  })();

  /* ---------- real videos upgrade the animated placeholders ---------- */
  $$('.rl[data-video]').forEach(rl => {
    const v = document.createElement('video');
    // iOS / Android need the real attributes (not only the JS properties) for inline muted autoplay
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('loop', '');
    v.preload = rl.hasAttribute('data-auto') ? 'auto' : 'metadata';
    const th = rl.querySelector('img.th'); if (th) v.poster = th.getAttribute('src');
    // phones often never fire loadeddata until play, so metadata is enough to show the video layer
    const mark = () => v.classList.add('ok');
    v.addEventListener('loadedmetadata', mark, { once: true });
    v.addEventListener('loadeddata', mark, { once: true });
    v.addEventListener('error', () => v.remove(), { once: true });
    v.src = rl.dataset.video + (rl.dataset.video.indexOf('#') < 0 ? '#t=0.1' : '');  // #t shows the first frame on phones
    rl.appendChild(v);
    const host = rl.closest('.card') || rl.closest('.ph');
    if (host) {
      if (!fine && !host.matches('.pg .card')) host.addEventListener('click', () => { if (v.paused) { $$('.rl video').forEach(o => { if (o !== v && !o.hasAttribute('autoplay') && !o.closest('[data-auto]')) o.pause(); }); v.play().catch(() => {}); } else v.pause(); });
      if (fine) {
        host.addEventListener('mouseenter', () => { if (v.classList.contains('ok')) v.play().catch(() => {}); });
        host.addEventListener('mouseleave', () => { if (v.classList.contains('ok')) v.pause(); });
      }
    }
    if (rl.hasAttribute('data-auto')) {
      // play only while on screen (saves battery / data on phones)
      const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .25 });
      io2.observe(rl);
    }
  });

  /* ---------- drag rails (work + reviews) ---------- */
  [['rail', 'pv', 'nx'], ['rail2', 'pv2', 'nx2']].forEach(([rid, pid, nid]) => {
    const rail = document.getElementById(rid);
    if (!rail) return;
    let down = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('drag'); });
    addEventListener('pointermove', e => { if (down) rail.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { down = false; rail.classList.remove('drag'); });
    const step = () => Math.min(rail.clientWidth * .7, 640);
    document.getElementById(nid)?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    document.getElementById(pid)?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
  });

  /* ---------- before / after ---------- */
  const cmp = $('#cmp');
  if (cmp) {
    const bf = $('.bf', cmp), h = $('.hdl', cmp); let d = false;
    const set = x => { const r = cmp.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (x - r.left) / r.width)) * 100; bf.style.width = p + '%'; h.style.left = p + '%'; };
    cmp.addEventListener('pointerdown', e => { d = true; cmp.setPointerCapture(e.pointerId); set(e.clientX); });
    cmp.addEventListener('pointermove', e => { if (d) set(e.clientX); });
    cmp.addEventListener('pointerup', () => d = false);
    cmp.addEventListener('pointercancel', () => d = false);
    // gentle intro sweep
    if (!reduce) { let t = 0; const ioC = new IntersectionObserver(es => { if (es[0].isIntersecting) { ioC.disconnect(); const a = performance.now(); (function s(n) { const k = Math.min(1, (n - a) / 1800); const p = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k); bf.style.width = p + '%'; h.style.left = p + '%'; if (k < 1) requestAnimationFrame(s); })(a); } }, { threshold: .6 }); ioC.observe(cmp); }
  }

  /* ---------- portfolio filters + lightbox ---------- */
  const fbs = $$('.fb2');
  fbs.forEach(b => b.addEventListener('click', () => {
    fbs.forEach(x => x.classList.remove('on')); b.classList.add('on');
    const f = b.dataset.f;
    $$('.pg .card').forEach(c => { const h = f !== 'all' && c.dataset.cat !== f; c.classList.toggle('hide', h); if (!h) { c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; } });
  }));
  const lbx = $('#lbx');
  if (lbx) {
    const v = $('video', lbx);
    const close = () => { lbx.classList.remove('open'); v.pause(); v.removeAttribute('src'); v.load(); };
    const openLb = src => { v.muted = false; v.setAttribute('playsinline', ''); v.src = src; lbx.classList.add('open'); v.play().catch(() => {}); };
    $$('.pg .card').forEach(c => c.addEventListener('click', () => openLb(c.dataset.video)));
    $$('[data-showreel]').forEach(b => b.addEventListener('click', () => openLb(b.dataset.showreel)));
    $('button', lbx).addEventListener('click', close);
    lbx.addEventListener('click', e => { if (e.target === lbx) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- forms -> WhatsApp ---------- */
  const qs = new URLSearchParams(location.search);
  $$('form[data-wa]').forEach(f => {
    const pre = qs.get('service');
    const sel = $('[data-prefill]', f);
    if (pre && sel) { const o = [...sel.options].find(o => o.value === pre || o.textContent === pre); if (o) sel.value = o.value; }
    f.addEventListener('submit', e => {
      e.preventDefault();
      const lines = [f.dataset.wa];
      new FormData(f).forEach((v, k) => { if (String(v).trim()) lines.push(k + ': ' + v); });
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  });
})();
