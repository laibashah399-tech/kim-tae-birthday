/* =============================================================================
   memory-book.js — the interactive 3D Memory Book (Surprise section)
   • Real CSS-3D book: a hard cover that rotates around the spine, page leaves with
     thickness, shading and a bending page-turn, two facing pages on desktop and a
     one-page-at-a-time mode on phones.
   • Left page = picture or video, right page = title + message. Any number of
     memories, taken from config.js → memoryBook.memories.
   • Images open in the lightbox; videos (local MP4, YouTube, Vimeo) play inside the
     page — only one video ever plays, and it stops when a page turns.
   • Everything reads from BDay.I18n.cfg() so English and Korean both work.
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const U = B.util, el = U.el, qs = U.qs, qsa = U.qsa, fmt = U.fmt, clamp = U.clamp;
  const t = function (k, p) { return B.I18n ? B.I18n.t(k, p) : k; };
  const Book = (B.Book = {});
  const FLAKE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2M4 10.2l3 .8-.5 3M20 13.8l-3-.8.5-3M4 13.8l3-.8-.5-3M20 10.2l-3 .8.5 3"/></g></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor"/></svg>';
  const ZOOM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  let wrap, scene, pointerEl, tiltEl, holder, hint, ctrl, ui = {};
  let mode = 'spread', pw = 360, ph = 490, leaves = [], p = 0, N = 0, L = 0, busy = false, active = null, resizeT = 0, built = false;
  let edgeR, edgeL, backCover, crease, shadow;
  const STEP = 0.7;                                   // px of depth between leaves (page thickness)

  const mcfg = function () { return ((B.I18n ? B.I18n.cfg() : window.BIRTHDAY_CONFIG) || {}).memoryBook || {}; };
  const pad2 = function (n) { return n < 10 ? '0' + n : String(n); };
  const flake = function (cls) { const s = el('span', cls || 'pg__flake'); s.innerHTML = FLAKE; s.setAttribute('aria-hidden', 'true'); return s; };

  /* ---------------------------------------------------------------- pages */
  function pageCover(c) {
    const b = el('button', 'pg pg--cover'); b.type = 'button'; b.setAttribute('aria-label', t('book.open'));
    b.appendChild(el('span', 'cover__spine'));
    b.appendChild(flake('cover__flake cover__flake--tl')); b.appendChild(flake('cover__flake cover__flake--br'));
    const fr = el('span', 'cover__frame'); fr.appendChild(B.Media.image({ src: c.image, alt: fmt(c.title || '') }, 0, true)); b.appendChild(fr);
    b.appendChild(el('span', 'cover__title', fmt(c.title || ''))); if (c.subtitle) b.appendChild(el('span', 'cover__sub', fmt(c.subtitle)));
    b.appendChild(el('span', 'cover__hint', t('book.openHint')));
    b.addEventListener('click', function () { Book.open(); });
    return b;
  }
  function header(i, m) {
    const h = el('div', 'pg__top'); h.appendChild(el('span', 'pg__no', t('book.memory', { n: pad2(i + 1) }))); if (m.date) h.appendChild(el('span', 'pg__date', fmt(m.date))); return h;
  }
  function pageMedia(m, i, list) {
    const pg = el('div', 'pg pg--media'); pg.appendChild(header(i, m));
    const fr = el('figure', 'pg__frame'); const box = el('div', 'pg__media'); fr.appendChild(box);
    ['tl', 'tr', 'bl', 'br'].forEach(function (c) { fr.appendChild(flake('pg__corner pg__corner--' + c)); });
    if (m.type === 'video') box.appendChild(videoThumb(m, box));
    else {
      box.appendChild(B.Media.image({ src: m.media, alt: fmt(m.alt || m.title || ''), title: m.title }, i, false));
      const z = el('button', 'pg__enlarge'); z.type = 'button'; z.innerHTML = ZOOM; z.setAttribute('aria-label', t('book.enlarge'));
      z.addEventListener('click', function () { const idx = list.findIndex(function (x) { return x.i === i; }); if (B.Gallery) B.Gallery.openList(list.map(function (x) { return x.item; }), Math.max(0, idx), z); });
      fr.appendChild(z);
    }
    pg.appendChild(fr); pg.appendChild(el('div', 'pg__foot', '— ' + (2 * i + 1) + ' —'));
    return pg;
  }
  function pageText(m, i) {
    const pg = el('div', 'pg pg--text'); pg.appendChild(flake('pg__flake pg__flake--top'));
    pg.appendChild(el('h3', 'pg__title', fmt(m.title || ''))); if (m.date) pg.appendChild(el('p', 'pg__date', fmt(m.date)));
    pg.appendChild(el('div', 'pg__rule'));
    const msg = el('div', 'pg__msg'); String(m.message || '').split(/\n+/).forEach(function (s) { if (s.trim()) msg.appendChild(el('p', '', fmt(s))); }); pg.appendChild(msg);
    pg.appendChild(flake('pg__flake pg__flake--bottom')); pg.appendChild(el('div', 'pg__foot', '— ' + (2 * i + 2) + ' —'));
    return pg;
  }
  function pageEnd(c, n) {
    const pg = el('div', 'pg pg--end'); pg.appendChild(flake('pg__flake pg__flake--big'));
    pg.appendChild(el('h3', 'pg__title', fmt((c && c.title) || t('book.theEnd')))); pg.appendChild(el('div', 'pg__rule'));
    if (c && c.message) { const msg = el('div', 'pg__msg'); msg.appendChild(el('p', '', fmt(c.message))); pg.appendChild(msg); }
    pg.appendChild(el('div', 'pg__foot', '— ' + n + ' —')); return pg;
  }
  const pageBlank = function () { return el('div', 'pg pg--blank'); };

  /* ---------------------------------------------------------------- video */
  function videoThumb(m, box) {
    const w = el('div', 'pg__video'), embed = B.Videos ? B.Videos.embedUrl(m.media) : null;
    const poster = m.poster || (embed && B.Videos ? B.Videos.thumbFor(m.media) : '');
    if (poster) { const img = new Image(); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.src = poster; img.addEventListener('error', function () { img.remove(); }); w.appendChild(img); }
    else if (!embed) { const v = document.createElement('video'); v.muted = true; v.preload = 'metadata'; v.playsInline = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.src = m.media + '#t=0.8'; w.appendChild(v); }
    const b = el('button', 'pg__play'); b.type = 'button'; b.innerHTML = PLAY; b.setAttribute('aria-label', t('book.playVideo') + ': ' + fmt(m.title || ''));
    b.addEventListener('click', function () { startVideo(w, m, embed); });
    w.appendChild(b); return w;
  }
  function startVideo(w, m, embed) {
    stopVideo();
    let node;
    if (embed) { node = document.createElement('iframe'); node.src = embed; node.title = fmt(m.title || 'Video'); node.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; node.allowFullscreen = true; }
    else {
      node = document.createElement('video'); node.controls = true; node.playsInline = true; node.autoplay = true; node.src = m.media; node.setAttribute('aria-label', fmt(m.title || 'Video'));
      node.addEventListener('error', function () { stopVideo(); });
    }
    node.className = 'pg__player'; w.classList.add('is-playing'); w.appendChild(node); active = { w: w, node: node };
    if (B.Music) B.Music.pauseForMedia();
  }
  function stopVideo() {
    if (!active) return;
    const a = active; active = null;
    try { if (a.node.pause) a.node.pause(); } catch (e) { /* ignore */ }
    a.node.removeAttribute('src'); if (a.node.load) { try { a.node.load(); } catch (e) { /* ignore */ } }
    a.node.remove(); a.w.classList.remove('is-playing');
    if (B.Music) B.Music.resumeAfterMedia();
  }

  /* ---------------------------------------------------------------- geometry */
  function measure() {
    const W = (wrap && wrap.clientWidth) || window.innerWidth - 40;
    mode = W >= 720 ? 'spread' : 'single';
    let w = mode === 'spread' ? Math.min(400, (W - 24) / 2) : Math.min(380, W - 24);
    const ratio = mode === 'spread' ? 1.36 : 1.42, maxH = window.innerHeight * (mode === 'spread' ? 0.8 : 0.72);
    let h = w * ratio; if (h > maxH) { h = maxH; w = h / ratio; }
    pw = Math.max(210, Math.round(w)); ph = Math.round(pw * ratio);
    scene.style.setProperty('--pw', pw + 'px'); scene.style.setProperty('--ph', ph + 'px'); scene.dataset.mode = mode;
  }
  const toSpread = function (pp, md) { return md === 'spread' ? pp : (pp === 0 ? 0 : (pp >= 2 * N + 1 ? N + 1 : Math.ceil(pp / 2))); };
  const fromSpread = function (s, md) { return md === 'spread' ? s : (s === 0 ? 0 : (s >= N + 1 ? 2 * N + 1 : 2 * s - 1)); };
  const maxP = function () { return mode === 'spread' ? N + 1 : 2 * N + 1; };

  /* ---------------------------------------------------------------- build */
  function build() {
    stopVideo();
    const c = mcfg(), mems = c.memories || [], oldSpread = built ? toSpread(p, mode) : 0;
    N = mems.length; measure();
    holder.textContent = ''; leaves = [];
    backCover = edgeR = edgeL = crease = null;
    const imgList = []; mems.forEach(function (m, i) { if (m.type !== 'video') imgList.push({ i: i, item: { src: m.media, alt: fmt(m.alt || m.title || ''), caption: fmt(m.title || '') } }); });
    let fronts = [], backs = [];
    if (mode === 'spread') {
      fronts.push(pageCover(c.cover || {})); backs.push(N ? pageMedia(mems[0], 0, imgList) : pageEnd(c.closing, 1));
      for (let k = 0; k < N; k++) { fronts.push(pageText(mems[k], k)); backs.push(k + 1 < N ? pageMedia(mems[k + 1], k + 1, imgList) : pageEnd(c.closing, 2 * N + 1)); }
      backCover = el('div', 'book__backcover'); holder.appendChild(backCover);
      edgeR = el('div', 'book__edge book__edge--r'); edgeL = el('div', 'book__edge book__edge--l'); holder.append(edgeR, edgeL);
    } else {
      fronts.push(pageCover(c.cover || {}));
      for (let k = 0; k < N; k++) { fronts.push(pageMedia(mems[k], k, imgList)); fronts.push(pageText(mems[k], k)); }
      fronts.push(pageEnd(c.closing, 2 * N + 1)); backs = fronts.map(pageBlank);
      edgeR = el('div', 'book__edge book__edge--r'); holder.appendChild(edgeR);
    }
    L = fronts.length;
    fronts.forEach(function (fr, i) {
      const lf = el('div', 'leaf' + (i === 0 ? ' leaf--cover' : '')); lf.dataset.i = i;
      const f = el('div', 'face face--front'); f.appendChild(fr); const b = el('div', 'face face--back'); b.appendChild(backs[i]);
      lf.append(f, b); lf._f = f; lf._b = b; lf.angle = 0; leaves.push(lf); holder.appendChild(lf);
    });
    crease = el('div', 'book__crease'); holder.appendChild(crease);
    ui.cornerR.setAttribute('aria-label', t('book.cornerNext')); ui.cornerL.setAttribute('aria-label', t('book.cornerPrev')); holder.append(ui.cornerL, ui.cornerR);
    p = clamp(fromSpread(oldSpread, mode), 0, maxP());
    leaves.forEach(function (lf, i) { setAngle(i, i < p ? -180 : 0); });
    applyGlobal(); ui_update(); built = true;
  }

  /* ---------------------------------------------------------------- angles + global look */
  function setAngle(i, a) {
    const lf = leaves[i]; lf.angle = a;
    const pr = Math.abs(a) / 180, z = (1 - pr) * (L - i) * STEP + pr * i * STEP, sk = -Math.sin(pr * Math.PI) * 3;
    lf.style.transform = 'translateZ(' + z.toFixed(2) + 'px) rotateY(' + a.toFixed(2) + 'deg) skewY(' + sk.toFixed(2) + 'deg)';
    lf._f.style.setProperty('--sh', pr < 0.5 ? (pr * 1.8).toFixed(3) : 0);
    lf._b.style.setProperty('--sh', pr > 0.5 ? ((1 - pr) * 1.8).toFixed(3) : 0);
  }
  function applyGlobal() {
    if (!leaves.length) return;
    const f0 = Math.abs(leaves[0].angle) / 180;                  // 0 = cover closed, 1 = cover fully open
    const shift = mode === 'spread' ? -pw / 2 * (1 - f0) : 0;     // keep the closed book centred
    const closed = 1 - f0, rotY = -24 * closed, rotX = 9 * closed;
    holder.style.transform = 'translateX(' + shift.toFixed(1) + 'px)';
    tiltEl.style.transform = 'rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg)';
    scene.classList.toggle('is-closed', closed > 0.98); scene.style.setProperty('--open', f0.toFixed(3));
    let r = 0, l = 0, cast = 0;
    leaves.forEach(function (lf) { const pr = Math.abs(lf.angle) / 180; r += 1 - pr; l += pr; cast = Math.max(cast, Math.sin(pr * Math.PI)); });
    if (edgeR) edgeR.style.width = Math.max(0, (r - 1) * 1.6).toFixed(1) + 'px';
    if (edgeL) edgeL.style.width = Math.max(0, (l - 1) * 1.6).toFixed(1) + 'px';
    scene.style.setProperty('--cast', cast.toFixed(3));
    if (shadow) shadow.style.transform = 'translateX(' + shift.toFixed(1) + 'px) scaleX(' + (1 + f0 * 0.95).toFixed(3) + ')';
  }
  function flip(i, target, dur, delay, done) {
    const lf = leaves[i], from = lf.angle;
    U.tween({ from: from, to: target, duration: dur, delay: delay || 0, ease: 'inOutCubic', onUpdate: function (v) { setAngle(i, v); applyGlobal(); }, onComplete: function () { if (done) done(); } });
  }

  /* ---------------------------------------------------------------- visibility / controls */
  function visibleFaces() {
    const v = []; // [leafIndex, 'f'|'b']
    if (mode === 'spread') { if (p === 0) v.push([0, 'f']); else { v.push([p - 1, 'b']); if (p < L) v.push([p, 'f']); } }
    else v.push([p, 'f']);
    return v;
  }
  function ui_update() {
    const vis = visibleFaces();
    leaves.forEach(function (lf, i) {
      [['f', lf._f], ['b', lf._b]].forEach(function (x) {
        const show = vis.some(function (v) { return v[0] === i && v[1] === x[0]; });
        x[1].setAttribute('aria-hidden', show ? 'false' : 'true'); if (show) x[1].removeAttribute('inert'); else x[1].setAttribute('inert', '');
      });
    });
    scene.dataset.state = p === 0 ? 'closed' : 'open';
    hint.hidden = p !== 0; ctrl.hidden = p === 0;
    if (p > 0) {
      ui.prev.disabled = busy; ui.next.disabled = busy || p >= maxP();
      const n = mode === 'spread' ? (p === N + 1 ? String(2 * N + 1) : (2 * p - 1) + '–' + (2 * p)) : String(p);
      ui.ind.textContent = t('book.page', { n: n, total: 2 * N + 1 });
      const s = toSpread(p, mode);
      qsa('.book-dots i', ctrl).forEach(function (d, i) { d.classList.toggle('is-on', i + 1 === Math.min(s, N)); });
    }
    ui.cornerR.hidden = !(p > 0 && p < maxP()); ui.cornerL.hidden = !(p > 0 && mode === 'spread');
  }

  /* ---------------------------------------------------------------- public actions */
  Book.open = function () {
    if (busy || p !== 0 || !leaves.length) return;
    busy = true; p = 1; stopVideo(); ui_update();
    if (B.Sound) B.Sound.play('open'); if (B.bookEnv) B.bookEnv.pulse();
    const r = scene.getBoundingClientRect();
    if (B.Snow && B.Snow.burstAt) B.Snow.burstAt(r.left + r.width / 2, r.top + r.height * 0.45, 0.55);
    if (B.FX) B.FX.sparkle(r.left + r.width / 2, r.top + r.height * 0.45, 40, 1.1, '#DFF4FF');
    try { scene.scrollIntoView({ behavior: B.env.reduced ? 'auto' : 'smooth', block: 'center' }); } catch (e) { /* ignore */ }
    flip(0, -180, 1400, 0, function () { busy = false; ui_update(); focusBook(); });
  };
  Book.next = function () {
    if (busy || p === 0 || p >= maxP()) return;
    busy = true; stopVideo(); const i = p; p++; ui_update();
    if (B.Sound) B.Sound.play('page');
    flip(i, -180, 950, 0, function () { busy = false; ui_update(); });
  };
  Book.prev = function () {
    if (busy || p <= 0) return;
    if (p === 1) { Book.close(); return; }
    busy = true; stopVideo(); p--; const i = p; ui_update();
    if (B.Sound) B.Sound.play('page');
    flip(i, 0, 950, 0, function () { busy = false; ui_update(); });
  };
  /** Closes the book with an animation and returns to the cover (a clean restart). */
  Book.close = function () {
    if (busy || p === 0) return;
    busy = true; stopVideo(); const start = p; p = 0; ui_update();
    if (B.Sound) B.Sound.play('page');
    let pending = start;
    for (let i = start - 1; i >= 0; i--) flip(i, 0, 800, (start - 1 - i) * 170, function () { if (--pending === 0) { busy = false; ui_update(); ui.openBtn.focus({ preventScroll: true }); } });
  };
  /** Instant reset (used by "Replay the Magic"). */
  Book.reset = function () { if (!leaves.length) return; stopVideo(); busy = false; p = 0; leaves.forEach(function (lf, i) { setAngle(i, 0); }); applyGlobal(); ui_update(); };
  /** Language switch: rebuild the pages in the new language, keeping the current spread. */
  Book.relabel = function () { if (!scene) return; busy = false; build(); };
  function focusBook() { try { ui.stage.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }

  /* ---------------------------------------------------------------- init */
  Book.init = function () {
    wrap = qs('#book-wrap'); scene = qs('#book-scene'); pointerEl = qs('#book-pointer'); tiltEl = qs('#book-tilt'); holder = qs('#book-holder'); hint = qs('#book-hint'); ctrl = qs('#book-controls'); shadow = qs('#book-shadow');
    if (!scene) return;
    ui = { stage: qs('#book-stage'), prev: qs('#book-prev'), next: qs('#book-next'), close: qs('#book-close'), ind: qs('#book-indicator'), openBtn: qs('#book-open') };
    ['cornerR', 'cornerL'].forEach(function (k) { const b = el('button', 'book__corner book__corner--' + (k === 'cornerR' ? 'r' : 'l')); b.type = 'button'; b.hidden = true; ui[k] = b; });
    // dots
    const dots = qs('.book-dots', ctrl); const cfgN = (mcfg().memories || []).length; dots.textContent = ''; for (let i = 0; i < cfgN; i++) dots.appendChild(el('i'));
    ui.prev.addEventListener('click', Book.prev); ui.next.addEventListener('click', Book.next); ui.close.addEventListener('click', Book.close);
    ui.cornerR.addEventListener('click', Book.next); ui.cornerL.addEventListener('click', Book.prev); ui.openBtn.addEventListener('click', Book.open);
    ui.stage.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('video,iframe,input')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); if (p === 0) Book.open(); else Book.next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); Book.prev(); }
    });
    // swipe to turn
    let sx = 0, sy = 0, tracking = false;
    scene.addEventListener('pointerdown', function (e) { if (e.target.closest('button,video,iframe,input,a')) return; sx = e.clientX; sy = e.clientY; tracking = true; });
    scene.addEventListener('pointerup', function (e) {
      if (!tracking) return; tracking = false; const dx = e.clientX - sx, dy = e.clientY - sy;
      if (p > 0 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (dx < 0) Book.next(); else Book.prev(); }
    });
    // gentle pointer parallax (desktop)
    if (!B.env.coarse && !B.env.reduced) {
      wrap.addEventListener('pointermove', function (e) { const r = wrap.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; pointerEl.style.transform = 'rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)'; });
      wrap.addEventListener('pointerleave', function () { pointerEl.style.transform = ''; });
    }
    window.addEventListener('resize', function () {
      clearTimeout(resizeT); resizeT = setTimeout(function () {
        const oldPw = pw, oldMode = mode; measure(); if (mode !== oldMode || Math.abs(pw - oldPw) > 6) { busy = false; build(); }
      }, 180);
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (!en[0].isIntersecting) stopVideo(); }, { threshold: 0 }).observe(wrap);
    build();
  };
})();
