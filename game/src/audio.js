// WebAudio sound: twin-engine hum (two detuned oscillators, pitch follows throttle),
// gate chime (a split pays a two-note harmony), cargo whistle, touchdown thud.
// Everything is guarded and only starts after the first user input.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.makeAudio = function () {
    var ctx = null, engineA = null, engineB = null, engineGain = null;
    function ensure() {
      if (ctx) { if (ctx.resume) ctx.resume(); return true; }
      try {
        var AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
        engineGain.connect(ctx.destination);
        engineA = ctx.createOscillator(); engineA.type = 'sawtooth';
        engineB = ctx.createOscillator(); engineB.type = 'square';
        var filter = ctx.createBiquadFilter();
        filter.type = 'lowpass'; filter.frequency.value = 420;
        engineA.connect(filter); engineB.connect(filter);
        filter.connect(engineGain);
        engineA.start(); engineB.start();
        return true;
      } catch (err) { return false; }
    }
    function tone(freq, dur, type, gain, slideTo) {
      if (!ensure()) return;
      try {
        var osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = type || 'sine'; osc.frequency.value = freq;
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
        g.gain.setValueAtTime(gain || 0.12, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
      } catch (err) { /* sound is decoration, never fatal */ }
    }
    return {
      unlock: ensure,
      engine: function (throttle, drafting) {
        if (!ctx || !engineA) return;
        var base = 52 + throttle * 74;
        engineA.frequency.value = base;
        engineB.frequency.value = base * 1.007 + 2;   // the twin detune
        engineGain.gain.value = 0.035 + throttle * 0.05 + (drafting ? 0.012 : 0);
      },
      gate: function (split) {
        tone(784, 0.28, 'sine', 0.14);
        if (split) setTimeout(function () { tone(1175, 0.4, 'sine', 0.14); }, 90);
      },
      cargo: function () { tone(1400, 0.7, 'sine', 0.07, 620); },
      touchdown: function () { tone(74, 0.35, 'sine', 0.22, 46); },
      click: function () { tone(520, 0.08, 'triangle', 0.08); }
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
