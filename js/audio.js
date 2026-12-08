/* =========================================================
   BAAC OUTLET GET BOSS — Web Audio API Synthesizer SFX
   ========================================================= */
window.GameAudio = (function () {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, type, duration, vol = 0.08, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    try {
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  return {
    isEnabled: () => enabled,
    toggle: () => {
      enabled = !enabled;
      if (enabled) tone(660, 'sine', 0.1, 0.06);
      return enabled;
    },
    click: () => tone(520, 'triangle', 0.05, 0.05),
    coin: () => {
      tone(987.77, 'sine', 0.07, 0.08, 0);
      tone(1318.51, 'sine', 0.14, 0.09, 0.055);
    },
    bell: () => {
      tone(659.25, 'sine', 0.09, 0.06, 0);
      tone(880, 'sine', 0.18, 0.06, 0.07);
    },
    water: () => {
      tone(420, 'sine', 0.08, 0.07, 0, 740);
      tone(580, 'sine', 0.09, 0.06, 0.06, 920);
    },
    meow: () => {
      tone(680, 'triangle', 0.14, 0.08, 0, 960);
      tone(940, 'triangle', 0.16, 0.07, 0.12, 620);
    },
    fever: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 'triangle', 0.16, 0.08, i * 0.07));
    },
    wheelTick: () => tone(760, 'square', 0.03, 0.04),
    storm: () => tone(110, 'sawtooth', 0.35, 0.07, 0, 60),
    error: () => tone(190, 'sawtooth', 0.18, 0.06, 0, 140)
  };
})();
