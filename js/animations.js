/* =============================================================================
   animations.js
   BDay.env · BDay.util · BDay.FX (confetti, balloons, sparkles) ·
   BDay.Fireworks · BDay.Anim (GSAP / ScrollTrigger choreography)
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});

  /* ---- environment ------------------------------------------------------ */
  function detectWebGL() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return false;
      const lose = gl.getExtension && gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 768;
  B.env = {
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    coarse: window.matchMedia('(pointer: coarse)').matches,
    mobile: mobile,
    lowPower: mobile || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2,
    webgl: detectWebGL(),
    three: typeof window.THREE !== 'undefined',
    gsap: typeof window.gsap !== 'undefined',
    st: typeof window.ScrollTrigger !== 'undefined'
  };
  B.env.use3D = B.env.webgl && B.env.three;

  /* ---- utilities -------------------------------------------------------- */
  const ease = {
    linear: (t) => t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inCubic: (t) => t * t * t,
    inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    outBack: (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  };
  /** Dependency-free tween (3D scenes use this so they never need GSAP). */
  function tween(o) {
    let cancelled = false, start = null;
    const fn = ease[o.ease] || ease.inOutCubic;
    const from = o.from === undefined ? 0 : o.from, to = o.to === undefined ? 1 : o.to;
    const duration = B.env.reduced ? 1 : Math.max(1, o.duration || 1000), delay = o.delay || 0;
    function step(ts) {
      if (cancelled) return;
      if (start === null) start = ts + delay;
      const raw = (ts - start) / duration;
      if (raw < 0) { requestAnimationFrame(step); return; }
      const t = Math.min(1, raw);
      if (o.onUpdate) o.onUpdate(from + (to - from) * fn(t), t);
      if (t < 1) requestAnimationFrame(step); else if (o.onComplete) o.onComplete();
    }
    requestAnimationFrame(step);
    return { cancel: function () { cancelled = true; } };
  }
  const get = (obj, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), obj);
  const fmt = (str) => String(str == null ? '' : str).replace(/\{name\}/gi, (window.BIRTHDAY_CONFIG || {}).name || '');
  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  B.util = { ease, tween, get, fmt, qs, qsa, rand, clamp, lerp, el };

  const COLORS = ['#69BFE8', '#C9C3F5', '#DFF4FF', '#A9DDF5', '#FFFFFF', '#DCE7F0'];

  /* ---- FX: confetti + sparkles on a fixed 2D canvas ---------------------- */
  const FX = (B.FX = (function () {
    let canvas, ctx, w = 0, h = 0, raf = null;
    const parts = [], emitters = [], PI2 = Math.PI * 2;
    function init(c) { canvas = c; ctx = c.getContext('2d'); resize(); window.addEventListener('resize', resize); }
    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const scale = (n) => Math.round(n * (B.env.reduced ? 0.25 : B.env.lowPower ? 0.55 : 1));
    function push(p) { parts.push(p); if (!raf) raf = requestAnimationFrame(loop); }
    function confetti(o) {
      if (!ctx) return; o = o || {};
      const x = o.x != null ? o.x : w / 2, y = o.y != null ? o.y : h * 0.6, count = scale(o.count || 120);
      const angle = o.angle != null ? o.angle : -Math.PI / 2, spread = o.spread || Math.PI * 0.9, power = o.power || 1;
      for (let i = 0; i < count; i++) {
        const a = angle + (Math.random() - 0.5) * spread, sp = (6 + Math.random() * 10) * power;
        push({ type: Math.random() < 0.25 ? 'dot' : 'rect', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.24, drag: 0.985,
          rot: Math.random() * PI2, vr: (Math.random() - 0.5) * 0.3, w: rand(7, 12), h: rand(4, 7), color: COLORS[(Math.random() * COLORS.length) | 0],
          phase: Math.random() * PI2, life: 0, max: rand(120, 210) });
      }
    }
    function sparkle(x, y, count, power, color) {
      if (!ctx) return; count = scale(count || 50); power = power || 1;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * PI2, sp = rand(1, 6) * power;
        push({ type: 'star', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.5, g: 0.03, drag: 0.955, r: rand(2, 5), rot: 0, vr: 0,
          color: color || COLORS[(Math.random() * COLORS.length) | 0], life: 0, max: rand(60, 120), phase: Math.random() * PI2 });
      }
    }
    function shower(ms) {
      if (!ctx || B.env.reduced) return;
      emitters.push({ until: performance.now() + (ms || 3000), acc: 0 });
      if (!raf) raf = requestAnimationFrame(loop);
    }
    function star(p, a) {
      ctx.fillStyle = p.color; ctx.globalAlpha = a;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 0.04);
      const r = p.r * (1.5 + 0.3 * Math.sin(p.life * 0.25 + p.phase)); ctx.beginPath();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r * 1.4, ang = (i / 10) * PI2 - Math.PI / 2; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    function loop(now) {
      raf = null;
      if (document.hidden) { raf = requestAnimationFrame(loop); return; }
      ctx.clearRect(0, 0, w, h);
      for (let e = emitters.length - 1; e >= 0; e--) {
        if (now > emitters[e].until) { emitters.splice(e, 1); continue; }
        emitters[e].acc += B.env.lowPower ? 0.3 : 0.6;
        while (emitters[e].acc >= 1) { emitters[e].acc -= 1;
          push({ type: 'rect', x: rand(0, w), y: -12, vx: rand(-1, 1), vy: rand(1.5, 3.5), g: 0.01, drag: 1, rot: Math.random() * PI2, vr: rand(-0.1, 0.1),
            w: rand(7, 11), h: rand(4, 6), color: COLORS[(Math.random() * COLORS.length) | 0], phase: Math.random() * PI2, life: 0, max: rand(200, 320) }); }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life++;
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        const fade = p.life > p.max * 0.65 ? 1 - (p.life - p.max * 0.65) / (p.max * 0.35) : 1;
        if (p.life >= p.max || p.y > h + 30) { parts.splice(i, 1); continue; }
        if (p.type === 'star') { star(p, Math.max(0, fade)); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.life * 0.18 + p.phase));
        ctx.globalAlpha = Math.max(0, fade); ctx.fillStyle = p.color;
        if (p.type === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.h * 0.7, 0, PI2); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (parts.length || emitters.length) raf = requestAnimationFrame(loop); else ctx.clearRect(0, 0, w, h);
    }
    /** 2D snow burst used when WebGL is unavailable (the 3D version lives in snow.js). */
    function snowBurst(x, y) {
      if (!ctx) return; x = x == null ? w / 2 : x; y = y == null ? h / 2 : y;
      const n = scale(B.env.lowPower ? 140 : 320);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * PI2, sp = rand(2, 16);
        push({ type: 'star', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.05, drag: 0.95, r: rand(1.5, 6), rot: 0, vr: 0, color: Math.random() < 0.7 ? '#FFFFFF' : COLORS[(Math.random() * COLORS.length) | 0], life: 0, max: rand(60, 140), phase: Math.random() * PI2 });
      }
    }
    function celebrate() {
      confetti({ x: w * 0.1, y: h * 0.9, angle: -Math.PI * 0.36, spread: 0.9, count: 100, power: 1.25 });
      confetti({ x: w * 0.9, y: h * 0.9, angle: -Math.PI * 0.64, spread: 0.9, count: 100, power: 1.25 });
      setTimeout(function () { confetti({ x: w / 2, y: h * 0.72, count: 120, power: 1.3 }); }, 300);
      sparkle(w / 2, h * 0.45, 70, 1.4, '#DFF4FF');
    }
    return { init, confetti, sparkle, shower, snowBurst, celebrate, size: () => ({ w: w, h: h }) };
  })());

  /* ---- DOM balloons that float up the screen ----------------------------- */
  B.Balloons = {
    release: function (n) {
      const layer = qs('#balloon-layer');
      if (!layer || !B.Deco) return;
      n = B.env.lowPower ? Math.ceil(n * 0.6) : n;
      const cols = ['glacier', 'lav', 'frost', 'ice'];
      for (let i = 0; i < n; i++) {
        const b = el('span', 'rise-balloon');
        b.innerHTML = B.Deco.balloonSVG(cols[i % cols.length]);
        b.style.left = rand(4, 92).toFixed(1) + '%';
        b.style.setProperty('--sway', rand(-40, 40).toFixed(0) + 'px');
        b.style.setProperty('--size', rand(54, 92).toFixed(0) + 'px');
        b.style.animationDuration = rand(6, 9.5).toFixed(2) + 's';
        b.style.animationDelay = (i * 0.18 + rand(0, 0.5)).toFixed(2) + 's';
        layer.appendChild(b);
        b.addEventListener('animationend', function () { b.remove(); });
      }
    }
  };

  /* ---- fireworks (finale background) ------------------------------------- */
  B.Fireworks = (function () {
    let canvas, ctx, w = 0, h = 0, raf = null, running = false, visible = false, last = 0, nextBurst = 0;
    const sparks = [];
    function init(c) {
      canvas = c; ctx = c.getContext('2d'); resize(); window.addEventListener('resize', resize);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }, { threshold: 0.1 }).observe(c);
      else { visible = true; kick(); }
    }
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function burst(x, y) {
      const color = COLORS[(Math.random() * COLORS.length) | 0], n = B.env.lowPower ? 30 : 56;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1, sp = rand(1.6, 4.2);
        sparks.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rand(55, 85), color: color });
      }
    }
    function kick() { if (visible && !raf && !B.env.reduced) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function loop(now) {
      raf = null; if (!visible || document.hidden) return;
      const dt = Math.min(2, (now - last) / 16.7); last = now;
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      if (now > nextBurst) { burst(rand(w * 0.12, w * 0.88), rand(h * 0.1, h * 0.5)); nextBurst = now + rand(800, 1500); }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.life += dt; s.vx *= 0.985; s.vy = s.vy * 0.985 + 0.045 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.life > s.max) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = 1 - s.life / s.max; ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(loop);
    }
    return { init: init, burstAt: function (x, y) { burst(x, y); kick(); } };
  })();

  /* ---- Anim: GSAP + ScrollTrigger --------------------------------------- */
  const Anim = (B.Anim = {});
  const canAnimate = () => B.env.gsap && !B.env.reduced;
  Anim.init = function () {
    if (B.env.gsap) { if (B.env.st) window.gsap.registerPlugin(window.ScrollTrigger); window.gsap.defaults({ ease: 'power3.out' }); }
    else document.documentElement.classList.add('no-gsap');
  };

  /** Intro entrance: the winter title card drifts in. */
  Anim.introIn = function () {
    if (!canAnimate()) return;
    const g = window.gsap;
    g.fromTo('.intro__label', { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.2, clearProps: 'transform' });
    g.fromTo('.intro__title', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 1, delay: 0.4, clearProps: 'transform' });
    g.fromTo(['.intro__subtitle', '#intro-open'], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.75, stagger: 0.15, clearProps: 'transform' });
  };

  /** One countdown number: smooth 3D scale + rotation + opacity (≈1s). Calls done() at the end. */
  Anim.countNumber = function (el, done) {
    if (!B.env.gsap || B.env.reduced) {
      el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop'); setTimeout(done, B.env.reduced ? 650 : 950); return;
    }
    const g = window.gsap;
    g.timeline({ onComplete: done })
      .fromTo(el, { autoAlpha: 0, scale: 0.25, rotationY: -80, rotationX: 28, z: -300 }, { autoAlpha: 1, scale: 1, rotationY: 0, rotationX: 0, z: 0, duration: 0.45, ease: 'back.out(1.5)' })
      .to(el, { scale: 1.06, duration: 0.22, ease: 'sine.inOut' })
      .to(el, { autoAlpha: 0, scale: 2.4, rotationX: -40, rotationY: 40, z: 260, duration: 0.3, ease: 'power2.in' });
  };

  /** Prepares the hero so nothing animates before the intro has finished. */
  Anim.prepHero = function () {
    if (!canAnimate()) return;
    window.gsap.set(['.hero__content .label', '.hero__line', '.hero__name', '.hero__message', '.hero .btn', '.nav__bar'], { autoAlpha: 0 });
  };
  Anim.clearHero = function () { if (B.env.gsap) window.gsap.set(['.hero__content .label', '.hero__line', '.hero__name', '.hero__message', '.hero .btn', '.nav__bar'], { clearProps: 'all' }); };

  /** Cinematic hand-over from the intro to the website. */
  Anim.revealMain = function (done) {
    const intro = qs('#intro'), main = qs('#main');
    if (!canAnimate()) { intro.hidden = true; if (done) done(); return; }
    const g = window.gsap;
    g.fromTo(main, { scale: 1.07, filter: 'blur(8px)', transformOrigin: '50% 40%' }, { scale: 1, filter: 'blur(0px)', duration: 2, ease: 'power2.out', clearProps: 'transform,filter' });
    g.to(intro, { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut', onComplete: function () { intro.hidden = true; if (done) done(); } });
  };

  /** Hero heading appears line by line (700–900ms each). */
  Anim.heroIn = function () {
    if (!canAnimate()) return;
    const g = window.gsap, tl = g.timeline({ defaults: { duration: 0.8 } });
    const from = (t, y) => g.fromTo(t, { autoAlpha: 0, y: y }, { autoAlpha: 1, y: 0, duration: 0.8, clearProps: 'transform,opacity,visibility' });
    tl.add(from('.hero__content .label', 14), 0).add(from('.hero__line', 36), 0.35).add(from('.hero__name', 36), 0.8).add(from('.hero__message', 20), 1.25)
      .add(g.fromTo('.hero .btn', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.12, clearProps: 'transform,opacity,visibility' }), 1.55)
      .add(g.fromTo('.nav__bar', { autoAlpha: 0, y: -30 }, { autoAlpha: 1, y: 0, duration: 0.8, clearProps: 'transform,opacity,visibility' }), 0.5);
  };

  /** Scroll-triggered reveals — each section has its own movement. */
  Anim.scrollIn = function () {
    if (!canAnimate() || !B.env.st) return;
    const g = window.gsap, ST = window.ScrollTrigger;
    const reveal = (targets, vars, trigger, start) => {
      qsa(targets).forEach(function (t) {
        g.from(t, Object.assign({ autoAlpha: 0, duration: 0.8, clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: trigger ? qs(trigger) : t, start: start || 'top 86%', once: true } }, vars));
      });
    };
    qsa('.section__head').forEach(function (h) {
      g.from(h.children, { autoAlpha: 0, y: 26, duration: 0.8, stagger: 0.12, clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });
    reveal('.envelope', { y: 40, scale: 0.92 });
    reveal('.letter__action', { y: 20 });
    if (qsa('.gcard').length) ST.batch('.gcard', { start: 'top 90%', once: true,
      onEnter: (b) => g.fromTo(b, { autoAlpha: 0, y: 50, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.1, overwrite: true, clearProps: 'transform' }) });
    qsa('.tl-item').forEach(function (it, i) {
      const dir = window.matchMedia('(min-width: 900px)').matches ? (i % 2 ? 1 : -1) : 1;
      g.from(qs('.tl-card', it), { autoAlpha: 0, x: dir * 60, duration: 0.9, clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: it, start: 'top 84%', once: true } });
      const dot = qs('.tl-dot', it);
      ST.create({ trigger: it, start: 'top 62%', onEnter: () => dot.classList.add('is-on'), onLeaveBack: () => dot.classList.remove('is-on') });
    });
    if (qsa('.vcard').length) ST.batch('.vcard', { start: 'top 90%', once: true,
      onEnter: (b) => g.fromTo(b, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12, overwrite: true, clearProps: 'transform' }) });
    reveal('.cake__stage', { y: 40, scale: 0.94, duration: 0.9 });
    reveal('.cake__action', { y: 20 });
    reveal('.book-stage', { y: 40, scale: 0.96, duration: 0.9 });
    g.from('.finale__inner > *', { autoAlpha: 0, y: 30, duration: 0.9, stagger: 0.14, clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: '.finale__inner', start: 'top 80%', once: true } });

    // gentle parallax on decorative crystals/moon
    qsa('.night-crystal, .moon, .tl__crystal').forEach(function (n, i) {
      g.to(n, { y: (i % 2 ? -1 : 1) * 40, ease: 'none', scrollTrigger: { trigger: n.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  };

  Anim.refresh = function () { if (B.env.st) window.ScrollTrigger.refresh(); };
})();
