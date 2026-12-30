/* =============================================================================
   main.js — boots everything, applies config.js, wires navigation, the intro,
   the letter, language / theme / music controls, the memory book and the replay button.
   ========================================================================== */
(function () {
  'use strict';
  const B = window.BDay, U = B.util, qs = U.qs, qsa = U.qsa, el = U.el, fmt = U.fmt;
  const cfg = window.BIRTHDAY_CONFIG;           // English source of truth
  const C = () => (B.I18n ? B.I18n.cfg() : cfg);  // active-language content (English or Korean)
  const t = (k, p) => (B.I18n ? B.I18n.t(k, p) : k);
  const html = document.documentElement;
  if (!cfg) { document.body.classList.remove('is-locked'); document.body.insertAdjacentHTML('afterbegin', '<p class="noscript">js/config.js could not be loaded.</p>'); return; }

  const scenes = {};
  let entered = false;

  /* ---- config → DOM ------------------------------------------------------ */
  function bindConfig(c) {
    c = c || C();
    document.title = fmt(c.pageTitle || 'Happy Birthday!');
    qsa('[data-bind]').forEach(function (n) {
      const v = U.get(c, n.getAttribute('data-bind'));
      if (v == null || v === '') { n.hidden = true; return; }
      n.hidden = false; n.textContent = fmt(v);
    });
    const body = qs('#letter-body'); body.textContent = '';
    ((c.letter && c.letter.paragraphs) || []).forEach(function (txt) { body.appendChild(el('p', '', fmt(txt))); });
  }

  /* ---- navigation ---------------------------------------------------------- */
  function initNav() {
    const nav = qs('#nav'), toggle = qs('#menu-toggle'), scrim = qs('#nav-scrim'), links = qsa('#nav-links a');
    const setMenu = function (open) {
      nav.classList.toggle('is-open', open); scrim.classList.toggle('is-on', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false'); toggle.setAttribute('aria-label', open ? t('nav.closeMenu') : t('nav.openMenu'));
      document.body.classList.toggle('menu-open', open);
    };
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    scrim.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });

    qsa('[data-nav]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        const t = qs(a.getAttribute('href')); if (!t) return;
        e.preventDefault(); setMenu(false);
        const y = t.id === 'home' ? 0 : t.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(html).getPropertyValue('--nav-offset')) || 90);
        window.scrollTo({ top: Math.max(0, y), behavior: B.env.reduced ? 'auto' : 'smooth' });
      });
    });

    // active link
    const map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    map.celebration = map.surprise;
    const secs = ['home', 'message', 'gallery', 'memories', 'videos', 'cake', 'surprise', 'celebration'].map((id) => qs('#' + id));
    const setActive = function () {
      let cur = 'home'; const mid = window.innerHeight * 0.4;
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= mid) cur = s.id; });
      links.forEach(function (a) { const act = a === map[cur]; a.classList.toggle('is-active', act); if (act) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    const top = qs('#to-top');
    let tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { tick = false; setActive(); top.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.8); nav.classList.toggle('is-scrolled', window.scrollY > 30); });
    }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: B.env.reduced ? 'auto' : 'smooth' }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 899) setMenu(false); });
    setActive();
  }

  /* ---- letter ---------------------------------------------------------------- */
  function initLetter() {
    const btn = qs('#letter-btn'), letter = qs('#letter'), env = qs('#envelope'), card = qs('#letter-card'), label = qs('#letter-btn-label');
    const set = function (open) {
      letter.dataset.open = open ? 'true' : 'false'; env.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false'); card.setAttribute('aria-hidden', open ? 'false' : 'true');
      label.textContent = open ? (C().letter.closeButton || 'Close Your Letter') : (C().letter.openButton || 'Open Your Letter');
      if (open) { if (B.Sound) B.Sound.play('wish'); B.FX.sparkle(btn.getBoundingClientRect().left + btn.offsetWidth / 2, btn.getBoundingClientRect().top - 40, 24, 0.9, '#DFF4FF'); }
    };
    btn.addEventListener('click', function () {
      const open = letter.dataset.open !== 'true'; set(open);
      if (card.animate) card.animate([{ maxHeight: (open ? 0 : card.scrollHeight) + 'px' }, { maxHeight: (open ? card.scrollHeight : 0) + 'px' }], { duration: 900, easing: 'ease' });
      setTimeout(function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }, 950);
    });
    B.resetLetter = function () { set(false); };
    B.refreshLetter = function () { label.textContent = letter.dataset.open === 'true' ? (C().letter.closeButton || 'Close Your Letter') : (C().letter.openButton || 'Open Your Letter'); };
  }

  /* ---- language selector (English / 한국어) ------------------------------------ */
  function initLang() {
    const root = qs('#lang'), btn = qs('#lang-btn'), menu = qs('#lang-menu'), cur = qs('#lang-cur'), items = qsa('button[data-lang]', menu);
    const setOpen = function (o) { root.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) setTimeout(function () { const a = items.find(function (b) { return b.getAttribute('aria-checked') === 'true'; }) || items[0]; a.focus({ preventScroll: true }); }, 20); };
    const paint = function () {
      const code = B.I18n.lang(); cur.textContent = code === 'ko' ? '한국어' : 'EN';
      items.forEach(function (b) { b.setAttribute('aria-checked', b.dataset.lang === code ? 'true' : 'false'); });
    };
    btn.addEventListener('click', function () { setOpen(!root.classList.contains('is-open')); });
    items.forEach(function (b) { b.addEventListener('click', function () { B.I18n.set(b.dataset.lang); setOpen(false); btn.focus({ preventScroll: true }); }); });
    document.addEventListener('keydown', function (e) {
      if (!root.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); btn.focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const i = items.indexOf(document.activeElement); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus(); }
    });
    document.addEventListener('pointerdown', function (e) { if (root.classList.contains('is-open') && !root.contains(e.target)) setOpen(false); });
    B.I18n.onChange(paint); paint();
  }
  /** Everything that is generated by JavaScript is refreshed when the language changes. */
  function relabelAll() {
    const c = C();
    bindConfig(c); B.refreshLetter();
    B.Gallery.relabel(c); B.Timeline.relabel(c); B.Videos.relabel(c); B.Cake.relabel(c); B.Music.relabel(c); B.Book.relabel();
    qs('#menu-toggle').setAttribute('aria-label', t(qs('#nav').classList.contains('is-open') ? 'nav.closeMenu' : 'nav.openMenu'));
    paintTheme();
    setTimeout(function () { B.Anim.refresh(); B.Timeline.layout(); }, 60);
  }

  /* ---- light / dark theme ------------------------------------------------------ */
  function paintTheme() {
    const btn = qs('#theme-toggle'), dark = B.Theme.get() === 'dark';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false'); btn.setAttribute('aria-label', t(dark ? 'theme.toLight' : 'theme.toDark')); btn.classList.toggle('is-dark', dark);
  }
  function initTheme() {
    qs('#theme-toggle').addEventListener('click', function () { B.Theme.toggle(this); });
    B.Theme.onChange(function () { paintTheme(); snowMood(); });
    paintTheme();
  }

  /* ---- intro: START THE MAGIC → 3-2-1 → snow burst → website -------------------- */
  let introState = 'idle';                       // idle → counting → bursting → done (guards against repeat clicks)
  const intro = () => qs('#intro');

  function revealMain() {
    if (introState === 'done' || entered) return;
    entered = true;
    document.body.classList.remove('is-locked'); document.body.classList.add('is-entered');
    window.scrollTo(0, 0);
    B.Anim.revealMain(function () {
      introState = 'done';
      qs('#main').focus({ preventScroll: true });
      B.Anim.heroIn(); B.Anim.refresh();       // hero starts ONLY after the intro has finished
    });
  }

  function explode(short) {
    introState = 'bursting';
    qs('#countdown').classList.remove('is-on');
    if (B.Sound) B.Sound.play('burst');
    const flash = qs('#burst-flash');
    const doFlash = function () { flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on'); };
    if (B.Snow && B.Snow.ready) {
      B.Snow.explode({ short: short, onFlash: doFlash, onReveal: revealMain });
    } else {                                     // no WebGL: 2D snow burst + the same hand-over
      doFlash(); B.FX.snowBurst(); setTimeout(function () { B.FX.snowBurst(window.innerWidth / 2, window.innerHeight / 2); }, 260);
      setTimeout(revealMain, B.env.reduced ? 200 : 1300);
    }
  }

  function runCountdown(done) {
    const num = qs('#count-num'), box = qs('#countdown'); let n = 3, guard = null;
    box.classList.add('is-on');
    const step = function () {
      num.textContent = String(n);
      if (B.Snow && B.Snow.ready) B.Snow.pulse();
      if (B.Sound) B.Sound.play('tick');
      let finished = false;
      const next = function () { if (finished) return; finished = true; clearTimeout(guard); n--; if (n > 0) step(); else done(); };
      guard = setTimeout(next, 2200);            // watchdog: the countdown can never get stuck
      B.Anim.countNumber(num, next);
    };
    step();
  }

  function startMagic() {
    if (introState !== 'idle') return;           // prevents repeated countdown triggers
    introState = 'counting';
    const open = qs('#intro-open'), skip = qs('#intro-skip');
    open.disabled = true; skip.disabled = true; open.setAttribute('aria-disabled', 'true');
    intro().classList.add('is-counting');
    B.Music.userStart();
    if (B.Snow && B.Snow.ready) B.Snow.focusCenter();
    runCountdown(function () { explode(false); });
  }
  function skipIntro() {
    if (introState !== 'idle') return;
    introState = 'bursting'; qs('#intro-open').disabled = true; qs('#intro-skip').disabled = true;
    intro().classList.add('is-counting'); B.Music.userStart();
    explode(true);
  }
  function initIntro() {
    qs('#intro-open').addEventListener('click', startMagic);
    qs('#intro-skip').addEventListener('click', skipIntro);
  }

  /* ---- replay ------------------------------------------------------------------------ */
  function initReplay() {
    qs('#replay-btn').addEventListener('click', function () {
      B.Music.stopAll(); B.resetLetter(); B.Book.reset(); B.Cake.reset();
      window.scrollTo({ top: 0, behavior: 'auto' });
      const el = intro(); introState = 'idle'; entered = false;
      const open = qs('#intro-open'), skip = qs('#intro-skip');
      open.disabled = false; skip.disabled = false; open.removeAttribute('aria-disabled');
      el.classList.remove('is-counting'); qs('#countdown').classList.remove('is-on'); qs('#burst-flash').classList.remove('is-on');
      document.body.classList.add('is-locked'); document.body.classList.remove('is-entered');
      el.hidden = false;
      if (B.env.gsap) { window.gsap.set(el, { clearProps: 'all' }); window.gsap.set('#count-num', { clearProps: 'all' }); }
      qs('#intro-fallback').classList.remove('is-open');
      if (B.Snow && B.Snow.ready) B.Snow.resetIntro();
      B.Anim.prepHero(); B.Anim.introIn();
    });
  }

  /* ---- boot ------------------------------------------------------------------------ */
  let darkSections = null;
  function snowMood() { if (B.Snow && B.Snow.ready) B.Snow.setDark(B.Theme.get() === 'dark' || (darkSections && darkSections.size > 0)); }
  /** Snow flakes turn white over night sections (and everywhere in dark mode), icy-blue over light sections. */
  function initSnowMood() {
    if (!B.Snow || !B.Snow.ready) return;
    darkSections = new Set();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) darkSections.add(e.target.id); else darkSections.delete(e.target.id); }); snowMood(); }, { threshold: 0.35 });
      ['surprise', 'celebration'].forEach(function (id) { const n = qs('#' + id); if (n) io.observe(n); });
    }
    snowMood();
  }

  function boot() {
    B.I18n.init(); B.Theme.init();                 // saved language + theme are restored first
    const c = C();
    if (!B.env.use3D) html.classList.add('no-webgl');
    if (B.env.lowPower) html.classList.add('low-power');
    if (B.env.gsap && !B.env.reduced) html.classList.add('js-anim');
    B.Anim.init(); B.Deco.mount(); bindConfig(c);
    B.FX.init(qs('#fx-canvas')); B.Fireworks.init(qs('#fireworks-canvas'));
    B.Gallery.init(c); B.Timeline.init(c); B.Videos.init(c); B.Cake.init(c); B.Music.init(cfg); B.Music.relabel(c);
    // global multi-layer snow (one WebGL canvas); falls back to layered CSS snow
    let snowOK = false;
    if (B.env.use3D && B.Snow && B.Snow.init) { try { snowOK = B.Snow.init(qs('#snow-canvas')); } catch (e) { snowOK = false; } }
    if (snowOK) B.Snow.showIntro(); else { qs('#snow-canvas').hidden = true; html.classList.add('no-snow-gl'); qs('#intro-fallback').hidden = false; }
    if (B.env.use3D && B.Galaxy.hero) {
      const safe = function (k, fn, cv) { try { scenes[k] = fn(qs(cv)); } catch (e) { scenes[k] = null; qs(cv).hidden = true; } };
      safe('hero', B.Galaxy.hero, '#hero-canvas'); safe('bookEnv', B.Galaxy.bookEnv, '#book-env'); safe('finale', B.Galaxy.finale, '#finale-canvas');
    }
    if (!scenes.hero) qs('#hero-fallback').hidden = false;
    if (!scenes.bookEnv) qs('#book-env').hidden = true;
    if (!scenes.finale) qs('#finale-fallback').hidden = false;
    B.Book.init();
    initNav(); initLetter(); initLang(); initTheme(); initIntro(); initReplay(); initSnowMood();
    B.I18n.onChange(relabelAll);
    B.Anim.scrollIn(); B.Anim.prepHero(); B.Anim.introIn();
    window.addEventListener('load', B.Anim.refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(B.Anim.refresh);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
