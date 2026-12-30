/* =============================================================================
   theme.js — Light / Dark winter theme
   • BDay.Theme.set('light'|'dark', {from: buttonElement}) switches instantly with a
     circular "moonlight" reveal (View Transitions API) or a soft fade fallback.
   • The choice is saved in localStorage and restored on refresh (an inline script
     in <head> applies it before first paint so there is no flash).
   • Light mode is the original look; dark mode lives in css/dark.css.
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const KEY = 'bday.theme', root = document.documentElement, listeners = [];
  const META = { light: '#142B4A', dark: '#101D33' };

  function read() { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { window.localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } }

  const Theme = (B.Theme = {
    get: function () { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; },
    onChange: function (fn) { listeners.push(fn); },
    init: function () {
      const saved = read();
      apply(saved === 'dark' ? 'dark' : 'light', true);
    },
    toggle: function (from) { Theme.set(Theme.get() === 'dark' ? 'light' : 'dark', { from: from }); },
    set: function (mode, o) {
      o = o || {};
      if (mode !== 'dark') mode = 'light';
      if (mode === Theme.get()) return;
      write(mode);
      const reduced = B.env && B.env.reduced;
      if (document.startViewTransition && !reduced) {
        const b = o.from && o.from.getBoundingClientRect ? o.from.getBoundingClientRect() : { left: innerWidth - 60, top: 30, width: 0, height: 0 };
        const x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        const vt = document.startViewTransition(function () { apply(mode); });
        vt.ready.then(function () {
          root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
            { duration: 900, easing: 'cubic-bezier(.22,.61,.36,1)', pseudoElement: '::view-transition-new(root)' });
        }).catch(function () { /* transition skipped */ });
      } else if (!reduced) {
        root.classList.add('theme-anim');
        const veil = document.createElement('div'); veil.className = 'theme-veil'; document.body.appendChild(veil);
        requestAnimationFrame(function () { veil.classList.add('is-on'); });
        setTimeout(function () { apply(mode); veil.classList.remove('is-on'); }, 260);
        setTimeout(function () { root.classList.remove('theme-anim'); veil.remove(); }, 1000);
      } else apply(mode);
    }
  });

  function apply(mode, silent) {
    root.setAttribute('data-theme', mode);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', META[mode]);
    if (!silent) listeners.forEach(function (fn) { try { fn(mode); } catch (e) { /* ignore */ } });
  }
})();
