/* =============================================================================
   music.js
   • BDay.Music — multi-song player. The music icon in the top bar opens a frosted
                  panel with the playlist (config.js → musicPlaylist), play/pause,
                  volume, a "now playing" line and an animated indicator.
                  One <audio> element is reused, so only ONE song ever plays and the
                  music keeps going while the visitor scrolls (it is never reloaded).
   • BDay.Sound — tiny synthesised sound effects (Web Audio, no files needed).
   ========================================================================== */
(function () {
  'use strict';
  const B = (window.BDay = window.BDay || {});
  const U = B.util, qs = U.qs, qsa = U.qsa, el = U.el;
  const Music = (B.Music = {}), Sound = (B.Sound = {});
  const t = function (k, p) { return B.I18n ? B.I18n.t(k, p) : k; };
  const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>';

  let cfg = {}, list = [], idx = 0, audio = null, ui = {}, isOpen = false, resume = false, loaded = -1, effectsOn = true, ac = null;
  const st = { playing: false, volume: 0.5, lastFocus: null };

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio(); audio.loop = true; audio.preload = 'none'; audio.volume = st.volume;
    audio.addEventListener('playing', function () { st.playing = true; paint(); });
    audio.addEventListener('pause', function () { st.playing = false; paint(); });
    audio.addEventListener('error', function () {
      if (!audio.getAttribute('src')) return;
      st.playing = false; if (list[idx]) list[idx].broken = true; setStatus(t('music.error'), true); paint();
    });
    return audio;
  }
  const track = function () { return list[idx] || null; };
  function setStatus(msg, sticky) { ui.status.textContent = msg || ''; ui.status.classList.toggle('is-error', !!msg && !!sticky); }

  /* ---- UI painting -------------------------------------------------------- */
  function paintCover(node, tr) {
    node.textContent = '';
    if (tr && tr.cover) { const img = new Image(); img.alt = ''; img.src = tr.cover; img.addEventListener('error', function () { node.innerHTML = NOTE; }); node.appendChild(img); } else node.innerHTML = NOTE;
  }
  function paint() {
    const tr = track();
    ui.toggle.classList.toggle('is-playing', st.playing); ui.toggle.setAttribute('aria-pressed', st.playing ? 'true' : 'false');
    ui.play.innerHTML = st.playing ? PAUSE : PLAY; ui.play.setAttribute('aria-label', st.playing ? t('music.pause') : t('music.play'));
    ui.root.classList.toggle('is-playing', st.playing);
    ui.now.textContent = tr ? tr.title : t('music.choose');
    ui.artist.textContent = tr && tr.artist ? tr.artist : '';
    paintCover(ui.cover, tr);
    qsa('.mplayer__item', ui.list).forEach(function (li, i) {
      const cur = i === idx;
      li.classList.toggle('is-current', cur); li.classList.toggle('is-broken', !!(list[i] && list[i].broken)); li.classList.toggle('is-playing', cur && st.playing);
      li.querySelector('button').setAttribute('aria-current', cur ? 'true' : 'false');
    });
  }
  function buildList() {
    ui.list.textContent = '';
    if (!list.length) { ui.list.appendChild(el('li', 'mplayer__empty', t('music.noSongs'))); return; }
    list.forEach(function (tr, i) {
      const li = el('li', 'mplayer__item'), b = el('button', 'mplayer__row'); b.type = 'button';
      const cv = el('span', 'mplayer__thumb'); paintCover(cv, tr);
      const tx = el('span', 'mplayer__text'); tx.appendChild(el('span', 'mplayer__song', tr.title)); if (tr.artist) tx.appendChild(el('span', 'mplayer__by', tr.artist));
      const eq = el('span', 'mplayer__eq'); eq.setAttribute('aria-hidden', 'true'); eq.innerHTML = '<i></i><i></i><i></i><i></i>';
      b.append(cv, tx, eq); li.appendChild(b); ui.list.appendChild(li);
      b.addEventListener('click', function () { choose(i); });
    });
  }

  /* ---- playback ------------------------------------------------------------- */
  function load(i) {
    const a = ensureAudio(), tr = list[i]; if (!tr) return false;
    if (loaded !== i) { a.pause(); a.src = tr.src; loaded = i; tr.broken = false; setStatus(''); }
    return true;
  }
  function play() {
    const tr = track(); if (!tr || !load(idx)) return;
    const p = audio.play();
    if (p && p.catch) p.catch(function (err) {
      if (err && err.name === 'NotAllowedError') setStatus(t('music.blocked'));        // respect browser autoplay rules
      else if (err && err.name !== 'AbortError') { tr.broken = true; setStatus(t('music.error'), true); paint(); }
    });
  }
  function pause() { if (audio) audio.pause(); }
  /** Selecting a song stops the previous one and starts the new one (never two at once). */
  function choose(i) {
    if (i === idx && st.playing) { pause(); return; }
    if (audio) audio.pause();
    idx = i; loaded = -1; paint(); play();
  }

  /* ---- panel open / close ------------------------------------------------------- */
  function setOpen(open) {
    if (open === isOpen) return; isOpen = open;
    ui.root.classList.toggle('is-open', open); ui.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) setTimeout(function () { ui.play.focus({ preventScroll: true }); }, 30); else ui.toggle.focus({ preventScroll: true });
  }

  Music.init = function (config) {
    cfg = config || {}; effectsOn = !(cfg.sound && cfg.sound.effects === false);
    ui = { toggle: qs('#music-toggle'), root: qs('#music-panel'), close: qs('#mp-close'), play: qs('#mp-play'), vol: qs('#mp-volume'), list: qs('#mp-list'), now: qs('#mp-now'), artist: qs('#mp-artist'), cover: qs('#mp-cover'), status: qs('#mp-status') };
    st.volume = U.clamp(cfg.music && cfg.music.volume != null ? cfg.music.volume : 0.5, 0, 1);
    list = (cfg.musicPlaylist || []).filter(function (s) { return s && s.src; }).map(function (s) { return { title: s.title || 'Song', artist: s.artist || '', src: s.src, cover: s.cover || '', broken: false }; });
    ui.vol.value = String(Math.round(st.volume * 100)); ui.vol.style.setProperty('--p', ui.vol.value + '%');
    ui.toggle.addEventListener('click', function () { setOpen(!isOpen); });
    ui.close.addEventListener('click', function () { setOpen(false); });
    ui.play.addEventListener('click', function () { if (st.playing) pause(); else play(); });
    ui.vol.addEventListener('input', function () { st.volume = ui.vol.value / 100; ui.vol.style.setProperty('--p', ui.vol.value + '%'); if (audio) audio.volume = st.volume; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) { e.preventDefault(); setOpen(false); } });
    document.addEventListener('pointerdown', function (e) { if (isOpen && !ui.root.contains(e.target) && !ui.toggle.contains(e.target)) setOpen(false); });
    buildList(); paint();
  };

  /** Language switch: song titles / artists may have Korean versions (translations.js). */
  Music.relabel = function (config) {
    const src = (config && config.musicPlaylist) || [];
    src.filter(function (s) { return s && s.src; }).forEach(function (s, i) { if (list[i]) { list[i].title = s.title || list[i].title; list[i].artist = s.artist || ''; } });
    buildList(); paint();
    if (ui.status.classList.contains('is-error')) setStatus(t('music.error'), true);
  };

  Music.userStart = function () { if (cfg.music && cfg.music.startOnOpen && !st.playing) play(); };
  Music.isPlaying = function () { return st.playing; };
  /** Videos pause the song while they play, then give it back. */
  Music.pauseForMedia = function () { if (st.playing) { resume = true; pause(); } };
  Music.resumeAfterMedia = function () { if (resume) { resume = false; play(); } };
  Music.stopAll = function () { pause(); resume = false; };

  /* ---- Web Audio helpers for the sound effects ------------------------------------- */
  function ctx() {
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { ac = new AC(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, t0, dur, type, vol, dest) {
    const c = ctx(); if (!c) return; const tt = c.currentTime + t0;
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, tt);
    g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(vol || 0.06, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + dur);
    o.connect(g); g.connect(dest || c.destination); o.start(tt); o.stop(tt + dur + 0.05);
  }

  /* ---- sound effects ------------------------------------------------------ */
  Sound.play = function (name) {
    if (!effectsOn) return;
    try {
      switch (name) {
        case 'tick': tone(880, 0, 0.9, 'sine', 0.07); tone(1318.5, 0, 0.6, 'sine', 0.03); tone(440, 0, 1.1, 'triangle', 0.04); break;
        case 'burst': { const c = ctx(); if (!c) break; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          const s2 = c.createBufferSource(); s2.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(300, c.currentTime); f.frequency.exponentialRampToValueAtTime(5200, c.currentTime + 1.1); const g = c.createGain();
          g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.16, c.currentTime + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.9);
          s2.connect(f); f.connect(g); g.connect(c.destination); s2.start(); s2.stop(c.currentTime + 2); [523.25, 783.99, 1046.5, 1568].forEach((fr, i) => tone(fr, 0.15 + i * 0.09, 1.8, 'sine', 0.045)); break; }
        case 'page': { const c = ctx(); if (!c) break; const b = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          const s3 = c.createBufferSource(); s3.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(900, c.currentTime); f.frequency.exponentialRampToValueAtTime(3200, c.currentTime + 0.4); const g = c.createGain();
          g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.5);
          s3.connect(f); f.connect(g); g.connect(c.destination); s3.start(); s3.stop(c.currentTime + 0.55); break; }
        case 'rattle': for (let i = 0; i < 8; i++) tone(500 + (i % 2) * 140, i * 0.08, 0.12, 'triangle', 0.04); break;
        case 'open': [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => { tone(f, i * 0.1, 1.2, 'triangle', 0.05); tone(f * 2, i * 0.1, 0.7, 'sine', 0.015); }); break;
        case 'blow': { const c = ctx(); if (!c) break; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; const g = c.createGain();
          g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.07, c.currentTime + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.9);
          s.connect(f); f.connect(g); g.connect(c.destination); s.start(); s.stop(c.currentTime + 1); break; }
        case 'wish': [659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((f, i) => tone(f, i * 0.12, 1.5, 'sine', 0.045)); break;
        case 'celebrate': [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.5, 1567.98, 2093].forEach((f, i) => { tone(f, i * 0.11, 1.6, 'sine', 0.05); tone(f * 1.5, i * 0.11 + 0.02, 1, 'triangle', 0.015); }); break;
      }
    } catch (e) { /* sound is a bonus, never an error */ }
  };
})();
