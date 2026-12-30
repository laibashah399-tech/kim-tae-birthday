/* =============================================================================
   snow.js (Three.js r128) — the winter atmosphere, drawn on ONE full-screen canvas
   • Three depth layers of snow (distant specks · medium flakes · large foreground
     flakes) animated on the GPU, with depth-of-field softness, wind sway and
     occasional swirling gusts.
   • The opening: a glowing snowflake ornament, 3-2-1 pulses and the SNOW BURST —
     hundreds of 3D flakes exploding outward, spiralling in a vortex and rushing
     past the camera, with a light burst and a cinematic camera move.
   • Snow.burstAt(x, y) — small bursts used when the memory book opens.
   Intro-only objects are disposed when the burst is finished.
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const U = B.util;
  const Snow = (B.Snow = { ready: false });
  if (!B.env.use3D || !B.Models) return;
  const M = B.Models, TAU = Math.PI * 2;
  const FOV = 50, CAMZ = 10;

  let renderer, scene, camera, canvas, raf = 0, last = 0, layers = [], burst = null, puff = null, orn = null, introLights = [], flash = null, gustTimer = 0;
  const S = { time: 0, alpha: 0.7, dark: 1, gust: 0, mx: 0, my: 0, cx: 0, cy: 0, roll: 0, dolly: 0, fovAdd: 0, tan: Math.tan(FOV * Math.PI / 360), aspect: 1, wind: 0.12, h: 1 };

  /* ---------------------------------------------------------------- shaders */
  const FLAKE_FRAG = [
    'uniform float uAlpha, uStar, uDark; varying float vBlur; varying float vSpin; varying vec3 vCol; varying float vShimmer;',
    'void main(){',
    '  vec2 p = gl_PointCoord - 0.5; float d = length(p) * 2.0; float a = atan(p.y, p.x) + vSpin;',
    '  float k = abs(cos(3.0 * a));',
    '  float rad = mix(1.0, 0.5 + 0.5 * k, uStar * (1.0 - vBlur * 0.85));',
    '  float soft = mix(0.22, 0.95, vBlur);',
    '  float m = 1.0 - smoothstep(rad * (1.0 - soft), rad, d);',
    '  vec3 edge = mix(vec3(0.41, 0.75, 0.91), vec3(0.87, 0.96, 1.0), uDark);',
    '  vec3 col = mix(edge, vCol, 1.0 - smoothstep(0.15, 1.0, d));',
    '  float alpha = m * uAlpha * mix(0.95, 0.5, vBlur) * vShimmer;',
    '  if (alpha < 0.01) discard;',
    '  gl_FragColor = vec4(col, alpha);',
    '}'
  ].join('\n');

  const AMBIENT_VERT = [
    'attribute vec4 aSeed; attribute float aSize;',
    'uniform float uTime, uTan, uAspect, uCamZ, uScale, uSpeed, uSway, uWind, uSwirl, uFocus, uRange;',
    'varying float vBlur; varying float vSpin; varying vec3 vCol; varying float vShimmer;',
    'void main(){',
    '  float dz = uCamZ - aSeed.z; float halfH = uTan * dz; float halfW = halfH * uAspect; float ph = aSeed.w;',
    '  float y = aSeed.y * halfH - uTime * uSpeed * (0.65 + ph * 0.7); y = mod(y + halfH, 2.0 * halfH) - halfH;',
    '  float x = aSeed.x * halfW + sin(uTime * (0.35 + ph * 0.6) + ph * 40.0) * uSway * (0.6 + ph) + uTime * uWind;',
    '  x = mod(x + halfW, 2.0 * halfW) - halfW;',
    '  vec2 c = vec2(x, y); float r = length(c) / halfH; float sw = uSwirl * smoothstep(1.5, 0.0, r);',
    '  float ca = cos(sw * 2.4), sa = sin(sw * 2.4); c = vec2(c.x * ca - c.y * sa, c.x * sa + c.y * ca);',
    '  vec4 mv = modelViewMatrix * vec4(c, aSeed.z, 1.0); gl_Position = projectionMatrix * mv;',
    '  gl_PointSize = max(1.0, aSize * uScale / dz);',
    '  vBlur = clamp(abs(dz - uFocus) / uRange, 0.0, 1.0); vSpin = ph * 6.283 + uTime * (ph - 0.5) * 0.6;',
    '  vCol = vec3(1.0); vShimmer = 0.65 + 0.35 * sin(uTime * (0.8 + ph) + ph * 30.0);',
    '}'
  ].join('\n');

  const BURST_VERT = [
    'attribute vec3 aDir; attribute vec4 aP; attribute vec3 aCol;',
    'uniform float uT, uPower, uScale, uFocus, uRange, uSettle, uFadeAll; uniform vec3 uOrigin;',
    'varying float vBlur; varying float vSpin; varying vec3 vCol; varying float vShimmer;',
    'void main(){',
    '  float t = uT; float sp = aP.x * uPower; float e = 1.0 - exp(-t * 2.3);',
    '  vec3 p = aDir * sp * e * 7.5;',
    '  float rr = length(p.xy); float ang = aP.w * t * (2.0 / (0.7 + rr * 0.22));',
    '  float ca = cos(ang), sa = sin(ang); p.xy = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);',
    '  p.z += max(aDir.z, 0.0) * t * sp * 2.8;',
    '  p.y -= max(0.0, t - 1.1) * uSettle * (0.5 + aP.z * 0.8);',
    '  p += uOrigin;',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;',
    '  float dz = max(0.35, -mv.z); gl_PointSize = min(240.0, aP.y * uScale / dz);',
    '  vBlur = clamp(abs(dz - uFocus) / uRange, 0.0, 1.0); vSpin = aP.z * 6.283 + t * aP.w; vCol = aCol; vShimmer = uFadeAll;',
    '}'
  ].join('\n');

  /* ---------------------------------------------------------------- ambient layers */
  function makeLayer(o) {
    const n = Math.round(o.count * (B.env.lowPower ? 0.42 : 1)), seed = new Float32Array(n * 4), size = new Float32Array(n), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      seed[i * 4] = Math.random() * 2 - 1; seed[i * 4 + 1] = Math.random() * 2 - 1; seed[i * 4 + 2] = U.lerp(o.zMin, o.zMax, Math.random()); seed[i * 4 + 3] = Math.random();
      size[i] = U.lerp(o.sMin, o.sMax, Math.random());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4)); g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const uniforms = {
      uTime: { value: 0 }, uTan: { value: S.tan }, uAspect: { value: 1 }, uCamZ: { value: CAMZ }, uScale: { value: 500 }, uSpeed: { value: o.speed }, uSway: { value: o.sway },
      uWind: { value: S.wind }, uSwirl: { value: 0 }, uFocus: { value: CAMZ }, uRange: { value: o.range || 9 }, uAlpha: { value: o.alpha }, uStar: { value: o.star }, uDark: { value: 1 }
    };
    const mat = new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: AMBIENT_VERT, fragmentShader: FLAKE_FRAG, transparent: true, depthWrite: false, depthTest: false });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = o.order || 0; scene.add(pts);
    return { pts: pts, u: uniforms, base: o.alpha };
  }

  /* ---------------------------------------------------------------- burst systems */
  const PAL = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [0.87, 0.96, 1], [0.87, 0.96, 1], [0.66, 0.87, 0.96], [0.41, 0.75, 0.91], [0.79, 0.76, 0.96]];
  function makeBurst(count, sMin, sMax, star) {
    const n = Math.round(count * (B.env.lowPower ? 0.5 : 1)), pos = new Float32Array(n * 3), dir = new Float32Array(n * 3), P = new Float32Array(n * 4), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0, z = 0, l = 0;
      do { x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; z = Math.random() * 2 - 1; l = x * x + y * y + z * z; } while (l > 1 || l < 0.02);
      l = Math.sqrt(l); dir[i * 3] = x / l; dir[i * 3 + 1] = y / l; dir[i * 3 + 2] = z / l * 0.9 + 0.15;
      P[i * 4] = 0.35 + Math.pow(Math.random(), 0.7) * 0.65; P[i * 4 + 1] = sMin + Math.pow(Math.random(), 2.2) * (sMax - sMin); P[i * 4 + 2] = Math.random(); P[i * 4 + 3] = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 1.2);
      const c = PAL[(Math.random() * PAL.length) | 0]; col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3)); g.setAttribute('aP', new THREE.BufferAttribute(P, 4)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    const u = { uT: { value: 0 }, uPower: { value: 1 }, uScale: { value: 500 }, uFocus: { value: CAMZ }, uRange: { value: 10 }, uSettle: { value: 1 }, uFadeAll: { value: 1 }, uOrigin: { value: new THREE.Vector3() }, uAlpha: { value: 1 }, uStar: { value: star }, uDark: { value: 1 } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: BURST_VERT, fragmentShader: FLAKE_FRAG, transparent: true, depthWrite: false, depthTest: false });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 5; pts.visible = false; scene.add(pts);
    return { pts: pts, u: u, age: 0, dur: 0, active: false };
  }
  function fire(b, o) {
    b.u.uT.value = 0; b.age = 0; b.dur = o.dur; b.u.uPower.value = o.power; b.u.uSettle.value = o.settle == null ? 1 : o.settle; b.u.uOrigin.value.set(o.x || 0, o.y || 0, o.z || 0); b.u.uDark.value = o.dark == null ? S.dark : o.dark; b.pts.visible = true; b.active = true;
  }
  function stepBurst(b, dt) {
    if (!b || !b.active) return;
    b.age += dt; b.u.uT.value = b.age;
    b.u.uFadeAll.value = U.clamp((b.dur - b.age) / 0.9, 0, 1);
    if (b.age >= b.dur) { b.active = false; b.pts.visible = false; }
  }
  function disposeObj(o) {
    o.traverse(function (n) { if (n.geometry) n.geometry.dispose(); if (n.material) { if (n.material.map) n.material.map.dispose(); n.material.dispose(); } });
  }

  /* ---------------------------------------------------------------- ornament */
  function buildOrnament() {
    const g = new THREE.Group();
    const ice = new THREE.MeshStandardMaterial({ color: 0xDFF4FF, emissive: 0x69BFE8, emissiveIntensity: 0.55, metalness: 0.25, roughness: 0.12, transparent: true });
    const solid = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, emissive: 0xA9DDF5, emissiveIntensity: 0.6, metalness: 0.1, roughness: 0.2, transparent: true });
    const arm = function () {
      const a = new THREE.Group(), stem = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.5, 0.15), ice); stem.position.y = 1.25; a.add(stem);
      [0.85, 1.55].forEach(function (y, i) {
        [-1, 1].forEach(function (s) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.85 - i * 0.2, 0.11), ice); br.position.set(s * 0.3, y + 0.3, 0); br.rotation.z = s * -0.7; a.add(br); });
      });
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), solid); tip.position.y = 2.6; tip.scale.set(0.7, 1.3, 0.7); a.add(tip); return a;
    };
    for (let i = 0; i < 6; i++) { const a = arm(); a.rotation.z = (i * Math.PI) / 3; g.add(a); }
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), new THREE.MeshStandardMaterial({ color: 0x69BFE8, emissive: 0x69BFE8, emissiveIntensity: 0.9, roughness: 0.1, transparent: true })); g.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.035, 8, 120), new THREE.MeshBasicMaterial({ color: 0xDCE7F0, transparent: true, opacity: 0.85 })); g.add(ring);
    const halo = new THREE.Group(); g.add(halo);
    for (let i = 0; i < 6; i++) { const c = M.crystal(i % 2 ? 0xC9C3F5 : 0xA9DDF5); const a = (i / 6) * TAU; c.position.set(Math.cos(a) * 3.7, Math.sin(a) * 3.7, 0); c.scale.multiplyScalar(0.6); halo.add(c); }
    const gl1 = M.glowSprite(169, 221, 245, 0.9, 11), gl2 = M.glowSprite(201, 195, 245, 0.55, 16); gl1.position.z = -0.6; gl2.position.z = -0.8; g.add(gl2, gl1);
    scene.add(g);
    introLights = [new THREE.AmbientLight(0xDFF4FF, 0.75), new THREE.DirectionalLight(0xffffff, 0.9), new THREE.PointLight(0x69BFE8, 1.4, 30), new THREE.PointLight(0xC9C3F5, 1.1, 30)];
    introLights[1].position.set(3, 5, 6); introLights[2].position.set(-5, 2, 6); introLights[3].position.set(5, -3, 5);
    introLights.forEach(function (l) { scene.add(l); });
    return { group: g, halo: halo, core: core, ring: ring, glow: [gl1, gl2], baseY: 0, baseScale: 1, y: 0, scale: 1, bump: 0, fade: 1, shatter: 0, centered: 0 };
  }

  /* ---------------------------------------------------------------- layout / loop */
  function resize() {
    if (!renderer) return;
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    S.aspect = w / h; camera.aspect = S.aspect; camera.updateProjectionMatrix();
    const scale = renderer.domElement.height / (2 * S.tan);
    layers.forEach(function (l) { l.u.uScale.value = scale; l.u.uAspect.value = S.aspect; });
    [burst, puff].forEach(function (b) { if (b) b.u.uScale.value = scale; });
    const visH = 2 * S.tan * CAMZ, visW = visH * S.aspect;
    if (orn) { orn.baseY = visH * 0.13; orn.baseScale = Math.min(visH * 0.34, visW * 0.74) / 6.3; }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (!B.env.reduced) S.time += dt;
    S.cx += (S.mx - S.cx) * 0.04; S.cy += (S.my - S.cy) * 0.04;

    const fov = FOV + S.fovAdd; S.tan = Math.tan(fov * Math.PI / 360);
    camera.fov = fov; camera.position.set(S.cx * 0.5, S.cy * 0.3, CAMZ - S.dolly); camera.rotation.z = S.roll; camera.updateProjectionMatrix();
    const scale = renderer.domElement.height / (2 * S.tan);
    layers.forEach(function (l) {
      const u = l.u; u.uTime.value = S.time; u.uTan.value = S.tan; u.uCamZ.value = camera.position.z; u.uFocus.value = camera.position.z; u.uSwirl.value = S.gust; u.uScale.value = scale; u.uDark.value = S.dark; u.uAlpha.value = l.base * S.alpha;
    });
    [burst, puff].forEach(function (b) { if (b) { b.u.uScale.value = scale; b.u.uFocus.value = camera.position.z; stepBurst(b, B.env.reduced ? 0 : dt); } });

    if (orn) {
      const o = orn; o.bump *= 0.9;
      o.group.rotation.z += dt * 0.12; o.group.rotation.y = Math.sin(S.time * 0.6) * 0.3 + S.cx * 0.2; o.group.rotation.x = Math.sin(S.time * 0.45) * 0.14 - S.cy * 0.15; o.halo.rotation.z -= dt * 0.35; o.core.rotation.y += dt;
      const sc = o.baseScale * o.scale * (1 + o.bump * 0.12 + Math.sin(S.time * 1.6) * 0.012) * (1 + o.shatter * 0.7);
      o.group.scale.setScalar(Math.max(0.0001, sc)); o.group.position.y = o.y + Math.sin(S.time * 1.1) * 0.08;
      const fade = o.fade * (1 - o.shatter); o.group.traverse(function (n) { if (n.material && n.material.transparent && n.material.opacity !== undefined && !n.isSprite) n.material.opacity = fade; });
      o.glow.forEach(function (g, i) { g.material.opacity = (0.55 + o.bump * 0.5) * fade * (i ? 0.7 : 1); });
    }
    if (flash && flash.active) {
      flash.age += dt; const t = flash.age / flash.dur;
      flash.sprite.scale.setScalar(2 + t * 46); flash.sprite.material.opacity = Math.max(0, 1 - t) * 0.95;
      if (t >= 1) { flash.active = false; scene.remove(flash.sprite); flash.sprite.material.map.dispose(); flash.sprite.material.dispose(); flash = null; }
    }
    renderer.render(scene, camera);
  }

  /* ---------------------------------------------------------------- public API */
  Snow.init = function (cv) {
    canvas = cv;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false }); } catch (e) { return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, B.env.lowPower ? 1 : 1.5)); renderer.setClearColor(0x000000, 0);
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100); camera.position.z = CAMZ;
    layers = [
      makeLayer({ count: 700, zMin: -20, zMax: -9, sMin: 0.035, sMax: 0.065, speed: 0.55, sway: 0.25, star: 0, alpha: 0.85, range: 14, order: 1 }),      // tiny distant snow
      makeLayer({ count: 300, zMin: -6, zMax: 3, sMin: 0.045, sMax: 0.085, speed: 0.95, sway: 0.5, star: 0.35, alpha: 0.9, range: 12, order: 2 }),       // medium flakes
      makeLayer({ count: 55, zMin: 4, zMax: 7.6, sMin: 0.07, sMax: 0.14, speed: 1.5, sway: 0.9, star: 1, alpha: 0.75, range: 7, order: 3 })              // large foreground flakes
    ];
    puff = makeBurst(240, 0.05, 0.16, 0.6);
    resize(); window.addEventListener('resize', resize);
    if (!B.env.coarse && !B.env.reduced) window.addEventListener('pointermove', function (e) { S.mx = (e.clientX / window.innerWidth - 0.5) * 2; S.my = -(e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
    if (!B.env.reduced) gustTimer = setInterval(Snow.gust, 24000);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    Snow.ready = true; raf = requestAnimationFrame(frame);
    return true;
  };

  Snow.gust = function () { U.tween({ duration: 4200, ease: 'inOutSine', onUpdate: function (v) { S.gust = Math.sin(v * Math.PI); } , onComplete: function () { S.gust = 0; } }); };
  Snow.setDark = function (d) { const from = S.dark; U.tween({ from: from, to: d ? 1 : 0, duration: 600, ease: 'inOutSine', onUpdate: function (v) { S.dark = v; } }); };
  Snow.setIntensity = function (a, ms) { const from = S.alpha; U.tween({ from: from, to: a, duration: ms || 800, ease: 'inOutSine', onUpdate: function (v) { S.alpha = v; } }); };

  Snow.showIntro = function () {
    if (orn) return;
    orn = buildOrnament(); resize(); orn.y = orn.baseY; S.dark = 1; S.alpha = 0.75;
  };
  /** Moves the ornament to the exact screen centre (behind the countdown numbers). */
  Snow.focusCenter = function () { if (!orn) return; const y0 = orn.y; U.tween({ duration: 900, ease: 'inOutCubic', onUpdate: function (v) { orn.y = U.lerp(y0, 0, v); orn.scale = 1 + v * 0.14; orn.fade = 1 - v * 0.68; } }); };
  Snow.pulse = function () {
    if (!orn) return; orn.bump = 1;
    if (B.env.reduced) return;
    fire(puff, { power: 0.34, dur: 1.5, x: 0, y: orn.y, z: 0.5, settle: 0.5, dark: 1 });
  };
  Snow.burstAt = function (cx, cy, power) {
    if (!puff || B.env.reduced) return;
    const hh = S.tan * CAMZ;
    fire(puff, { power: power || 0.7, dur: 1.9, x: (cx / window.innerWidth * 2 - 1) * hh * S.aspect, y: -(cy / window.innerHeight * 2 - 1) * hh, z: 0.5, settle: 1.2 });
  };

  /** The snow explosion. cb: {onFlash, onReveal, onDone}; short:true is used by "Skip intro". */
  Snow.explode = function (cb) {
    cb = cb || {}; const short = !!cb.short;
    if (B.env.reduced) { if (cb.onFlash) cb.onFlash(); setTimeout(function () { if (cb.onReveal) cb.onReveal(); Snow.setIntensity(1, 600); if (cb.onDone) cb.onDone(); }, 350); return; }
    const dur = short ? 2.0 : 2.9;
    if (burst) { scene.remove(burst.pts); disposeObj(burst.pts); }
    burst = makeBurst(short ? 650 : 1000, 0.06, 0.55, 0.85); burst.u.uScale.value = renderer.domElement.height / (2 * S.tan); burst.u.uRange.value = 9;
    fire(burst, { power: short ? 0.75 : 1, dur: dur, x: 0, y: orn ? orn.y : 0, z: 0, settle: 1.6, dark: 1 });
    // light burst
    const sp = M.glowSprite(255, 255, 255, 1, 1); sp.renderOrder = 4; sp.material.depthTest = false; sp.position.set(0, orn ? orn.y : 0, 1); scene.add(sp); flash = { sprite: sp, age: 0, dur: short ? 0.9 : 1.2, active: true };
    // ornament shatters
    if (orn) U.tween({ duration: 520, ease: 'outCubic', onUpdate: function (v) { orn.shatter = v; } });
    // cinematic camera: punch in, roll, FOV swell, then ease back
    U.tween({ duration: 850, ease: 'outCubic', onUpdate: function (v) { S.dolly = v * 3.4; S.fovAdd = v * 14; S.roll = v * 0.14; },
      onComplete: function () { U.tween({ from: 1, to: 0, duration: short ? 1000 : 1700, ease: 'inOutCubic', onUpdate: function (v) { S.dolly = v * 3.4; S.fovAdd = v * 14; S.roll = v * 0.14; } }); } });
    S.gust = 0; U.tween({ duration: dur * 900, ease: 'inOutSine', onUpdate: function (v) { S.gust = Math.sin(v * Math.PI) * 0.9; } });
    if (cb.onFlash) cb.onFlash();
    setTimeout(function () { if (cb.onReveal) cb.onReveal(); }, short ? 700 : 1500);
    Snow.setIntensity(0.4, 100); setTimeout(function () { Snow.setIntensity(1, 1800); S.dark = 1; }, 900);
    setTimeout(function () {
      Snow.disposeIntro();                      // free the ornament, burst points and intro lights
      if (cb.onDone) cb.onDone();
    }, dur * 1000 + 150);
  };

  Snow.disposeIntro = function () {
    if (orn) { scene.remove(orn.group); disposeObj(orn.group); orn = null; }
    introLights.forEach(function (l) { scene.remove(l); }); introLights = [];
    if (burst) { scene.remove(burst.pts); disposeObj(burst.pts); burst = null; }
    S.dolly = 0; S.fovAdd = 0; S.roll = 0;
  };
  /** Used by "Replay the Magic": recreate the ornament for the opening screen. */
  Snow.resetIntro = function () { Snow.disposeIntro(); S.alpha = 0.75; S.dark = 1; Snow.showIntro(); };
  Snow.destroy = function () { cancelAnimationFrame(raf); clearInterval(gustTimer); window.removeEventListener('resize', resize); };
})();
