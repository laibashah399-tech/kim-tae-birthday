/* =============================================================================
   galaxy.js — the 3D winter worlds built from models.js
   • Hero    : teddy in a blue scarf & hat holding balloons, a snowman, ice crystals
   • Surprise: the magical environment around the 3D memory book (glow, crystals, sparkles)
   • Finale  : waving teddy + snowman + snowy pines on an illuminated icy platform
   Each scene registers with BDay.Loop and only renders while visible.
   (The opening snow explosion lives in snow.js.)
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const G = (B.Galaxy = { ready: false });
  const pointer = (B.pointer = { x: 0, y: 0, sx: 0, sy: 0 });
  window.addEventListener('pointermove', function (e) {
    if (B.env.coarse || B.env.reduced) return;
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2; pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  if (!B.env.use3D || !B.Models) return;
  const M = B.Models, C = M.C, U = B.util, TAU = Math.PI * 2;
  const visH = (fov, z) => 2 * Math.tan((fov * Math.PI) / 360) * z;

  /* ======================================================================== */
  /* HERO                                                                      */
  /* ======================================================================== */
  G.hero = function (canvas) {
    const r = M.makeRenderer(canvas), scene = new THREE.Scene(), FOV = 32, Z = 16;
    const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80); cam.position.set(0, 0, Z);
    M.lights(scene);
    const rig = new THREE.Group(); scene.add(rig);
    const bear = M.teddy(); rig.add(bear.group);
    const hand = { x: 1.15, y: 0.1, z: 0.4 };
    const bl = [[C.glacier, -0.1, 3.5, 0.1], [C.lav, -1.15, 3.0, -0.3], [C.frost, 1.2, 3.1, -0.2]].map(function (b) {
      const g = M.balloon(b[0], { x: hand.x - b[1], y: hand.y - b[2], z: hand.z - b[3] }); g.position.set(b[1], b[2], b[3]); g.userData.base = b; rig.add(g); return g;
    });
    bear.armR.rotation.z = 2.2;
    const man = M.snowman(); man.group.scale.setScalar(0.62); scene.add(man.group);
    const crystals = [0, 1, 2, 3].map(function (i) { const c = M.crystal(i % 2 ? C.lav : C.frost); scene.add(c); c.userData.i = i; return c; });
    let vw = 8, vh = 9, compact = false;
    B.Loop.add({ canvas: canvas, renderer: r, scene: scene, camera: cam,
      resize: function (w, h) {
        vh = visH(FOV, Z); vw = vh * (w / h); compact = w / h < 1.15;
        if (!compact) { rig.scale.setScalar(0.92); rig.position.set(vw * 0.27, -vh * 0.2, 0); man.group.position.set(vw * 0.06, -vh * 0.33, -2.5); man.group.scale.setScalar(0.62); }
        else { rig.scale.setScalar(U.clamp(vw * 0.16, 0.4, 0.62)); rig.position.set(vw * 0.06, -vh * 0.33, 0); man.group.position.set(-vw * 0.3, -vh * 0.4, -2); man.group.scale.setScalar(U.clamp(vw * 0.13, 0.3, 0.5)); }
        crystals.forEach(function (c, i) { const a = [[0.28, 0.4], [0.1, 0.3], [0.45, 0.02], [-0.04, 0.12]][i]; c.position.set(vw * a[0], vh * a[1], -3 - i); c.scale.setScalar(compact ? 0.7 : 1.1); });
      },
      update: function (dt, t) {
        pointer.sx += (pointer.x - pointer.sx) * 0.05; pointer.sy += (pointer.y - pointer.sy) * 0.05;
        bear.group.position.y = Math.sin(t * 1.3) * 0.16; bear.group.rotation.y = pointer.sx * 0.35 - 0.1;
        bear.head.rotation.y = pointer.sx * 0.3; bear.head.rotation.x = pointer.sy * 0.15; bear.armR.rotation.z = 2.2 + Math.sin(t * 1.6) * 0.06;
        bl.forEach(function (b, i) { b.position.y = b.userData.base[2] + Math.sin(t * 0.9 + i * 1.7) * 0.22 + 0.2; b.rotation.z = Math.sin(t * 0.8 + i) * 0.06; });
        man.head.rotation.z = Math.sin(t * 1.1) * 0.08; man.group.rotation.y = 0.3 + pointer.sx * 0.2;
        crystals.forEach(function (c, i) { c.rotation.y += dt * (0.5 + i * 0.1); c.position.y += Math.sin(t * 1.2 + i * 2) * 0.004; });
      } });
    return {};
  };

  /* ======================================================================== */
  /* SURPRISE (section 08) — the magical environment around the memory book     */
  /* ======================================================================== */
  G.bookEnv = function (canvas) {
    const r = M.makeRenderer(canvas), scene = new THREE.Scene(), FOV = 35, Z = 13;
    const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60); cam.position.set(0, 0.6, Z); cam.lookAt(0, -0.3, 0);
    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0x405D83, 0.7));
    const d = new THREE.DirectionalLight(0xffffff, 0.6); d.position.set(3, 6, 6); scene.add(d);
    const rim = new THREE.PointLight(0xC9C3F5, 1.1, 24); rim.position.set(-5, 3, 4); scene.add(rim);
    const glowL = new THREE.PointLight(0xA9DDF5, 1.2, 14); glowL.position.set(0, 2, 3); scene.add(glowL);
    const floor = M.glowSprite(169, 221, 245, 0.55, 12); floor.scale.set(13, 3, 1); floor.position.set(0, -3.1, -1); scene.add(floor);
    const ring = { material: { opacity: 1 } };
    const halo = M.glowSprite(169, 221, 245, 0.75, 14); halo.position.set(0, -0.2, -2); scene.add(halo);
    const crystals = [0, 1, 2, 3, 4].map(function (i) { const c = M.crystal(i % 2 ? C.lav : C.frost); c.userData.a = (i / 5) * TAU; c.userData.r = 5.2 + (i % 2) * 0.8; scene.add(c); return c; });
    const n = B.env.lowPower ? 70 : 150, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = U.rand(-7, 7); pos[i * 3 + 1] = U.rand(-3.5, 4.5); pos[i * 3 + 2] = U.rand(-3, 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const sparks = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, map: M.glowTex(255, 255, 255, 1), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(sparks);
    let pulse = 0, vw = 8;
    const api = { pulse: function () { pulse = 1; } };
    B.Loop.add({ canvas: canvas, renderer: r, scene: scene, camera: cam,
      resize: function (w, h) { vw = visH(FOV, Z) * (w / h); crystals.forEach(function (c) { c.scale.setScalar(w < 700 ? 0.8 : 1.2); }); },
      update: function (dt, t) {
        pulse *= 0.96; pointer.sx += (pointer.x - pointer.sx) * 0.05; cam.position.x = pointer.sx * 0.5;
        glowL.intensity = 1.2 + pulse * 3; halo.material.opacity = 0.65 + pulse * 0.35 + Math.sin(t * 1.4) * 0.06; ring.material.opacity = 1;
        crystals.forEach(function (c, i) { const a = c.userData.a + t * 0.12; c.position.set(Math.cos(a) * Math.min(c.userData.r, vw * 0.46), Math.sin(a * 1.3) * 1.6 + 0.3, Math.sin(a) * 1.4 - 1.5); c.rotation.y += dt * 0.7; });
        const arr = sparks.geometry.attributes.position.array; for (let i = 0; i < n; i++) { arr[i * 3 + 1] += dt * (0.12 + (i % 5) * 0.03); if (arr[i * 3 + 1] > 4.5) arr[i * 3 + 1] = -3.5; }
        sparks.geometry.attributes.position.needsUpdate = true;
      } });
    B.bookEnv = api; return api;
  };

  /* ======================================================================== */
  /* FINALE (section 09)                                                       */
  /* ======================================================================== */
  G.finale = function (canvas) {
    const r = M.makeRenderer(canvas), scene = new THREE.Scene(), FOV = 35, Z = 13;
    const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80); cam.position.set(0, 0, Z);
    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0x405D83, 0.75));
    const d = new THREE.DirectionalLight(0xffffff, 0.7); d.position.set(3, 6, 6); scene.add(d);
    const rim = new THREE.PointLight(0xC9C3F5, 1, 25); rim.position.set(4, 2, 5); scene.add(rim);
    const spot = new THREE.PointLight(0xA9DDF5, 1.5, 9); spot.position.set(0, 0, 3); scene.add(spot);
    const stage = new THREE.Group(); scene.add(stage);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.2, 0.25, 48), M.std(C.ice, { emissive: C.frost, emissiveIntensity: 0.3, roughness: 0.2, metalness: 0.2 })); plat.position.y = -1.85; stage.add(plat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.05, 8, 64), new THREE.MeshBasicMaterial({ color: C.glacier })); ring.rotation.x = Math.PI / 2; ring.position.y = -1.7; stage.add(ring);
    const glow = M.glowSprite(169, 221, 245, 0.8, 7); glow.position.set(0, -1.7, -0.5); stage.add(glow);
    const bear = M.teddy(); stage.add(bear.group); bear.armL.rotation.z = -0.4;
    const man = M.snowman(); man.group.scale.setScalar(0.5); man.group.position.set(2.9, -1.7, -0.6); stage.add(man.group);
    const pines = [0, 1, 2].map(function (i) { const p = M.pine(); scene.add(p); p.userData.i = i; return p; });
    const cry = [0, 1, 2].map(function (i) { const c = M.crystal(i % 2 ? C.lav : C.frost); scene.add(c); return c; });
    let vw = 10, vh = 9;
    B.Loop.add({ canvas: canvas, renderer: r, scene: scene, camera: cam,
      resize: function (w, h) {
        vh = visH(FOV, Z); vw = vh * (w / h); const small = w / h < 1;
        stage.scale.setScalar(small ? Math.min(0.55, vw / 8) : 0.78);
        stage.position.set(small ? -vw * 0.14 : -vw * 0.34, small ? -vh * 0.3 : -vh * 0.18, 0);
        const ps = small ? 0.5 : 0.85;
        [[vw * 0.44, -vh * 0.34, -1], [vw * 0.34, -vh * 0.4, -3], [-vw * 0.46, -vh * 0.4, -4]].forEach(function (p, i) { pines[i].position.set(p[0], p[1], p[2]); pines[i].scale.setScalar(ps * (i === 1 ? 0.8 : 1)); });
        cry.forEach(function (c, i) { c.position.set([vw * 0.4, -vw * 0.43, vw * 0.44][i], [vh * 0.3, vh * 0.34, vh * 0.04][i], -5); c.scale.setScalar(small ? 0.8 : 1.3); });
      },
      update: function (dt, t) {
        bear.group.position.y = Math.sin(t * 1.4) * 0.08; bear.group.rotation.y = 0.35 + pointer.sx * 0.15;
        bear.armR.rotation.z = 2.4 + Math.sin(t * 6) * 0.3;
        bear.head.rotation.z = Math.sin(t * 1.5) * 0.05; glow.material.opacity = 0.6 + Math.sin(t * 2) * 0.12; man.head.rotation.z = Math.sin(t * 1.1) * 0.08;
        cry.forEach(function (c, i) { c.rotation.y += dt * 0.6; c.position.y += Math.sin(t * 1.2 + i * 2) * 0.004; });
      } });
    return {};
  };
  G.ready = true;
})();
