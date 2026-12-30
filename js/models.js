/* =============================================================================
   models.js (Three.js r128) — procedural 3D characters + a shared render loop.
   BDay.Models: teddy · balloon · frozen gift · snowman · pine · crystal · roundedBox · glowTex
   BDay.Loop:   one rAF loop for every canvas; scenes only render when visible.
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  if (!B.env || !B.env.use3D) { B.Models = null; B.Loop = { add: function () { return null; } }; return; }
  const M = (B.Models = {});
  const C = (M.C = { ice: 0xDFF4FF, frost: 0xA9DDF5, glacier: 0x69BFE8, lav: 0xC9C3F5, snow: 0xFFFFFF, mid: 0x142B4A, deep: 0x233F63, silver: 0xDCE7F0, slate: 0x405D83 });
  const std = (M.std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.02 }, o || {})));
  const sph = (r, mat, x, y, z, sx, sy, sz) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat);
    m.position.set(x || 0, y || 0, z || 0); m.scale.set(sx || 1, sy || 1, sz || 1); return m;
  };

  M.glowTex = function (r, g, b, a) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')');
    gr.addColorStop(0.4, 'rgba(' + r + ',' + g + ',' + b + ',' + a * 0.3 + ')');
    gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  };
  M.glowSprite = function (r, g, b, a, size) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.glowTex(r, g, b, a), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.set(size, size, 1); return s;
  };

  /** Soft rounded box (extruded rounded rectangle). */
  M.roundedBox = function (w, h, d, r, bev) {
    bev = bev || 0.08; w -= 2 * bev; d -= 2 * bev; r = Math.min(r || 0.2, w / 2, d / 2);
    const x = -w / 2, y = -d / 2, s = new THREE.Shape();
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const depth = Math.max(0.001, h - 2 * bev);
    const g = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.translate(0, -depth / 2, 0);
    return g;
  };

  /* ---- snowflake drawn on a canvas (gift lid symbol, cake band) -------------- */
  M.flakeTex = function (color, size, glow) {
    const c = document.createElement('canvas'); c.width = c.height = size || 256;
    const x = c.getContext('2d'), h = c.width / 2; x.translate(h, h); x.lineCap = 'round';
    if (glow) { x.shadowColor = glow; x.shadowBlur = c.width * 0.07; }
    x.strokeStyle = color; x.lineWidth = c.width * 0.035;
    for (let i = 0; i < 6; i++) {
      x.save(); x.rotate((i * Math.PI) / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -h * 0.86);
      [[0.35, 0.22], [0.58, 0.28]].forEach(function (b) { x.moveTo(0, -h * b[0]); x.lineTo(-h * b[1], -h * (b[0] + b[1])); x.moveTo(0, -h * b[0]); x.lineTo(h * b[1], -h * (b[0] + b[1])); });
      x.stroke(); x.restore();
    }
    const t = new THREE.CanvasTexture(c); return t;
  };

  /* ---- teddy bear with a blue scarf and a winter hat ---------------------------- */
  M.teddy = function () {
    const g = new THREE.Group();
    const fur = std(C.silver, { roughness: 0.9 }), light = std(C.snow, { roughness: 0.9 }), lav = std(C.lav, { roughness: 0.8 }), dark = std(C.mid, { roughness: 0.3 }), scarf = std(C.glacier, { roughness: 0.85 }), snow = std(C.snow, { roughness: 0.95 });
    g.add(sph(1, fur, 0, 0, 0, 1, 1.08, 0.92));
    g.add(sph(0.62, light, 0, -0.05, 0.72, 1, 1.05, 0.5));
    const head = new THREE.Group(); head.position.set(0, 1.62, 0.05); g.add(head);
    head.add(sph(0.86, fur));
    head.add(sph(0.36, light, 0, -0.26, 0.7, 1, 0.82, 0.82));
    head.add(sph(0.12, dark, 0, -0.1, 1.02, 1.2, 0.85, 0.9));
    head.add(sph(0.095, dark, -0.31, 0.14, 0.78)); head.add(sph(0.095, dark, 0.31, 0.14, 0.78));
    head.add(sph(0.028, light, -0.28, 0.18, 0.86)); head.add(sph(0.028, light, 0.34, 0.18, 0.86));
    head.add(sph(0.14, lav, -0.5, -0.12, 0.62, 1, 0.6, 0.4)); head.add(sph(0.14, lav, 0.5, -0.12, 0.62, 1, 0.6, 0.4));
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.017, 6, 16, Math.PI), dark);
    smile.position.set(0, -0.3, 0.98); smile.rotation.z = Math.PI; head.add(smile);
    [-1, 1].forEach(function (s) { head.add(sph(0.3, fur, s * 0.72, 0.58, -0.05)); head.add(sph(0.17, lav, s * 0.72, 0.58, 0.12, 1, 1, 0.5)); });
    // winter hat: dome + cuff + pom-pom
    const hat = new THREE.Group(); hat.position.set(0, 0.52, 0); hat.rotation.x = -0.12; head.add(hat);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.8, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), scarf); dome.scale.set(1, 0.95, 1); hat.add(dome);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.14, 12, 40), snow); cuff.rotation.x = Math.PI / 2; cuff.scale.set(1, 1, 1.1); hat.add(cuff);
    hat.add(sph(0.2, snow, 0, 0.82, 0));
    // scarf around the neck + hanging tail
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.2, 14, 40), scarf); sc.rotation.x = Math.PI / 2; sc.position.set(0, 0.78, 0.05); sc.scale.set(1, 1.05, 1); g.add(sc);
    const tail = new THREE.Mesh(M.roundedBox(0.34, 0.9, 0.16, 0.06, 0.04), scarf); tail.position.set(0.42, 0.28, 0.82); tail.rotation.z = -0.12; g.add(tail);
    const stripe = new THREE.Mesh(M.roundedBox(0.36, 0.1, 0.18, 0.04, 0.03), snow); stripe.position.set(0.42, 0.12, 0.83); stripe.rotation.z = -0.12; g.add(stripe);
    function arm(side) {
      const p = new THREE.Group(); p.position.set(side * 0.98, 0.45, 0.1);
      p.add(sph(0.3, fur, 0, -0.38, 0, 1, 1.6, 1)); p.add(sph(0.22, lav, 0, -0.8, 0.12, 1, 1, 0.8));
      p.rotation.z = side * 0.35; g.add(p); return p;
    }
    const armL = arm(-1), armR = arm(1);
    [-1, 1].forEach(function (s) { g.add(sph(0.4, fur, s * 0.62, -0.88, 0.58, 1, 0.95, 1.2)); g.add(sph(0.22, lav, s * 0.62, -0.88, 1.0, 1, 1, 0.3)); });
    return { group: g, head: head, armL: armL, armR: armR };
  };

  /* ---- balloon -------------------------------------------------------------------- */
  M.balloon = function (color, stringTo) {
    const g = new THREE.Group();
    g.add(sph(0.62, std(color, { roughness: 0.22, metalness: 0.08 }), 0, 0, 0, 1, 1.22, 1));
    const hl = sph(0.13, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), -0.26, 0.4, 0.46, 0.8, 1.4, 0.4); hl.rotation.z = 0.4; g.add(hl);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 10), std(color, { roughness: 0.3 })); knot.position.y = -0.78; knot.rotation.z = Math.PI; g.add(knot);
    const end = stringTo || { x: 0, y: -3.2, z: 0 }, pts = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector3(end.x * t + Math.sin(t * 6) * 0.06, -0.86 + (end.y + 0.86) * t, end.z * t)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: C.snow })));
    return g;
  };

  /* ---- frozen gift box: icy wrapping, white ribbon, glowing snowflake ----------------- */
  M.gift = function () {
    const g = new THREE.Group();
    const body = std(C.glacier, { roughness: 0.25, metalness: 0.15, emissive: C.glacier, emissiveIntensity: 0.12 }), lidM = std(C.frost, { roughness: 0.25, metalness: 0.15, emissive: C.frost, emissiveIntensity: 0.12 }), rib = std(C.snow, { roughness: 0.4 }), inner = std(C.mid, { roughness: 0.9 });
    g.add(new THREE.Mesh(M.roundedBox(2, 1.5, 2, 0.18, 0.07), body));
    const cavity = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 1.7), inner); cavity.position.y = 0.72; g.add(cavity);
    const glow = M.glowSprite(223, 244, 255, 1, 3.2); glow.position.set(0, 0.85, 0); glow.material.opacity = 0; g.add(glow);
    const bands = new THREE.Group(); g.add(bands);
    bands.add(new THREE.Mesh(M.roundedBox(0.42, 1.52, 2.04, 0.05, 0.03), rib), new THREE.Mesh(M.roundedBox(2.04, 1.52, 0.42, 0.05, 0.03), rib));
    const pivot = new THREE.Group(); pivot.position.set(0, 0.75, -1.05); g.add(pivot);
    const lid = new THREE.Group(); lid.position.set(0, 0.2, 1.05); pivot.add(lid);
    lid.add(new THREE.Mesh(M.roundedBox(2.3, 0.46, 2.3, 0.2, 0.07), lidM));
    const lidBands = new THREE.Group(); lidBands.add(new THREE.Mesh(M.roundedBox(0.44, 0.48, 2.32, 0.05, 0.03), rib), new THREE.Mesh(M.roundedBox(2.32, 0.48, 0.44, 0.05, 0.03), rib)); lid.add(lidBands);
    const bow = new THREE.Group(); bow.position.y = 0.34; lid.add(bow);
    [-1, 1].forEach(function (s) { const loop = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 12, 24), rib); loop.position.x = s * 0.32; loop.rotation.set(Math.PI / 2.6, s * 0.5, s * 0.2); loop.scale.set(1, 1.2, 1); bow.add(loop); });
    bow.add(sph(0.17, rib, 0, 0.02, 0));
    // glowing snowflake symbol floating on the lid
    const sym = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.flakeTex('#FFFFFF', 256, '#69BFE8'), transparent: true, depthWrite: false })); sym.scale.set(1.15, 1.15, 1); sym.position.set(0, 1.0, 0.05); lid.add(sym);
    const symGlow = M.glowSprite(169, 221, 245, 0.9, 2.2); symGlow.position.copy(sym.position); symGlow.position.z -= 0.02; lid.add(symGlow);
    return { group: g, pivot: pivot, lid: lid, lidBands: lidBands, bands: bands, bow: bow, glow: glow, symbol: sym };
  };

  /* ---- snowman ---------------------------------------------------------------------------- */
  M.snowman = function () {
    const g = new THREE.Group(), snow = std(C.snow, { roughness: 0.95 }), dark = std(C.mid, { roughness: 0.4 }), ice = std(C.glacier, { roughness: 0.6 }), lav = std(C.lav, { roughness: 0.8 });
    g.add(sph(0.95, snow, 0, 0, 0)); g.add(sph(0.7, snow, 0, 1.2, 0)); const head = sph(0.52, snow, 0, 2.1, 0); g.add(head);
    g.add(sph(0.07, dark, -0.18, 2.2, 0.46)); g.add(sph(0.07, dark, 0.18, 2.2, 0.46));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 10), ice); nose.rotation.x = Math.PI / 2; nose.position.set(0, 2.08, 0.6); g.add(nose);
    for (let i = 0; i < 3; i++) g.add(sph(0.07, dark, 0, 0.9 - i * 0.42, 0.66 + (i === 0 ? 0.05 : 0.18)));
    const hat = new THREE.Group(); hat.position.y = 2.5; g.add(hat); hat.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.5, 20), std(C.deep, { roughness: 0.5 })));
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 24), std(C.deep, { roughness: 0.5 })); brim.position.y = -0.25; hat.add(brim);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.12, 20), lav); band.position.y = -0.12; hat.add(band);
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 10, 28), ice); sc.rotation.x = Math.PI / 2; sc.position.y = 1.78; g.add(sc);
    [-1, 1].forEach(function (s) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.1, 6), dark); a.position.set(s * 0.95, 1.35, 0); a.rotation.z = s * -1.0; g.add(a); });
    return { group: g, head: head };
  };

  /* ---- snow-covered pine ------------------------------------------------------------------- */
  M.pine = function () {
    const g = new THREE.Group(), pine = std(C.deep, { roughness: 0.9 }), snow = std(C.snow, { roughness: 0.95 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.7, 8), std(C.mid)); trunk.position.y = 0.35; g.add(trunk);
    for (let i = 0; i < 4; i++) {
      const r = 1.25 - i * 0.26, h = 1.25, y = 0.8 + i * 0.78;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), pine); cone.position.y = y + h / 2 - 0.2; g.add(cone);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.78, h * 0.62, 14), snow); cap.position.y = y + h * 0.78 - 0.2; g.add(cap);
    }
    return g;
  };

  /* ---- floating ice crystal -------------------------------------------------------------------- */
  M.crystal = function (color) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), std(color || C.frost, { roughness: 0.1, metalness: 0.3, emissive: color || C.glacier, emissiveIntensity: 0.55, transparent: true, opacity: 0.92 }));
    m.scale.set(0.7, 1.2, 0.7);
    const gl = M.glowSprite(169, 221, 245, 0.4, 1.25); m.add(gl); return m;
  };

  M.lights = function (scene) {
    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xA9DDF5, 0.65));
    const d = new THREE.DirectionalLight(0xffffff, 0.55); d.position.set(3, 6, 6); scene.add(d);
    const f = new THREE.PointLight(0xC9C3F5, 0.4, 30); f.position.set(-5, 2, 5); scene.add(f);
  };

  /* ---- shared render loop ------------------------------------------------------ */
  const items = []; let running = false, last = 0, time = 0;
  B.Loop = {
    /** opts: {canvas, renderer, scene, camera, update(dt,t), resize(w,h), alwaysOn} */
    add: function (o) {
      o.visible = !!o.alwaysOn || !('IntersectionObserver' in window);
      if (!o.alwaysOn && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { o.visible = en[0].isIntersecting; if (o.visible) o.fit(); }, { threshold: 0 }).observe(o.canvas);
      }
      o.fit = function () {
        const w = o.canvas.clientWidth, h = o.canvas.clientHeight;
        if (!w || !h) return;
        o.renderer.setSize(w, h, false); o.camera.aspect = w / h; o.camera.updateProjectionMatrix();
        if (o.resize) o.resize(w, h);
      };
      o.fit(); window.addEventListener('resize', o.fit);
      items.push(o);
      if (!running) { running = true; requestAnimationFrame(tick); }
      return o;
    },
    time: function () { return time; }
  };
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (document.hidden) return;
    if (!B.env.reduced) time += dt;
    for (let i = 0; i < items.length; i++) {
      const o = items[i];
      if (!o.visible || o.hidden) continue;
      if (o.update) o.update(B.env.reduced ? 0 : dt, time);
      o.renderer.render(o.scene, o.camera);
    }
  }
  M.makeRenderer = function (canvas, alpha) {
    const r = new THREE.WebGLRenderer({ canvas: canvas, antialias: !B.env.lowPower, alpha: alpha !== false });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, B.env.lowPower ? 1.5 : 2)); r.setClearColor(0x000000, 0);
    r.outputEncoding = THREE.sRGBEncoding;
    return r;
  };
})();
