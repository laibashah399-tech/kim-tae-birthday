/* =============================================================================
   gallery.js — photo gallery + lightbox, and the memory timeline
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const U = B.util, el = U.el, fmt = U.fmt, qs = U.qs, qsa = U.qsa;
  const t = function (k, p) { return B.I18n ? B.I18n.t(k, p) : k; };

  const Media = (B.Media = {
    placeholder: function (label) {
      const p = el('div', 'ph');
      p.appendChild(el('span', 'ph__star', '★'));
      p.appendChild(el('span', 'ph__label', label || t('media.photo', { n: '' })));
      p.appendChild(el('span', 'ph__hint', t('media.hint')));
      return p;
    },
    /** <img> that never shows as broken: falls back to a labelled placeholder. */
    image: function (item, idx, eager) {
      const wrap = el('div', 'media');
      if (!item.src) { wrap.appendChild(Media.placeholder(t('media.photo', { n: idx + 1 }))); return wrap; }
      const img = new Image();
      img.alt = fmt(item.alt || item.title || t('media.photo', { n: idx + 1 })); img.decoding = 'async'; img.draggable = false;
      if (!eager) img.loading = 'lazy';
      img.addEventListener('error', function () { wrap.textContent = ''; wrap.appendChild(Media.placeholder(t('media.photo', { n: idx + 1 }))); });
      img.src = item.src; wrap.appendChild(img);
      return wrap;
    }
  });

  /* ---- GALLERY ----------------------------------------------------------- */
  const Gallery = (B.Gallery = {});
  let items = [], view = [], cards = [], cur = 0, open = false, lastFocus = null, lb = {};

  Gallery.init = function (cfg) {
    items = ((cfg.gallery && cfg.gallery.items) || []).slice(); view = items; cards = [];
    const grid = qs('#gallery-grid'); grid.textContent = '';
    items.forEach(function (it, i) {
      const card = el('figure', 'gcard' + (i === 0 ? ' gcard--feature' : ''));
      card.setAttribute('role', 'listitem');
      const btn = el('button', 'gcard__btn'); btn.type = 'button';
      btn.setAttribute('aria-label', t('gallery.open', { n: i + 1, total: items.length }) + (it.caption ? ': ' + fmt(it.caption) : ''));
      const box = el('div', 'gcard__img'); box.appendChild(Media.image(it, i, false)); btn.appendChild(box);
      card.appendChild(btn);
      const cap = el('figcaption', 'gcard__cap', fmt(it.caption || '')); if (!it.caption) cap.hidden = true; card.appendChild(cap);
      cards.push({ btn: btn, cap: cap, box: box });
      btn.addEventListener('click', function () { openLB(i, btn, items); });
      grid.appendChild(card);
    });
    lb = { root: qs('#lightbox'), close: qs('#lb-close'), prev: qs('#lb-prev'), next: qs('#lb-next'), media: qs('#lb-media'), cap: qs('#lb-caption'), count: qs('#lb-count'), fig: qs('#lb-figure') };
    lb.close.addEventListener('click', closeLB);
    lb.prev.addEventListener('click', function () { go(-1); });
    lb.next.addEventListener('click', function () { go(1); });
    lb.root.addEventListener('click', function (e) { if (e.target === lb.root || e.target === lb.fig) closeLB(); });
    document.addEventListener('keydown', onKey);
    let sx = 0, sy = 0;
    lb.root.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.root.addEventListener('touchend', function (e) {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  };

  /** Language switch: update captions / labels in place (images stay loaded). */
  Gallery.relabel = function (cfg) {
    const list = (cfg.gallery && cfg.gallery.items) || [];
    list.forEach(function (it, i) {
      const c = cards[i]; if (!c) return; items[i] = it;
      c.cap.textContent = fmt(it.caption || ''); c.cap.hidden = !it.caption;
      c.btn.setAttribute('aria-label', t('gallery.open', { n: i + 1, total: list.length }) + (it.caption ? ': ' + fmt(it.caption) : ''));
      const img = c.box.querySelector('img'); if (img) img.alt = fmt(it.alt || it.title || t('media.photo', { n: i + 1 }));
      const lab = c.box.querySelector('.ph__label'); if (lab) lab.textContent = t('media.photo', { n: i + 1 });
      const hint = c.box.querySelector('.ph__hint'); if (hint) hint.textContent = t('media.hint');
    });
    if (open && view === items) render(cur, 0);
  };
  /** Opens the lightbox for any list of {src, alt, caption} (used by the memory book). */
  Gallery.openList = function (list, i, trigger) { openLB(i, trigger, list); };

  function render(i, dir) {
    const it = view[i];
    lb.media.textContent = ''; lb.media.appendChild(Media.image(it, i, true));
    lb.cap.textContent = fmt(it.caption || ''); lb.count.textContent = (i + 1) + ' / ' + view.length;
    [i - 1, i + 1].forEach(function (n) { const x = view[(n + view.length) % view.length]; if (x && x.src) new Image().src = x.src; });
    if (dir && B.env.gsap && !B.env.reduced) window.gsap.fromTo(lb.fig, { x: dir * 60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform' });
  }
  function openLB(i, trigger, list) {
    view = list || items; if (!view.length) return;
    cur = i; open = true; lastFocus = trigger || document.activeElement; render(cur, 0);
    lb.root.classList.add('is-open'); document.body.classList.add('has-modal');
    lb.prev.hidden = lb.next.hidden = view.length < 2;
    setTimeout(function () { lb.close.focus({ preventScroll: true }); }, 30);
  }
  function closeLB() {
    if (!open) return; open = false;
    lb.root.classList.remove('is-open'); document.body.classList.remove('has-modal'); view = items;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function go(d) { if (!open || view.length < 2) return; cur = (cur + d + view.length) % view.length; render(cur, d); }
  function onKey(e) {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLB(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Tab') {
      const f = [lb.close, lb.prev, lb.next].filter(function (b) { return !b.hidden; });
      const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  }
  Gallery.isOpen = function () { return open; };

  /* ---- TIMELINE ---------------------------------------------------------- */
  const Timeline = (B.Timeline = {});
  let tlRefs = [];
  Timeline.relabel = function (cfg) {
    ((cfg.timeline && cfg.timeline.entries) || []).forEach(function (e, i) {
      const r = tlRefs[i]; if (!r) return;
      if (r.date) r.date.textContent = fmt(e.date || ''); r.title.textContent = fmt(e.title || ''); if (r.text) r.text.textContent = fmt(e.text || '');
      const ph = r.card.querySelector('.ph__label'); if (ph) ph.textContent = t('media.photo', { n: i + 1 }); const hint = r.card.querySelector('.ph__hint'); if (hint) hint.textContent = t('media.hint');
    });
  };
  Timeline.init = function (cfg) {
    const entries = (cfg.timeline && cfg.timeline.entries) || []; tlRefs = [];
    const list = qs('#timeline-list'); list.textContent = '';
    entries.forEach(function (e, i) {
      const li = el('li', 'tl-item ' + (i % 2 ? 'tl-item--right' : 'tl-item--left'));
      const card = el('article', 'tl-card');
      if (e.image) { const m = el('div', 'tl-card__img'); m.appendChild(Media.image({ src: e.image, alt: e.title }, i, false)); card.appendChild(m); }
      const body = el('div', 'tl-card__body');
      const dEl = e.date ? el('p', 'tl-date', fmt(e.date)) : null, tEl = el('h3', 'tl-title', fmt(e.title)), xEl = e.text ? el('p', 'tl-text', fmt(e.text)) : null;
      if (dEl) body.appendChild(dEl); body.appendChild(tEl); if (xEl) body.appendChild(xEl);
      card.appendChild(body); tlRefs.push({ card: card, date: dEl, title: tEl, text: xEl });
      li.appendChild(card); li.appendChild(el('span', 'tl-dot')); li.lastChild.setAttribute('aria-hidden', 'true');
      list.appendChild(li);
    });
    Timeline.layout(); window.addEventListener('resize', Timeline.layout);
    if ('ResizeObserver' in window) new ResizeObserver(Timeline.layout).observe(qs('#timeline'));
  };

  /** Draws the winding path through the dots (desktop) and wires scroll progress. */
  Timeline.layout = function () {
    const wrap = qs('#timeline'), svg = qs('#timeline-svg'), base = qs('#tl-base'), prog = qs('#tl-prog');
    if (!wrap || !svg) return;
    const desktop = window.matchMedia('(min-width: 900px)').matches;
    wrap.classList.toggle('is-wide', desktop);
    const w = wrap.clientWidth, h = wrap.clientHeight, wr = wrap.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.style.width = w + 'px'; svg.style.height = h + 'px';
    const dots = qsa('.tl-dot', wrap).map(function (d) { const r = d.getBoundingClientRect(); return { x: r.left - wr.left + r.width / 2, y: r.top - wr.top + r.height / 2 }; });
    if (!dots.length) return;
    let d;
    if (desktop) {
      const cx = w / 2, amp = Math.min(70, w * 0.06);
      const pts = [{ x: cx, y: 0 }].concat(dots).concat([{ x: cx, y: h }]);
      d = 'M' + pts[0].x + ' ' + pts[0].y;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2, s = i % 2 ? 1 : -1;
        d += ' C' + (a.x + s * amp) + ' ' + my + ' ' + (b.x - s * amp) + ' ' + my + ' ' + b.x + ' ' + b.y;
      }
    } else {
      const x = dots[0].x; d = 'M' + x + ' 0 L' + x + ' ' + h;
    }
    base.setAttribute('d', d); prog.setAttribute('d', d);
    const len = prog.getTotalLength();
    prog.style.strokeDasharray = len; prog.dataset.len = len;
    if (!B.env.gsap || B.env.reduced || !B.env.st) { prog.style.strokeDashoffset = 0; return; }
    if (!Timeline._st) {
      Timeline._st = window.ScrollTrigger.create({ trigger: wrap, start: 'top 65%', end: 'bottom 65%', scrub: true,
        onUpdate: function (s) { prog.style.strokeDashoffset = (parseFloat(prog.dataset.len) || 0) * (1 - s.progress); } });
    }
    const p = Timeline._st.progress || 0; prog.style.strokeDashoffset = len * (1 - p);
  };
})();
