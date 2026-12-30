/* =============================================================================
   birthday-cake.js — the "Make a wish" cake (Three.js r128)
   A three-tier pastel fantasy cake: soft lathe-turned tiers, wavy drip icing, piped
   shell borders, pearls, rosettes, miniature flowers, snowflake charms, a ribbon bow,
   a glowing "Happy Birthday" topper, swirl-striped candles with flickering flames,
   floating hearts & stars, fluttering butterflies and twinkling sparkles.
   • Entrance animation when the section scrolls into view, then a gentle showcase
     rotation (drag to turn it yourself).
   • Click / tap the cake → sparkle burst, candle glow and a little cheer.
   • "Blow Out Candles" works exactly as before (the button never needs a microphone).
   • SVG fallback (decor.js) when WebGL is unavailable.
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const U = B.util, qs = U.qs, fmt = U.fmt, rand = U.rand, clamp = U.clamp;
  const Cake = (B.Cake = {});
  const TAU = Math.PI * 2;
  const tr = function (k, p) { return B.I18n ? B.I18n.t(k, p) : k; };
  let cfg, flames = [], busy = false, out = false, fallback = false, wind = 0, ctl = null;

  /* ---- textures ------------------------------------------------------------------ */
  function flameTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const x = c.getContext('2d'); x.translate(64, 172); x.scale(1, 1.7);
    const g = x.createRadialGradient(0, 0, 2, 0, 0, 52);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(235,248,255,1)'); g.addColorStop(0.5, 'rgba(126,178,244,0.85)'); g.addColorStop(0.78, 'rgba(150,138,232,0.45)'); g.addColorStop(1, 'rgba(150,138,232,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 52, 0, TAU); x.fill();
    return new THREE.CanvasTexture(c);
  }
  function stripeTex() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 64, 256);
    for (let i = -4; i < 12; i++) { x.fillStyle = i % 2 ? '#C9C3F5' : '#A9DDF5'; x.beginPath(); x.moveTo(0, i * 32); x.lineTo(64, i * 32 - 40); x.lineTo(64, i * 32 - 16); x.lineTo(0, i * 32 + 24); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function wingTex(a, b) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 20, 120, 110); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.strokeStyle = 'rgba(122,110,214,.85)'; x.lineWidth = 3.5;
    x.beginPath(); x.moveTo(2, 62); x.bezierCurveTo(18, 0, 112, 2, 122, 34); x.bezierCurveTo(124, 56, 88, 68, 2, 62); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(2, 66); x.bezierCurveTo(70, 66, 112, 82, 96, 112); x.bezierCurveTo(80, 128, 28, 118, 2, 70); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.85)'; [[70, 30, 7], [96, 40, 5], [58, 92, 6], [78, 98, 4]].forEach(function (d) { x.beginPath(); x.arc(d[0], d[1], d[2], 0, TAU); x.fill(); });
    return new THREE.CanvasTexture(c);
  }
  function topperCanvas(text) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 480; const x = c.getContext('2d'); x.scale(1.6, 1.6);
    const g = x.createLinearGradient(0, 0, 640, 300); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#DFF4FF');
    x.fillStyle = g; x.strokeStyle = '#C9C3F5'; x.lineWidth = 12;
    x.beginPath(); x.moveTo(60, 8); x.lineTo(580, 8); x.quadraticCurveTo(632, 8, 632, 60); x.lineTo(632, 240); x.quadraticCurveTo(632, 292, 580, 292); x.lineTo(60, 292); x.quadraticCurveTo(8, 292, 8, 240); x.lineTo(8, 60); x.quadraticCurveTo(8, 8, 60, 8); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#A9DDF5'; x.lineWidth = 3; x.setLineDash([2, 10]); x.lineCap = 'round'; x.strokeRect(26, 26, 588, 248); x.setLineDash([]);
    let size = 112; const font = function (s) { return '700 ' + s + 'px Fredoka, "Noto Sans KR", "Trebuchet MS", sans-serif'; };
    x.font = font(size); while (x.measureText(text).width > 520 && size > 40) { size -= 4; x.font = font(size); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(201,195,245,.55)'; x.fillText(text, 322, 158);
    const g2 = x.createLinearGradient(0, 100, 0, 200); g2.addColorStop(0, '#5E55C8'); g2.addColorStop(1, '#233F63'); x.fillStyle = g2; x.fillText(text, 320, 154);
    const heart = function (cx, cy, s, col) { x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.8, cy - s * 0.4, cx - s * 0.6, cy - s * 1.5, cx, cy - s * 0.3); x.bezierCurveTo(cx + s * 0.6, cy - s * 1.5, cx + s * 1.8, cy - s * 0.4, cx, cy + s * 0.9); x.fill(); };
    heart(70, 54, 12, '#F8C8DC'); heart(572, 248, 12, '#F8C8DC'); heart(574, 52, 8, '#C9C3F5'); heart(66, 248, 8, '#C9C3F5');
    return c;
  }

  /* ---- geometry helpers ------------------------------------------------------------ */
  function tierGeo(r, h) {                          // soft, rounded-edge cake tier
    const b = 0.15, pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r - b, 0)];
    for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.sin(a) * b, b - Math.cos(a) * b)); }
    for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); }
    pts.push(new THREE.Vector2(0, h));
    return new THREE.LatheGeometry(pts, 96);
  }
  function dripGeo(r, ph) {                         // wavy icing that drips down the side
    const seg = 160, pos = [], idx = [], lobes = 13 + Math.round(ph) % 3;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r;
      const L = 0.1 + 0.36 * Math.pow(0.5 + 0.5 * Math.sin(a * lobes + ph), 2.6) * (0.62 + 0.38 * Math.sin(a * 3 + ph * 2));
      pos.push(x, 0, z, x * 0.992, -L, z * 0.992);
    }
    for (let i = 0; i < seg; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function heartShape(s) {
    const sh = new THREE.Shape(); sh.moveTo(0, -s * 0.9); sh.bezierCurveTo(-s * 1.7, s * 0.4, -s * 0.6, s * 1.4, 0, s * 0.3); sh.bezierCurveTo(s * 0.6, s * 1.4, s * 1.7, s * 0.4, 0, -s * 0.9); return sh;
  }
  function starShape(R, rr) {
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, rad = i % 2 ? rr : R; if (i) sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); else sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); } sh.closePath(); return sh;
  }
  function roundRectShape(w, h, rad) {
    const sh = new THREE.Shape(), x = -w / 2, y = -h / 2; sh.moveTo(x + rad, y); sh.lineTo(x + w - rad, y); sh.quadraticCurveTo(x + w, y, x + w, y + rad); sh.lineTo(x + w, y + h - rad); sh.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); sh.lineTo(x + rad, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - rad); sh.lineTo(x, y + rad); sh.quadraticCurveTo(x, y, x + rad, y); return sh;
  }
  const extrude = (shape, d, bev) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10 });

  /* ---- sparkle shader ------------------------------------------------------------------ */
  const SP_FRAG = 'varying vec3 vCol; varying float vA; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p);' +
    ' float cr = max(0.0, 1.0 - abs(p.x) * 9.0) * max(0.0, 1.0 - abs(p.y) * 1.7) + max(0.0, 1.0 - abs(p.y) * 9.0) * max(0.0, 1.0 - abs(p.x) * 1.7);' +
    ' float gl = smoothstep(0.5, 0.0, d); float a = (gl * gl * 0.85 + cr) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vCol, a); }';
  const SP_PAL = [[1, 1, 1], [0.87, 0.96, 1], [0.79, 0.76, 0.96], [0.66, 0.87, 0.96], [0.97, 0.78, 0.86]];

  function build3D(canvas) {
    const M = B.Models, lp = B.env.lowPower;
    const PAL = { cream: 0xFFF8F0, lav: 0xC9C3F5, blue: 0xA9DDF5, ice: 0xDFF4FF, blush: 0xF8C8DC, white: 0xFFFFFF, deep: 0x233F63 };
    const r = M.makeRenderer(canvas), scene = new THREE.Scene(), FOV = 36;
    const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100); cam.position.set(0, 5.4, 12.8); cam.lookAt(0, 3.45, 0);
    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0x8F88D6, 0.62));
    const key = new THREE.DirectionalLight(0xffffff, 0.62); key.position.set(-4, 8, 6); scene.add(key);
    const rimL = new THREE.PointLight(0xC9C3F5, 1.0, 20); rimL.position.set(5, 3, -4); scene.add(rimL);
    const fillL = new THREE.PointLight(0xF8C8DC, 0.45, 18); fillL.position.set(-5, 2, 5); scene.add(fillL);
    const candleLight = new THREE.PointLight(0xDFF4FF, 1.2, 9); scene.add(candleLight);
    const group = new THREE.Group(); scene.add(group);
    const icing = (col, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, roughness: 0.5, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.35, emissive: col, emissiveIntensity: 0.025 }, o || {}));
    const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, roughness: 0.18, metalness: 0.35, clearcoat: 1, emissive: 0xDFF4FF, emissiveIntensity: 0.18 });
    const dummy = new THREE.Object3D(), pop = [];           // pop = things that "pop in" during the entrance
    const reg = function (obj, delay, base) { obj.userData.base = base == null ? 1 : base; pop.push({ obj: obj, delay: delay }); return obj; };
    function ring(geo, mat, n, radius, y, fn) {            // instanced ring of identical pieces
      const m = new THREE.InstancedMesh(geo, mat, n);
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; dummy.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); fn(dummy, a, i); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }
      m.instanceMatrix.needsUpdate = true; return m;
    }

    /* ---- cake stand ---- */
    const standPts = [[0, 0], [1.5, 0], [1.56, 0.07], [1.18, 0.13], [0.5, 0.24], [0.34, 0.32], [0.34, 0.5], [0.9, 0.6], [3.5, 0.63], [3.62, 0.68], [3.62, 0.74], [0, 0.74]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    group.add(new THREE.Mesh(new THREE.LatheGeometry(standPts, 96), new THREE.MeshPhysicalMaterial({ color: 0xDFF4FF, roughness: 0.2, metalness: 0.5, clearcoat: 1, emissive: 0xA9DDF5, emissiveIntensity: 0.18 })));
    const rimTorus = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.045, 10, 120), icing(PAL.lav)); rimTorus.rotation.x = Math.PI / 2; rimTorus.position.y = 0.72; group.add(rimTorus);
    group.add(ring(new THREE.SphereGeometry(0.06, 10, 8), pearlMat, 60, 3.4, 0.78, function () { }));

    /* ---- tiers ---- */
    const TIERS = [
      { r: 2.55, h: 1.25, y: 0.74, body: PAL.cream, drip: PAL.lav, ph: 0.4 },
      { r: 1.85, h: 1.1, y: 2.07, body: 0xB9B0F0, drip: PAL.cream, ph: 1.7 },
      { r: 1.25, h: 0.9, y: 3.25, body: 0x9AD3F0, drip: PAL.cream, ph: 2.9 }
    ];
    const tierGroups = TIERS.map(function (T, i) {
      const g = new THREE.Group(); g.position.y = T.y;
      g.add(new THREE.Mesh(tierGeo(T.r, T.h), icing(T.body)));
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(T.r - 0.04, T.r - 0.04, 0.05, 80), icing(PAL.cream)); cap.position.y = T.h + 0.005; g.add(cap);
      const edge = new THREE.Mesh(new THREE.TorusGeometry(T.r - 0.1, 0.09, 12, 100), icing(PAL.cream)); edge.rotation.x = Math.PI / 2; edge.position.y = T.h - 0.03; g.add(edge);
      const drip = new THREE.Mesh(dripGeo(T.r + 0.015, T.ph), icing(T.drip, { side: THREE.DoubleSide })); drip.position.y = T.h - 0.07; g.add(drip);
      const nShell = Math.round(TAU * T.r / 0.34);             // piped shell border (bottom)
      g.add(ring(new THREE.SphereGeometry(0.13, 12, 10), icing(PAL.cream), nShell, T.r + 0.02, 0.1, function (d, a) { d.rotation.set(0.3, Math.PI / 2 - a, 0, 'YXZ'); d.scale.set(0.9, 0.72, 1.15); }));
      const py = i === 0 ? 0.42 : i === 1 ? T.h * 0.22 : T.h * 0.2;   // pearls
      g.add(ring(new THREE.SphereGeometry(i === 0 ? 0.07 : 0.055, 10, 8), pearlMat, Math.round(TAU * T.r / (i === 0 ? 0.3 : 0.24)), T.r + 0.03, py, function () { }));
      const rosR = T.r - 0.2, nRos = Math.round(TAU * rosR / 0.3);    // piped rosettes on the top edge
      [[0.1, 0], [0.068, 0.045], [0.04, 0.085]].forEach(function (s) { g.add(ring(new THREE.TorusGeometry(s[0], 0.034, 8, 16), icing(PAL.cream), nRos, rosR, T.h + s[1] + 0.02, function (d) { d.rotation.x = Math.PI / 2; })); });
      group.add(g); reg(g, 0.12 + i * 0.28);
      return g;
    });
    const topY = TIERS[2].y + TIERS[2].h + 0.04;

    /* ---- snowflake charms on the middle tier (a nod to the winter theme) ---- */
    const charm = new THREE.MeshBasicMaterial({ map: M.flakeTex('#FFFFFF', 128, '#69BFE8'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), charm); m.position.set(Math.cos(a) * (TIERS[1].r + 0.045), TIERS[1].h * 0.58, Math.sin(a) * (TIERS[1].r + 0.045)); m.rotation.y = Math.PI / 2 - a; tierGroups[1].add(m); }

    /* ---- ribbon + bow on the top tier ---- */
    const ribMat = icing(PAL.lav, { roughness: 0.35 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(TIERS[2].r + 0.035, 0.07, 10, 80), ribMat); band.rotation.x = Math.PI / 2; band.position.y = TIERS[2].h * 0.5; tierGroups[2].add(band);
    const bow = new THREE.Group(); bow.position.set(0, TIERS[2].h * 0.5, TIERS[2].r + 0.08);
    [-1, 1].forEach(function (s) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 24), ribMat); l.position.x = s * 0.2; l.rotation.set(0, s * 0.5, s * 0.55); l.scale.set(1, 1.15, 0.8); bow.add(l); const tl = new THREE.Mesh(M.roundedBox(0.13, 0.4, 0.04, 0.03, 0.02), ribMat); tl.position.set(s * 0.1, -0.28, 0); tl.rotation.z = s * 0.25; bow.add(tl); });
    bow.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), icing(PAL.blush))); tierGroups[2].add(bow);

    /* ---- miniature flowers (blush / lavender / white) ---- */
    function flower(petalCol, s) {
      const f = new THREE.Group(), pm = icing(petalCol, { roughness: 0.45 });
      for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), pm); const a = (k / 5) * TAU; p.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12); p.scale.set(1.1, 0.5, 1.1); f.add(p); }
      f.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), icing(PAL.ice, { emissiveIntensity: 0.3 })));
      const lm = icing(PAL.blue); [-1, 1].forEach(function (q) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), lm); lf.position.set(q * 0.2, -0.03, 0.1); lf.scale.set(1.5, 0.3, 0.7); lf.rotation.y = q * 0.7; f.add(lf); });
      f.scale.setScalar(s); return f;
    }
    const flowers = [], petals = [PAL.blush, PAL.lav, PAL.white];
    function flowerRing(tier, n, radius, s) {
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + tier * 0.4, f = flower(petals[(i + tier) % 3], s); f.position.set(Math.cos(a) * radius, TIERS[tier].h + 0.07, Math.sin(a) * radius); f.rotation.y = rand(0, TAU); f.userData.ph = rand(0, 6); tierGroups[tier].add(f); reg(f, 0.75 + (i / n) * 0.5, s); flowers.push(f); }
    }
    flowerRing(0, lp ? 6 : 9, 2.2, 1.7); flowerRing(1, lp ? 5 : 7, 1.55, 1.45);

    /* ---- candles + flames (live inside the top tier so they appear with it) ---- */
    const nC = clamp((cfg.cake && cfg.cake.candles) || 4, 3, 5), cTex = stripeTex(), fTex = flameTex();
    const coreTex = M.glowTex(255, 255, 255, 1), haloTex = M.glowTex(169, 221, 245, 0.32);
    const candleGroup = new THREE.Group(); candleGroup.position.y = topY - TIERS[2].y; tierGroups[2].add(candleGroup);   // coordinates below are relative to the top of the cake
    for (let i = 0; i < nC; i++) {
      const a = (i / nC) * TAU + 0.5, cx = Math.cos(a) * 0.82, cz = Math.sin(a) * 0.82;
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.7, 18), new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.4, emissive: 0xFFFFFF, emissiveIntensity: 0.08 })); can.position.set(cx, 0.35, cz); candleGroup.add(can);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.07, 14), icing(PAL.blush)); cup.position.set(cx, 0.04, cz); candleGroup.add(cup);
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.09, 6), new THREE.MeshBasicMaterial({ color: PAL.deep })); wick.position.set(cx, 0.74, cz); candleGroup.add(wick);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: fTex, transparent: true, depthWrite: false })); fl.scale.set(0.36, 0.68, 1);
      const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: coreTex, transparent: true, depthWrite: false })); core.scale.set(0.13, 0.24, 1);
      const ha = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); ha.scale.set(1.05, 1.05, 1);
      const fy = 1.12; fl.position.set(cx, fy, cz); core.position.set(cx, fy - 0.07, cz); ha.position.set(cx, fy - 0.03, cz); candleGroup.add(ha, fl, core);
      flames.push({ fl: fl, ha: ha, core: core, x: cx, z: cz, y: fy, lit: 1, ph: rand(0, 10) });
    }
    candleLight.position.set(0, topY + 1.3, 0);

    /* ---- glowing birthday topper ---- */
    const topper = new THREE.Group(); topper.position.y = topY - TIERS[2].y; tierGroups[2].add(topper);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xDCE7F0, metalness: 0.7, roughness: 0.25 })); stick.position.y = 0.75; topper.add(stick);
    const plaque = new THREE.Group(); plaque.position.y = 2.08; plaque.scale.setScalar(1.18); topper.add(plaque);
    const plate = new THREE.Mesh(extrude(roundRectShape(1.86, 0.86, 0.14), 0.08, 0.025), icing(PAL.cream, { emissiveIntensity: 0.2 })); plate.position.z = -0.04; plaque.add(plate);
    const tTex = new THREE.CanvasTexture(topperCanvas('Happy Birthday, Cutie Tae!')); tTex.anisotropy = 4;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.87), new THREE.MeshBasicMaterial({ map: tTex, transparent: true })); face.position.z = 0.072; plaque.add(face);
    const faceB = face.clone(); faceB.rotation.y = Math.PI; faceB.position.z = -0.072; plaque.add(faceB);
    const topStar = new THREE.Mesh(extrude(starShape(0.2, 0.09), 0.05, 0.02), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, emissive: 0xA9DDF5, emissiveIntensity: 0.9, roughness: 0.2 })); topStar.position.set(0, 0.62, -0.03); plaque.add(topStar);
    const tGlow = M.glowSprite(201, 195, 245, 0.8, 3.2); tGlow.position.set(0, 0, -0.1); plaque.add(tGlow);
    reg(topper, 1.7);
    function setTopper(text) { tTex.image = topperCanvas(text); tTex.needsUpdate = true; }

    /* ---- floating hearts & stars (delicate animated decorations) ---- */
    const floaters = [];
    for (let i = 0; i < (lp ? 4 : 6); i++) {
      const m = new THREE.Mesh(extrude(heartShape(0.13), 0.05, 0.025), icing(i % 2 ? PAL.blush : PAL.lav, { emissiveIntensity: 0.18 })); m.userData = { a: (i / 6) * TAU, rad: 3.15 + (i % 2) * 0.3, y: 1.4 + i * 0.52, sp: 0.18 + i * 0.01, ph: rand(0, 6) }; group.add(m); floaters.push(m); reg(m, 1.9 + i * 0.1, 1);
    }
    for (let i = 0; i < (lp ? 3 : 5); i++) {
      const m = new THREE.Mesh(extrude(starShape(0.17, 0.075), 0.05, 0.02), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xDFF4FF : 0xFFFFFF, emissive: 0xA9DDF5, emissiveIntensity: 0.7, roughness: 0.25 }));
      m.add(M.glowSprite(169, 221, 245, 0.55, 1.1)); m.userData = { a: (i / 5) * TAU + 0.6, rad: 3.75, y: 2.3 + i * 0.55, sp: -0.14 - i * 0.01, ph: rand(0, 6) }; group.add(m); floaters.push(m); reg(m, 2.0 + i * 0.1, 1);
    }

    /* ---- soft halo + floor glow (normal blending so they also look right on the light theme) ---- */
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.glowTex(201, 195, 245, 0.7), transparent: true, depthWrite: false, opacity: 0.55 })); halo.scale.set(9.5, 9.5, 1); halo.position.set(0, 3.2, -2.5); scene.add(halo);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), new THREE.MeshBasicMaterial({ map: M.glowTex(169, 221, 245, 0.55), transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.01; scene.add(floor);

    /* ---- butterflies ---- */
    const flies = [];
    [['#B2A8F0', '#EDEAFF'], ['#86CBF0', '#E6F6FF'], ['#F4A9C6', '#FFE9F1']].slice(0, lp ? 2 : 3).forEach(function (cols, i) {
      const g = new THREE.Group(), tex = wingTex(cols[0], cols[1]), geo = new THREE.PlaneGeometry(0.5, 0.5); geo.translate(0.25, 0, 0);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
      const pR = new THREE.Group(), pL = new THREE.Group(), wr = new THREE.Mesh(geo, mat), wl = new THREE.Mesh(geo, mat); wr.rotation.x = -Math.PI / 2; wl.rotation.x = -Math.PI / 2; wl.scale.x = -1; pR.add(wr); pL.add(wl);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: PAL.deep })); body.scale.set(0.8, 0.8, 3); g.add(pR, pL, body);
      g.add(M.glowSprite(223, 244, 255, 0.28, 0.6));
      g.userData = { pR: pR, pL: pL, ph: i * 2.1, rad: 3.5 + i * 0.5, y: 2.0 + i * 1.0, sp: 0.32 + i * 0.07 }; g.scale.setScalar(1.3); scene.add(g); flies.push(g); reg(g, 2.2 + i * 0.2, 1.3);
    });

    /* ---- twinkling sparkles around the cake + a burst system ---- */
    const nT = lp ? 70 : 150, tp = new Float32Array(nT * 3), tc = new Float32Array(nT * 3), ts = new Float32Array(nT), tph = new Float32Array(nT), tsp = new Float32Array(nT);
    for (let i = 0; i < nT; i++) { const a = rand(0, TAU), rad = rand(1.8, 5.4); tp[i * 3] = Math.cos(a) * rad; tp[i * 3 + 1] = rand(0.4, 6); tp[i * 3 + 2] = Math.sin(a) * rad; const c = SP_PAL[(Math.random() * SP_PAL.length) | 0]; tc[i * 3] = c[0]; tc[i * 3 + 1] = c[1]; tc[i * 3 + 2] = c[2]; ts[i] = rand(0.1, 0.26); tph[i] = rand(0, TAU); tsp[i] = rand(0.6, 1.6); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('aCol', new THREE.BufferAttribute(tc, 3)); tg.setAttribute('aSize', new THREE.BufferAttribute(ts, 1)); tg.setAttribute('aPh', new THREE.BufferAttribute(tph, 1)); tg.setAttribute('aSp', new THREE.BufferAttribute(tsp, 1));
    const twMat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uScale: { value: 500 }, uAmt: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aCol; attribute float aSize; attribute float aPh; attribute float aSp; uniform float uTime, uScale, uAmt; varying vec3 vCol; varying float vA;' +
        ' void main(){ vec3 p = position; p.y += sin(uTime * 0.35 + aPh) * 0.25; p.x += sin(uTime * 0.5 + aPh * 2.0) * 0.12; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;' +
        ' float tw = pow(max(0.0, sin(uTime * aSp + aPh)), 3.0); vA = tw * uAmt; vCol = aCol; gl_PointSize = aSize * (0.5 + tw) * uScale / -mv.z; }',
      fragmentShader: SP_FRAG });
    const twinkle = new THREE.Points(tg, twMat); twinkle.frustumCulled = false; group.add(twinkle);

    const CAP = lp ? 150 : 300, bp = new Float32Array(CAP * 3), bc = new Float32Array(CAP * 3), bs = new Float32Array(CAP), ba = new Float32Array(CAP), bv = new Float32Array(CAP * 3), bl = new Float32Array(CAP), bm = new Float32Array(CAP);
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('aCol', new THREE.BufferAttribute(bc, 3)); bg.setAttribute('aSize', new THREE.BufferAttribute(bs, 1)); bg.setAttribute('aA', new THREE.BufferAttribute(ba, 1));
    const bMat = new THREE.ShaderMaterial({ uniforms: { uScale: { value: 500 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aCol; attribute float aSize; attribute float aA; uniform float uScale; varying vec3 vCol; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize * uScale / -mv.z; vCol = aCol; vA = aA; }',
      fragmentShader: SP_FRAG });
    const burstPts = new THREE.Points(bg, bMat); burstPts.frustumCulled = false; scene.add(burstPts); let bi = 0;
    function emit(o, n, speed, up) {
      for (let k = 0; k < n; k++) {
        const i = bi; bi = (bi + 1) % CAP; const th = rand(0, TAU), ph = Math.acos(rand(-0.3, 1)), sp = rand(0.4, 1) * speed;
        bp[i * 3] = o.x; bp[i * 3 + 1] = o.y; bp[i * 3 + 2] = o.z;
        bv[i * 3] = Math.sin(ph) * Math.cos(th) * sp; bv[i * 3 + 1] = Math.cos(ph) * sp * 0.8 + up; bv[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * sp;
        const c = SP_PAL[(Math.random() * SP_PAL.length) | 0]; bc[i * 3] = c[0]; bc[i * 3 + 1] = c[1]; bc[i * 3 + 2] = c[2]; bs[i] = rand(0.12, 0.3); bm[i] = rand(1.1, 2.2); bl[i] = bm[i];
      }
    }
    const hearts = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(extrude(heartShape(0.1), 0.04, 0.02), new THREE.MeshBasicMaterial({ color: i % 2 ? PAL.blush : PAL.lav, transparent: true, opacity: 0 })); m.visible = false; m.userData = { life: 0 }; scene.add(m); hearts.push(m); }

    /* ---- smoke puffs when a candle goes out ---- */
    function addSmoke(f) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.glowTex(255, 255, 255, 0.7), transparent: true, opacity: 0.6, depthWrite: false }));
      sp.position.set(f.x, f.y - 0.1, f.z); sp.scale.set(0.15, 0.15, 1); candleGroup.add(sp);
      U.tween({ duration: 1900, ease: 'outCubic', onUpdate: function (v) { sp.position.y = f.y - 0.1 + v * 1.1; sp.position.x = f.x + Math.sin(v * 5 + f.ph) * 0.08; const s = 0.15 + v * 0.6; sp.scale.set(s, s, 1); sp.material.opacity = 0.6 * (1 - v); },
        onComplete: function () { candleGroup.remove(sp); sp.material.dispose(); } });
    }

    /* ---- state, entrance, interaction ---- */
    const S = { ent: 0, entOn: false, entDone: false, ignited: false, auto: 0, drag: 0, hover: 0, hoverT: 0, glow: 0, cheer: 0, excite: 0, ping: 0, ndc: new THREE.Vector2(), rc: new THREE.Raycaster() };
    const outBack = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2), easeOut = (x) => 1 - Math.pow(1 - x, 3);
    function ignite() { flames.forEach(function (f, i) { U.tween({ from: 0, to: 1, duration: 650, delay: i * 160, ease: 'outCubic', onUpdate: function (v) { f.lit = v; } }); }); }
    function startEntrance() {
      if (B.env.reduced) { S.entDone = true; S.entOn = true; S.ent = 99; S.ignited = true; pop.forEach(function (p) { p.obj.scale.setScalar(p.obj.userData.base); }); return; }
      S.entOn = true; S.ent = 0; S.entDone = false; S.ignited = false; flames.forEach(function (f) { f.lit = 0; });
    }
    function worldTop() { return new THREE.Vector3(0, topY + 2.0, 0).applyMatrix4(group.matrixWorld); }
    function cheer(point) {
      S.cheer = 1; S.excite = 1; S.glow = 1; S.ping = 1;
      emit(point || worldTop(), lp ? 40 : 80, 2.6, 1.2);
      if (B.Sound) B.Sound.play('tick');
    }
    function celebrate() {
      S.cheer = 1.4; S.excite = 1.6; S.ping = 1.5; const o = worldTop();
      emit(o, lp ? 110 : 220, 3.4, 1.6);
      hearts.forEach(function (h, i) { h.visible = true; h.userData = { life: 2.6 + i * 0.12, vx: rand(-1.4, 1.4), vy: rand(1.6, 3.2), vz: rand(-1, 1), spin: rand(-3, 3) }; h.position.set(o.x, o.y - 0.3, o.z); h.material.opacity = 1; h.scale.setScalar(rand(0.8, 1.4)); });
    }
    // pointer: drag to rotate, tap to sparkle, hover to make the candles glow
    let down = null;
    canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, moved: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
    canvas.addEventListener('pointermove', function (e) {
      if (down) { const dx = e.clientX - down.lx; S.drag += dx * 0.012; down.lx = e.clientX; down.moved += Math.abs(dx); }
      if (e.pointerType !== 'touch') S.hoverT = 1;
    });
    canvas.addEventListener('pointerleave', function () { S.hoverT = 0; });
    const end = function (e) {
      if (down && down.moved < 6 && performance.now() - down.t < 450 && e.type === 'pointerup') {
        const rect = canvas.getBoundingClientRect(); S.ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1); S.rc.setFromCamera(S.ndc, cam);
        const hit = S.rc.intersectObjects(group.children, true).find(function (h) { return !h.object.isSprite && !h.object.isPoints && h.object.visible; });
        if (hit) { cheer(hit.point.clone()); if (B.FX) B.FX.sparkle(e.clientX, e.clientY, 26, 0.9, '#DFF4FF'); }
      }
      down = null;
    };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting && !S.entOn) startEntrance(); }, { threshold: 0.35 }).observe(canvas); else startEntrance();

    /* ---- per-frame update ---- */
    const tmp = new THREE.Vector3();
    B.Loop.add({ canvas: canvas, renderer: r, scene: scene, camera: cam,
      update: function (dt, t) {
        const scale = r.domElement.height / (2 * Math.tan(FOV * Math.PI / 360)); twMat.uniforms.uScale.value = scale; bMat.uniforms.uScale.value = scale; twMat.uniforms.uTime.value = t;
        // entrance: tiers rise one by one, decorations pop, candles ignite last
        if (S.entOn && !S.entDone) { S.ent += dt; if (S.ent > 3.3) S.entDone = true; }
        const et = S.entOn ? S.ent : -1, k = clamp(et / 3.1, 0, 1);
        pop.forEach(function (p) { const x = clamp((et - p.delay) / 0.75, 0, 1); p.obj.scale.setScalar(Math.max(0.0001, outBack(x) * p.obj.userData.base)); });
        twMat.uniforms.uAmt.value = clamp((et - 0.9) / 1.2, 0, 1);
        if (S.entOn && !S.ignited && et > 2.3) { S.ignited = true; ignite(); emit(worldTop(), lp ? 40 : 90, 2.4, 1.0); }
        // showcase rotation reveals the cake from every angle; camera drifts gently
        S.auto += dt * 0.3; S.hover += (S.hoverT - S.hover) * 0.08; S.glow *= 0.95; S.cheer *= 0.96; S.excite *= 0.97; S.ping *= 0.94;
        const spin = (1 - easeOut(k)) * TAU * 0.75, bob = Math.sin(t * 1.1) * 0.07;
        group.rotation.y = S.auto + S.drag + Math.sin(t * 0.33) * 0.35 + spin; group.position.y = bob - (1 - easeOut(k)) * 2.6;
        cam.position.set(Math.sin(t * 0.21) * 0.9, 5.4 + Math.sin(t * 0.37) * 0.35, 12.8 - Math.sin(t * 0.21) * 0.3); cam.lookAt(0, 3.45, 0);
        // cheer: the tiers do a tiny "hop" wave
        tierGroups.forEach(function (g, i) { const s = pop[i] ? clamp((et - pop[i].delay) / 0.75, 0, 1) : 1, sc = Math.max(0.0001, outBack(s)), sq = 1 + S.cheer * 0.05 * Math.sin(t * 16 - i * 1.3); g.scale.set(sc * (1 - (sq - 1) * 0.4), sc * sq, sc * (1 - (sq - 1) * 0.4)); });
        // flames: soft flicker, lean when blown, brighter on hover / tap
        let sum = 0; const gl = 1 + S.hover * 0.14 + S.glow * 0.25;
        flames.forEach(function (f, i) {
          const fk = (1 + 0.09 * Math.sin(t * 9 + f.ph) + 0.05 * Math.sin(t * 17 + i * 1.7) + 0.03 * Math.sin(t * 31 + f.ph * 2)) * gl, lean = wind * 0.14 + Math.sin(t * 2.1 + f.ph) * 0.012;
          f.fl.position.set(f.x + lean, f.y + (f.lit - 1) * 0.15, f.z); f.fl.scale.set(0.36 * fk * f.lit, 0.68 * fk * f.lit, 1);
          f.core.position.set(f.x + lean * 0.8, f.y - 0.07 + (f.lit - 1) * 0.12, f.z); f.core.scale.set(0.13 * fk * f.lit, 0.24 * fk * f.lit, 1);
          f.fl.material.opacity = f.lit; f.core.material.opacity = f.lit; f.ha.material.opacity = f.lit * (0.8 + S.hover * 0.25 + S.glow * 0.5); f.ha.scale.setScalar((1.05 + S.glow * 0.3) * (0.95 + 0.05 * Math.sin(t * 7 + f.ph))); sum += f.lit;
        });
        candleLight.position.y = group.position.y + topY + 1.3;
        candleLight.intensity = (flames.length ? sum / flames.length : 0) * (1.2 + Math.sin(t * 11) * 0.1 + S.hover * 0.3 + S.glow * 0.8);
        // topper keeps (mostly) facing the viewer and glows softly
        topper.rotation.y = -(group.rotation.y) * 0.9 + Math.sin(t * 0.8) * 0.12; plaque.rotation.z = Math.sin(t * 1.4) * 0.03; tGlow.material.opacity = 0.55 + Math.sin(t * 2) * 0.12 + S.ping * 0.4; topStar.rotation.y = t * 1.2;
        halo.material.opacity = 0.5 + Math.sin(t * 1.3) * 0.06 + S.ping * 0.25;
        // flowers sway, hearts & stars orbit and bob
        flowers.forEach(function (f) { f.rotation.z = Math.sin(t * 1.4 + f.userData.ph) * 0.07; });
        floaters.forEach(function (m) { const u = m.userData, a = u.a + t * u.sp; m.position.set(Math.cos(a) * u.rad, u.y + Math.sin(t * 1.1 + u.ph) * 0.18, Math.sin(a) * u.rad); m.rotation.y = t * 0.9 + u.ph; m.rotation.z = Math.sin(t * 1.3 + u.ph) * 0.2; });
        // butterflies (world space): lissajous paths, flapping wings, they swirl when excited
        flies.forEach(function (g) {
          const u = g.userData, sp = u.sp * (1 + S.excite * 1.6), a = t * sp + u.ph, rad = u.rad + Math.sin(t * 0.5 + u.ph) * 0.5;
          const pos = function (aa) { return tmp.set(Math.cos(aa) * rad, u.y + Math.sin(aa * 2.1 + u.ph) * 0.55, Math.sin(aa) * rad); };
          g.position.copy(pos(a)); g.lookAt(pos(a + 0.12).clone()); const fl = Math.sin(t * (13 + S.excite * 6) + u.ph) * 0.75 + 0.35; u.pR.rotation.z = fl; u.pL.rotation.z = -fl;
        });
        // sparkle burst particles + heart confetti
        for (let i = 0; i < CAP; i++) {
          if (bl[i] <= 0) { ba[i] = 0; continue; }
          bl[i] -= dt; bv[i * 3 + 1] -= 1.5 * dt; bv[i * 3] *= 0.992; bv[i * 3 + 2] *= 0.992;
          bp[i * 3] += bv[i * 3] * dt; bp[i * 3 + 1] += bv[i * 3 + 1] * dt; bp[i * 3 + 2] += bv[i * 3 + 2] * dt; ba[i] = clamp(bl[i] / bm[i], 0, 1) * (0.6 + 0.4 * Math.sin(t * 30 + i));
        }
        bg.attributes.position.needsUpdate = true; bg.attributes.aA.needsUpdate = true; bg.attributes.aSize.needsUpdate = true; bg.attributes.aCol.needsUpdate = true;
        hearts.forEach(function (h) { const u = h.userData; if (!h.visible) return; u.life -= dt; u.vy -= 1.1 * dt; h.position.x += u.vx * dt; h.position.y += u.vy * dt; h.position.z += u.vz * dt; h.rotation.y += u.spin * dt; h.rotation.z += u.spin * 0.4 * dt; h.material.opacity = clamp(u.life, 0, 1); if (u.life <= 0) h.visible = false; });
      } });
    return { smoke: addSmoke, sparkles: celebrate, topper: setTopper, replay: function () { S.entOn = false; S.entDone = false; S.ignited = false; flames.forEach(function (f) { f.lit = 0; }); }, cheer: cheer };
  }

  function showWish(on) {
    const m = qs('#cake-wish');
    if (on) {
      m.textContent = fmt(cfg.cake.wish || ''); m.classList.add('is-visible');
      if (B.env.gsap && !B.env.reduced) window.gsap.fromTo(m, { autoAlpha: 0, y: 18, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'back.out(1.4)', clearProps: 'transform' });
    } else { m.classList.remove('is-visible'); if (B.env.gsap) window.gsap.set(m, { clearProps: 'all' }); m.textContent = ''; }
  }
  const setLabel = (t) => { qs('#cake-btn-label').textContent = t; };

  function blow() {
    if (busy) return;
    if (out) { relight(); return; }
    busy = true; qs('#cake-btn').disabled = true;
    if (B.Sound) B.Sound.play('blow');
    if (fallback) { qs('#cake-stage').classList.add('is-out'); setTimeout(done, 900); return; }
    U.tween({ duration: flames.length * 260 + 400, ease: 'inOutSine', onUpdate: (v) => { wind = v; } });
    flames.forEach(function (f, i) {
      U.tween({ from: 1, to: 0, duration: 500, delay: 300 + i * 260, ease: 'outCubic', onUpdate: (v) => { f.lit = v; }, onComplete: () => ctl && ctl.smoke(f) });
    });
    setTimeout(done, 300 + (flames.length - 1) * 260 + 500 + 150);
  }
  function done() {
    wind = 0; out = true; busy = false;
    if (ctl) ctl.sparkles();
    const r = qs('#cake-stage').getBoundingClientRect();
    if (B.FX) B.FX.sparkle(r.left + r.width / 2, r.top + r.height * 0.3, 60, 1.2, '#DFF4FF'); if (B.Snow && B.Snow.burstAt) B.Snow.burstAt(r.left + r.width / 2, r.top + r.height * 0.3, 0.45);
    if (B.Sound) B.Sound.play('wish');
    showWish(true); qs('#cake-btn').disabled = false; setLabel(cfg.cake.relight || 'Light the Candles Again');
  }
  function relight() {
    out = false; showWish(false); setLabel(cfg.cake.button || 'Blow Out Candles');
    qs('#cake-stage').classList.remove('is-out');
    flames.forEach(function (f, i) { U.tween({ from: 0, to: 1, duration: 600, delay: i * 140, ease: 'outCubic', onUpdate: (v) => { f.lit = v; } }); });
  }
  /** Language switch: refresh button + wish texts without touching the 3D scene. */
  Cake.relabel = function (config) {
    cfg = config; cfg.cake = cfg.cake || {};
    setLabel(out ? (cfg.cake.relight || 'Light the Candles Again') : (cfg.cake.button || 'Blow Out Candles'));
    if (out) qs('#cake-wish').textContent = fmt(cfg.cake.wish || '');
    if (ctl && ctl.topper) ctl.topper(tr('cake.topper'));
  };
  Cake.reset = function () { if (out || busy) { busy = false; out = false; wind = 0; flames.forEach((f) => { f.lit = 1; }); showWish(false); qs('#cake-stage').classList.remove('is-out'); const b = qs('#cake-btn'); b.disabled = false; setLabel(cfg.cake.button || 'Blow Out Candles'); } if (ctl && ctl.replay) ctl.replay(); };

  Cake.init = function (config) {
    cfg = config; cfg.cake = cfg.cake || {};
    const canvas = qs('#cake-canvas');
    qs('#cake-btn').addEventListener('click', blow);
    if (!B.env.use3D) { fallback = true; canvas.hidden = true; qs('#cake-fallback').hidden = false; return; }
    try { ctl = build3D(canvas); ctl.topper(tr('cake.topper')); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (ctl) ctl.topper(tr('cake.topper')); }); } catch (e) { fallback = true; canvas.hidden = true; qs('#cake-fallback').hidden = false; }
  };
})();
