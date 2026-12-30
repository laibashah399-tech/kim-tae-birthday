/* =============================================================================
   decor.js — the winter illustration set (inline SVG).
   Any element with data-deco="name" (and optional data-color) is filled in.
   Names: star(snowflake) · flake · clouds · crystal · snowman · pine · moon ·
          mountains · forest · hills · balloon · gift · teddy · cake
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const P = { ice: '#DFF4FF', frost: '#A9DDF5', glacier: '#69BFE8', lav: '#C9C3F5', snow: '#FFFFFF', mid: '#142B4A', deep: '#233F63', silver: '#DCE7F0', slate: '#405D83' };
  let uid = 0; const id = (p) => p + (++uid);
  function rng(seed) { let s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ---- procedural scenery ------------------------------------------------ */
  function mountains(seed, peaks, base) {
    const r = rng(seed), W = 1440, H = 420, pts = [[0, H]];
    const xs = []; for (let i = 0; i < peaks; i++) xs.push((i + 0.5) / peaks * W + (r() - 0.5) * (W / peaks) * 0.5);
    const tops = xs.map(function () { return base + r() * 120; });
    pts.push([-20, tops[0] + 140]);
    let caps = '';
    xs.forEach(function (x, i) {
      const y = tops[i];
      if (i) { const px = xs[i - 1], py = tops[i - 1], vx = (px + x) / 2; pts.push([vx, Math.min(H, Math.max(py, y) + (x - px) / 2 * 0.95)]); }
      pts.push([x, y]);
      const c = (H - y) * 0.34;
      caps += '<polygon points="' + [[x, y], [x + c * 0.78, y + c], [x + c * 0.38, y + c * 0.72], [x + c * 0.08, y + c * 1.1], [x - c * 0.34, y + c * 0.72], [x - c * 0.78, y + c]].map(function (p) { return p[0].toFixed(0) + ',' + p[1].toFixed(0); }).join(' ') + '" style="fill:var(--snow-cap,#fff)"/>';
    });
    pts.push([W + 20, tops[tops.length - 1] + 140], [W, H]);
    return '<path d="M' + pts.map(function (p) { return p[0].toFixed(0) + ' ' + p[1].toFixed(0); }).join(' L') + 'Z" style="fill:var(--mtn,#A9DDF5)"/>' + caps;
  }
  function pineShape(x, base, h) {
    const w = h * 0.5, t = h * 0.18;
    let s = '<rect x="' + (x - t * 0.2) + '" y="' + (base - t) + '" width="' + (t * 0.4) + '" height="' + t + '" style="fill:var(--trunk,#142B4A)"/>';
    for (let i = 0; i < 3; i++) {
      const top = base - t - h * 0.86 + i * h * 0.22, hh = h * 0.5, ww = w * (0.6 + i * 0.22);
      s += '<polygon points="' + [x, top, x + ww / 2, top + hh * 0.9, x - ww / 2, top + hh * 0.9].join(',') + '" style="fill:var(--pine,#233F63)"/>';
      s += '<polygon points="' + [x, top, x + ww * 0.26, top + hh * 0.36, x + ww * 0.1, top + hh * 0.3, x - ww * 0.04, top + hh * 0.42, x - ww * 0.26, top + hh * 0.36].join(',') + '" style="fill:var(--snow-cap,#fff)"/>';
    }
    return s;
  }
  function forest(seed, count) {
    const r = rng(seed), W = 800, H = 300; let s = '';
    for (let i = 0; i < count; i++) { const h = 110 + r() * 150; s += pineShape(20 + (i + r() * 0.6) * (W - 40) / count, H, h); }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMax meet" focusable="false">' + s + '</svg>';
  }

  const art = {
    star: () => '<svg viewBox="0 0 24 24" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2M4 10.2l3 .8-.5 3M20 13.8l-3-.8.5-3M4 13.8l3-.8-.5-3M20 10.2l-3 .8.5 3"/></g></svg>',
    flake: () => art.star(),

    clouds: () => '<svg viewBox="0 0 600 170" focusable="false"><g fill="currentColor"><circle cx="90" cy="112" r="46"/><circle cx="170" cy="82" r="62"/><circle cx="275" cy="96" r="54"/><circle cx="368" cy="66" r="62"/><circle cx="470" cy="104" r="50"/><circle cx="540" cy="118" r="38"/><rect x="40" y="108" width="540" height="62" rx="30"/></g></svg>',

    crystal: (c) => {
      const g = id('cg');
      return '<svg viewBox="0 0 80 110" focusable="false"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="' + P.frost + '"/><stop offset="1" stop-color="' + P.lav + '"/></linearGradient></defs>' +
        '<polygon points="40,4 66,30 60,84 40,106 20,84 14,30" fill="url(#' + g + ')" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><polygon points="40,4 66,30 40,38 14,30" fill="#fff" opacity=".7"/><polygon points="40,38 60,84 40,106" fill="' + P.glacier + '" opacity=".35"/><polygon points="40,38 14,30 20,84 40,106" fill="#fff" opacity=".25"/></svg>';
    },

    snowman: () => '<svg viewBox="0 0 120 190" focusable="false"><path d="M28 84L8 62M92 84l22-24" stroke="' + P.deep + '" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="140" r="46" fill="#fff" stroke="' + P.frost + '" stroke-width="3"/><circle cx="60" cy="86" r="34" fill="#fff" stroke="' + P.frost + '" stroke-width="3"/><circle cx="60" cy="40" r="26" fill="#fff" stroke="' + P.frost + '" stroke-width="3"/>' +
      '<path d="M44 14h32l-4-20H48z" fill="' + P.deep + '"/><rect x="38" y="12" width="44" height="7" rx="3" fill="' + P.lav + '"/><circle cx="51" cy="36" r="3.2" fill="' + P.mid + '"/><circle cx="69" cy="36" r="3.2" fill="' + P.mid + '"/><path d="M60 42l12 4-12 3z" fill="' + P.glacier + '"/><path d="M50 52q10 7 20 0" fill="none" stroke="' + P.mid + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M36 62q24 12 48 0v10q-24 12-48 0z" fill="' + P.glacier + '"/><rect x="74" y="66" width="12" height="28" rx="5" fill="' + P.glacier + '"/><circle cx="60" cy="98" r="3.2" fill="' + P.deep + '"/><circle cx="60" cy="122" r="3.2" fill="' + P.deep + '"/><circle cx="60" cy="146" r="3.2" fill="' + P.deep + '"/></svg>',

    pine: () => '<svg viewBox="0 0 140 220" preserveAspectRatio="xMidYMax meet" focusable="false">' + pineShape(70, 218, 210) + '</svg>',
    forest: (c) => forest(c === 'b' ? 7 : 3, c === 'b' ? 12 : 9),
    mountains: (c) => '<svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" focusable="false">' + mountains(c === 'back' ? 11 : 29, c === 'back' ? 6 : 8, c === 'back' ? 90 : 190) + '</svg>',
    hills: () => '<svg viewBox="0 0 1440 220" preserveAspectRatio="none" focusable="false"><path d="M0 120C160 60 300 70 460 112S760 170 940 118 1240 50 1440 100V220H0Z" style="fill:var(--hill-back,#DFF4FF)"/><path d="M0 160C200 110 380 120 560 150S900 190 1100 150 1340 110 1440 140V220H0Z" style="fill:var(--hill-front,#fff)"/></svg>',

    moon: () => '<svg viewBox="0 0 200 200" focusable="false"><circle cx="100" cy="100" r="86" fill="#fff"/><circle cx="62" cy="70" r="14" fill="' + P.frost + '" opacity=".5"/><circle cx="140" cy="132" r="18" fill="' + P.frost + '" opacity=".45"/><circle cx="132" cy="58" r="8" fill="' + P.lav + '" opacity=".6"/>' +
      '<path d="M66 98q10-12 20 0M114 98q10-12 20 0" fill="none" stroke="' + P.deep + '" stroke-width="5" stroke-linecap="round"/><path d="M84 122q16 16 32 0" fill="none" stroke="' + P.deep + '" stroke-width="5" stroke-linecap="round"/><ellipse cx="58" cy="116" rx="11" ry="7" fill="' + P.lav + '"/><ellipse cx="142" cy="116" rx="11" ry="7" fill="' + P.lav + '"/></svg>',

    balloon: (c) => {
      const col = { glacier: P.glacier, lav: P.lav, frost: P.frost, ice: P.ice }[c] || P.glacier;
      return '<svg viewBox="0 0 70 150" focusable="false"><path d="M35 108 Q28 126 36 148" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><ellipse cx="35" cy="48" rx="30" ry="38" fill="' + col + '"/><path d="M30 86 L35 78 L40 86z" fill="' + col + '"/><ellipse cx="24" cy="32" rx="6" ry="11" fill="#fff" opacity=".6" transform="rotate(20 24 32)"/></svg>';
    },

    gift: () => '<svg viewBox="0 0 200 200" focusable="false"><rect x="30" y="92" width="140" height="92" rx="14" fill="' + P.glacier + '"/><rect x="22" y="64" width="156" height="40" rx="12" fill="' + P.frost + '"/><rect x="88" y="64" width="24" height="120" fill="#fff"/><path d="M100 64C70 64 56 40 74 30s28 18 26 34zM100 64c30 0 44-24 26-34s-28 18-26 34z" fill="#fff"/><g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M60 138v26M47 151h26M51 142l18 18M69 142L51 160"/></g></svg>',

    teddy: () => '<svg viewBox="0 0 200 230" focusable="false"><circle cx="48" cy="54" r="26" fill="' + P.silver + '"/><circle cx="48" cy="54" r="14" fill="' + P.lav + '"/><circle cx="152" cy="54" r="26" fill="' + P.silver + '"/><circle cx="152" cy="54" r="14" fill="' + P.lav + '"/><circle cx="100" cy="92" r="62" fill="' + P.silver + '"/>' +
      '<path d="M50 62C50 22 150 22 150 62z" fill="' + P.glacier + '"/><rect x="44" y="56" width="112" height="14" rx="7" fill="#fff"/><circle cx="100" cy="22" r="11" fill="#fff"/>' +
      '<ellipse cx="100" cy="112" rx="30" ry="23" fill="#fff"/><ellipse cx="100" cy="102" rx="9" ry="6.5" fill="' + P.mid + '"/><path d="M100 108v6M92 118q8 7 16 0" fill="none" stroke="' + P.mid + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="76" cy="88" r="6.5" fill="' + P.mid + '"/><circle cx="124" cy="88" r="6.5" fill="' + P.mid + '"/><ellipse cx="62" cy="106" rx="10" ry="6" fill="' + P.lav + '"/><ellipse cx="138" cy="106" rx="10" ry="6" fill="' + P.lav + '"/>' +
      '<ellipse cx="100" cy="188" rx="46" ry="40" fill="' + P.silver + '"/><path d="M52 150q48 24 96 0v18q-48 24-96 0z" fill="' + P.glacier + '"/><rect x="108" y="158" width="20" height="44" rx="8" fill="' + P.glacier + '"/></svg>',

    cake: () => {
      const P2 = { cream: '#FFF8F0', lav: '#B9B0F0', blue: '#9AD3F0', blush: '#F8C8DC' };
      let pearls = ''; for (let i = 0; i < 12; i++) pearls += '<circle cx="' + (52 + i * 17.5) + '" cy="258" r="3.4" fill="#fff" stroke="' + P.frost + '"/>';
      const drip = function (x0, x1, y, col) { let d = 'M' + x0 + ' ' + y; const n = Math.round((x1 - x0) / 20), w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ' q' + (w / 2) + ' ' + (10 + (i % 3) * 7) + ' ' + w + ' 0'; return '<path d="' + d + ' V' + (y - 8) + ' H' + x0 + 'Z" fill="' + col + '"/>'; };
      return '<svg viewBox="0 0 300 320" focusable="false"><ellipse cx="150" cy="300" rx="120" ry="14" fill="' + P.frost + '" opacity=".6"/><ellipse cx="150" cy="276" rx="132" ry="14" fill="' + P.ice + '" stroke="' + P.lav + '" stroke-width="3"/>' +
        '<rect x="36" y="206" width="228" height="68" rx="22" fill="' + P2.cream + '" stroke="' + P.lav + '" stroke-width="2"/>' + drip(40, 260, 212, P.lav) + pearls +
        '<rect x="70" y="150" width="160" height="62" rx="20" fill="' + P2.lav + '"/>' + drip(74, 226, 156, P2.cream) +
        '<rect x="100" y="104" width="100" height="50" rx="16" fill="' + P2.blue + '"/>' + drip(104, 196, 110, P2.cream) +
        '<path d="M100 134 H200" stroke="' + P.lav + '" stroke-width="7" stroke-linecap="round"/><circle cx="168" cy="134" r="7" fill="' + P2.blush + '"/>' +
        '<g fill="#fff" opacity=".9"><circle cx="96" cy="184" r="5"/><circle cx="130" cy="188" r="5"/><circle cx="170" cy="188" r="5"/><circle cx="204" cy="184" r="5"/></g>' +
        '<g fill="' + P2.blush + '"><circle cx="52" cy="204" r="6"/><circle cx="248" cy="204" r="6"/><circle cx="84" cy="148" r="5"/><circle cx="216" cy="148" r="5"/></g>' +
        '<g fill="' + P.glacier + '"><rect x="123" y="66" width="8" height="38" rx="3"/><rect x="146" y="60" width="8" height="44" rx="3"/><rect x="169" y="66" width="8" height="38" rx="3"/></g>' +
        '<g class="fb-flames" fill="#EBF8FF" stroke="#7EB2F4" stroke-width="2"><ellipse cx="127" cy="56" rx="6" ry="10"/><ellipse cx="150" cy="50" rx="6" ry="10"/><ellipse cx="173" cy="56" rx="6" ry="10"/></g>' +
        '<rect x="148" y="14" width="4" height="46" fill="' + P.silver + '"/><rect x="108" y="2" width="84" height="38" rx="10" fill="#fff" stroke="' + P.lav + '" stroke-width="4"/>' +
        '<path d="M150 30 C132 20 134 9 142 11 C146 12 150 16 150 16 C150 16 154 12 158 11 C166 9 168 20 150 30Z" fill="' + P2.blush + '"/></svg>';
    },

    ornament: () => '<svg viewBox="-100 -100 200 200" focusable="false"><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><g id="arm"><path d="M0 0V-86M0-30L-18-48M0-30L18-48M0-54L-22-72M0-54L22-72"/></g><use href="#arm" transform="rotate(60)"/><use href="#arm" transform="rotate(120)"/><use href="#arm" transform="rotate(180)"/><use href="#arm" transform="rotate(240)"/><use href="#arm" transform="rotate(300)"/></g><circle r="10" fill="' + P.glacier + '"/></svg>'
  };

  B.Deco = {
    art: art,
    mount: function (root) {
      (root || document).querySelectorAll('[data-deco]').forEach(function (n) {
        if (n.dataset.mounted) return;
        const fn = art[n.dataset.deco]; if (!fn) return;
        n.innerHTML = n.classList.contains('clouds') ? new Array(7).join(fn()) : fn(n.dataset.color);
        n.dataset.mounted = '1'; n.setAttribute('aria-hidden', 'true');
      });
    },
    balloonSVG: function (c) { return art.balloon(c); }
  };
})();
