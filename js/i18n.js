/* =============================================================================
   i18n.js — the centralized translation system (English ⇄ Korean)
   • BDay.I18n.t(key, params)   → interface string in the current language
   • BDay.I18n.cfg()            → config.js content merged with the Korean content
   • BDay.I18n.apply(root)      → fills every [data-i18n] / [data-i18n-attr] element
   • BDay.I18n.set('ko'|'en')   → switches instantly (no reload) and saves the choice
   • BDay.I18n.onChange(fn)     → modules re-render their dynamic text here
   Strings live in js/translations.js (Korean) and js/config.js (English).
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const T = window.BIRTHDAY_TRANSLATIONS || { ui: {}, content: {} };
  const KEY = 'bday.lang';
  const LANGS = [{ code: 'en', label: 'English', short: 'EN' }, { code: 'ko', label: '한국어', short: 'KO' }];
  let lang = 'en', merged = null;
  const listeners = [];

  /** Deep merge: `over` replaces `base` where it has a value; arrays match by position. */
  function merge(base, over) {
    if (over === undefined || over === null) return base;
    if (Array.isArray(base)) return base.map(function (v, i) { return merge(v, Array.isArray(over) ? over[i] : undefined); });
    if (base && typeof base === 'object') { const o = {}; Object.keys(base).forEach(function (k) { o[k] = merge(base[k], over[k]); }); return o; }
    return typeof over === 'string' && over === '' ? base : over;
  }
  function store(get, v) { try { if (get) return window.localStorage.getItem(KEY); window.localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } return null; }

  const I18n = (B.I18n = {
    langs: LANGS,
    lang: function () { return lang; },
    cfg: function () {
      const base = window.BIRTHDAY_CONFIG || {};
      if (lang === 'en' || !T.content || !T.content[lang]) return base;
      return merged || (merged = merge(base, T.content[lang]));
    },
    t: function (key, params) {
      const ui = T.ui || {};
      let s = (ui[lang] && ui[lang][key]) || (ui.en && ui.en[key]) || key;
      if (params) Object.keys(params).forEach(function (p) { s = s.replace(new RegExp('\\{' + p + '\\}', 'g'), params[p]); });
      return s;
    },
    /** Replaces {name} in any text with the recipient's name. */
    fmt: function (str) { return String(str == null ? '' : str).replace(/\{name\}/gi, (window.BIRTHDAY_CONFIG || {}).name || ''); },
    apply: function (root) {
      (root || document).querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = I18n.t(n.getAttribute('data-i18n')); });
      (root || document).querySelectorAll('[data-i18n-attr]').forEach(function (n) {
        n.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
          const i = pair.indexOf(':'); if (i > 0) n.setAttribute(pair.slice(0, i).trim(), I18n.t(pair.slice(i + 1).trim()));
        });
      });
    },
    onChange: function (fn) { listeners.push(fn); },
    set: function (code, opts) {
      if (!LANGS.some(function (l) { return l.code === code; })) code = 'en';
      opts = opts || {};
      const changed = code !== lang;
      lang = code; merged = null;
      document.documentElement.lang = code;
      document.documentElement.setAttribute('data-lang', code);
      if (opts.persist !== false) store(false, code);
      I18n.apply(document);
      if (changed || opts.force) listeners.forEach(function (fn) { try { fn(code); } catch (e) { /* one module must not break the rest */ } });
    },
    init: function () {
      const saved = store(true);
      lang = LANGS.some(function (l) { return l.code === saved; }) ? saved : 'en';
      document.documentElement.lang = lang; document.documentElement.setAttribute('data-lang', lang);
      I18n.apply(document);
    }
  });
})();
