/* =============================================================================
   videos.js — video cards + modal player (local MP4, YouTube or Vimeo)
   Items with enabled:false show a placeholder and never hit the network.
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const U = B.util, el = U.el, fmt = U.fmt, qs = U.qs;
  const t = function (k, p) { return B.I18n ? B.I18n.t(k, p) : k; };
  const Videos = (B.Videos = {});
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor"/></svg>';
  let items = [], modal = {}, isOpen = false, lastFocus = null, playing = null, current = null;

  function embedUrl(src) {
    let m = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(src);
    if (m) return 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&rel=0';
    m = /vimeo\.com\/(?:video\/)?(\d+)/.exec(src);
    if (m) return 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1';
    return null;
  }
  function thumbFor(src) {
    const m = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(src);
    return m ? 'https://img.youtube.com/vi/' + m[1] + '/hqdefault.jpg' : '';
  }
  function placeholder(title, text) {
    const p = el('div', 'vph');
    const i = el('span', 'vph__icon'); i.innerHTML = PLAY; p.appendChild(i);
    p.appendChild(el('span', 'vph__title', title)); p.appendChild(el('span', 'vph__text', text));
    return p;
  }

  Videos.init = function (cfg) {
    const list = (cfg.videos && cfg.videos.items) || [];
    const grid = qs('#video-grid'); grid.textContent = '';
    items = list.map(function (c, i) {
      const embed = c.enabled && c.src ? embedUrl(c.src) : null;
      const it = { cfg: c, i: i, live: !!(c.enabled && c.src), embed: embed };
      const card = el('div', 'vcard'); card.setAttribute('role', 'listitem');
      const btn = el('button', 'vcard__btn'); btn.type = 'button';
      btn.setAttribute('aria-label', t('video.play', { title: fmt(c.title || 'Video ' + (i + 1)) }));
      const thumb = el('div', 'vcard__thumb');
      const poster = c.poster || (it.live && embed ? thumbFor(c.src) : '');
      if (it.live && poster) {
        const img = new Image(); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.src = poster;
        img.addEventListener('error', function () { img.remove(); }); thumb.appendChild(img);
      } else if (it.live && !embed) {
        const v = document.createElement('video'); v.muted = true; v.preload = 'metadata'; v.playsInline = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.src = c.src + '#t=0.8'; thumb.appendChild(v);
      } else { const ph = placeholder(fmt(c.title || 'Video ' + (i + 1)), t('video.comingSoon')); it.ph = ph; thumb.appendChild(ph); }
      const play = el('span', 'vcard__play'); play.innerHTML = PLAY; thumb.appendChild(play);
      btn.appendChild(thumb);
      const meta = el('div', 'vcard__meta'), tt = el('h3', 'vcard__title', fmt(c.title || '')), cc = el('p', 'vcard__cap', fmt(c.caption || '')); meta.appendChild(tt);
      if (c.caption) meta.appendChild(cc);
      it.btn = btn; it.titleEl = tt; it.capEl = cc;
      btn.appendChild(meta); card.appendChild(btn); grid.appendChild(card);
      btn.addEventListener('click', function () { openModal(it, btn); });
      return it;
    });
    modal = { root: qs('#vmodal'), close: qs('#vm-close'), back: qs('#vm-backdrop'), stage: qs('#vm-stage'), title: qs('#vm-title'), text: qs('#vm-text'), dialog: qs('#vm-dialog') };
    modal.close.addEventListener('click', closeModal); modal.back.addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); } else if (e.key === 'Tab') { e.preventDefault(); modal.close.focus(); }
    });
  };

  function openModal(it, trigger) {
    current = it;
    lastFocus = trigger || document.activeElement; modal.stage.textContent = '';
    modal.title.textContent = fmt(it.cfg.title || ''); modal.text.textContent = fmt(it.cfg.caption || '');
    playing = null;
    if (!it.live) {
      modal.stage.appendChild(placeholder(fmt(it.cfg.title || 'Video memory'), t('video.addHint')));
    } else if (it.embed) {
      const f = document.createElement('iframe'); f.src = it.embed; f.title = fmt(it.cfg.title || 'Video'); f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.setAttribute('loading', 'lazy');
      modal.stage.appendChild(f); if (B.Music) B.Music.pauseForMedia();
    } else {
      const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.src = it.cfg.src; v.setAttribute('aria-label', fmt(it.cfg.title || 'Video'));
      if (it.cfg.poster) v.poster = it.cfg.poster;
      v.addEventListener('play', function () { if (B.Music) B.Music.pauseForMedia(); });
      v.addEventListener('pause', function () { if (B.Music) B.Music.resumeAfterMedia(); });
      v.addEventListener('error', function () { modal.stage.textContent = ''; modal.stage.appendChild(placeholder(t('video.notFound'), t('video.checkPath', { src: it.cfg.src }))); });
      modal.stage.appendChild(v); playing = v;
    }
    isOpen = true; modal.root.classList.add('is-open'); document.body.classList.add('has-modal');
    if (B.env.gsap && !B.env.reduced) window.gsap.fromTo(modal.dialog, { y: 36, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.7, ease: 'power3.out' });
    setTimeout(function () { modal.close.focus({ preventScroll: true }); if (playing) { const p = playing.play(); if (p && p.catch) p.catch(function () {}); } }, 60);
  }
  function closeModal() {
    if (!isOpen) return; isOpen = false;
    const done = function () {
      current = null; modal.stage.textContent = ''; playing = null; modal.root.classList.remove('is-open'); document.body.classList.remove('has-modal');
      if (B.Music) B.Music.resumeAfterMedia();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (playing) playing.pause();
    if (B.env.gsap && !B.env.reduced) window.gsap.to(modal.dialog, { y: 24, scale: 0.96, autoAlpha: 0, duration: 0.4, ease: 'power2.in', onComplete: done }); else done();
  }
  Videos.isOpen = function () { return isOpen; };
  /** Language switch: update card titles / captions / placeholder text in place. */
  Videos.relabel = function (cfg) {
    const list = (cfg.videos && cfg.videos.items) || [];
    items.forEach(function (it, i) {
      const c = list[i]; if (!c) return; it.cfg = Object.assign({}, it.cfg, { title: c.title, caption: c.caption });
      it.titleEl.textContent = fmt(c.title || ''); it.capEl.textContent = fmt(c.caption || ''); it.capEl.hidden = !c.caption;
      it.btn.setAttribute('aria-label', t('video.play', { title: fmt(c.title || 'Video ' + (i + 1)) }));
      if (it.ph) { const a = it.ph.querySelector('.vph__title'), b = it.ph.querySelector('.vph__text'); if (a) a.textContent = fmt(c.title || ''); if (b) b.textContent = t('video.comingSoon'); }
    });
    if (isOpen && current) { modal.title.textContent = fmt(current.cfg.title || ''); modal.text.textContent = fmt(current.cfg.caption || ''); const ph = modal.stage.querySelector('.vph'); if (ph && !current.live) { ph.querySelector('.vph__title').textContent = fmt(current.cfg.title || ''); ph.querySelector('.vph__text').textContent = t('video.addHint'); } }
  };
  /** Shared helpers for the memory book. */
  Videos.embedUrl = embedUrl; Videos.thumbFor = thumbFor;
})();
