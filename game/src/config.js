// GHOSTWING FORMATION - shared tuning constants for the whole game.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.CONFIG = {
    title: 'GHOSTWING FORMATION',
    tagline: 'Draft your wingman to save fuel, or split through twin gates to score double',
    counts: {
      gates: 48, regions: 8, splitCalls: 16, cargoDrops: 12, upgrades: 10,
      medals: 96, sorties: 1152
    },
    countsLine: '48 GATES · 8 REGIONS · 16 SPLIT CALLS · 96 MEDALS · 1,152 SORTIES · 12 CARGO DROPS · 10 UPGRADES',
    gatesPerRegion: 6,
    splitGateIndexes: [1, 4],          // gates 2 and 5 of every region fork into twins
    gateRadius: 46,                    // generous threading radius, metres
    twinOffset: 58,                    // twin gates sit this far either side of course centre
    gatePoints: 100,
    splitPoints: 200,
    splitCargoBonus: 50,
    centreBonusMax: 40,
    cargoPointsMax: 150,
    draftBurnFactor: 0.62,             // drafting burns 38% less fuel
    draftSavingPct: 38,
    fuelCapacity: 60,                  // litres at each region start
    baseBurnPerMin: 1.1,               // litres per minute at idle
    throttleBurnPerMin: 3.1,           // extra litres per minute at full throttle
    stallSpeed: 23,                    // m/s; below this the nose drops, dive to recover
    maxSpeed: 78,
    cruiseSpeed: 52,
    hullMax: 100,
    viewWidth: 1280,
    viewHeight: 800
  };

  GW.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
  GW.lerp = function (a, b, t) { return a + (b - a) * t; };
  GW.dist2d = function (ax, az, bx, bz) {
    var dx = ax - bx, dz = az - bz;
    return Math.sqrt(dx * dx + dz * dz);
  };
  GW.dist3d = function (a, b) {
    var dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  };
  GW.angleWrap = function (a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  };
  GW.fmt = function (v, digits) {
    var d = digits === undefined ? 0 : digits;
    return Number(v).toFixed(d);
  };
})(typeof window !== 'undefined' ? window : globalThis);
