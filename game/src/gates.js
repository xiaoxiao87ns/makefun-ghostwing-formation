// Course building: 6 gates per region (48 total), twin fork gates at the split calls,
// cargo target rings on designated legs, and the region runway at the end.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  // Build one region course from a seed. Gates wind left and right so turns matter,
  // altitudes step up and down so throttle and pitch matter.
  // layout (optional) is a sortie gate layout: which two gates fork into twins.
  // Defaults to the classic fork at gates 2 and 5.
  GW.buildCourse = function (regionIndex, layout) {
    var region = GW.regionAt(regionIndex);
    var splitIndexes = layout ? layout.splitGateIndexes : GW.CONFIG.splitGateIndexes;
    var rng = GW.makeRng(20261220 + regionIndex * 7919);
    var gates = [];
    var x = 0, z = 0;
    for (var i = 0; i < GW.CONFIG.gatesPerRegion; i++) {
      z += 545 + rng.range(-35, 55);
      x += rng.range(-155, 155);
      x = GW.clamp(x, -380, 380);
      var y = 108 + Math.sin(i * 1.7 + regionIndex) * 30 + rng.range(-12, 12);
      var isSplit = splitIndexes.indexOf(i) >= 0;
      gates.push({
        index: i, x: x, y: Math.max(62, y), z: z,
        split: isSplit,
        gold: isSplit ? { x: x - GW.CONFIG.twinOffset, y: Math.max(62, y), z: z } : null,
        teal: isSplit ? { x: x + GW.CONFIG.twinOffset, y: Math.max(62, y), z: z } : null,
        done: false, result: null
      });
    }
    // Cargo target rings sit beside the legs after gates 1 and 4 (as many as the region allows).
    var targets = [];
    var legAfter = [0, 3];
    for (var c = 0; c < region.cargo; c++) {
      var g = gates[legAfter[c]];
      targets.push({
        id: c, x: g.x + (c === 0 ? 120 : -130), y: 0, z: g.z + 230,
        radius: 46, dropped: false, score: 0
      });
    }
    var last = gates[gates.length - 1];
    var runway = {
      x: last.x * 0.4, z: last.z + 720, heading: 0, length: 380, width: 66,
      name: region.name + ' strip'
    };
    return {
      region: region, gates: gates, targets: targets, runway: runway,
      length: runway.z + 200, splitGateIndexes: splitIndexes.slice()
    };
  };

  GW.totalGates = function () { return GW.REGIONS.length * GW.CONFIG.gatesPerRegion; };
  GW.totalSplitCalls = function () {
    return GW.REGIONS.length * GW.CONFIG.splitGateIndexes.length;
  };

  // How centred a threading was: 0 at the rim, 1 through the middle.
  GW.gateCentredness = function (distance, radius) {
    return GW.clamp(1 - distance / radius, 0, 1);
  };
  GW.centreBonus = function (distance, radius) {
    return Math.round(GW.gateCentredness(distance, radius) * GW.CONFIG.centreBonusMax);
  };
})(typeof window !== 'undefined' ? window : globalThis);
