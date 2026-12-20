// Deterministic seeded random numbers so courses and screenshots are reproducible.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  function makeRng(seed) {
    var s = (seed >>> 0) || 1;
    return {
      next: function () {
        s ^= s << 13; s >>>= 0;
        s ^= s >> 17;
        s ^= s << 5; s >>>= 0;
        return s / 4294967296;
      },
      range: function (lo, hi) { return lo + this.next() * (hi - lo); },
      int: function (lo, hi) { return Math.floor(this.range(lo, hi + 1)); },
      pick: function (arr) { return arr[Math.floor(this.next() * arr.length) % arr.length]; }
    };
  }

  GW.makeRng = makeRng;
  // Stateless hash noise for terrain patches: same cell, same value, every frame.
  GW.hash2 = function (x, z, seed) {
    var h = Math.sin(x * 127.1 + z * 311.7 + (seed || 0) * 74.7) * 43758.5453;
    return h - Math.floor(h);
  };
})(typeof window !== 'undefined' ? window : globalThis);
