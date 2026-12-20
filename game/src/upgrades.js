// Ten named part upgrades, drawn as physical parts on the ledger screen.
// Every part has a real effect on the flight model, fuel, cargo or scoring.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.UPGRADES = [
    { id: 'fins', name: 'Slipstream Fins', part: 'fin', blurb: 'Draft cone 40% wider, easier to hold', apply: function (m) { m.draftWidth *= 1.4; } },
    { id: 'prop', name: 'Wide-Chord Prop', part: 'prop', blurb: '+8 m/s top speed, climbs harder', apply: function (m) { m.topSpeed += 8; } },
    { id: 'spars', name: 'Light Spars', part: 'spar', blurb: 'Stall speed -4 m/s, gentler nose drop', apply: function (m) { m.stallSpeed -= 4; } },
    { id: 'winch', name: 'Cargo Winch', part: 'winch', blurb: 'Cargo drift halved, drops land truer', apply: function (m) { m.cargoDrift *= 0.5; } },
    { id: 'glass', name: 'Storm Glass', part: 'glass', blurb: 'Gusts push you 45% less', apply: function (m) { m.gustResist *= 0.55; } },
    { id: 'tank', name: 'Reserve Bladder Tank', part: 'tank', blurb: '+18 L fuel every region', apply: function (m) { m.fuelBonus += 18; } },
    { id: 'magnet', name: 'Gate Magnet Coil', part: 'coil', blurb: 'Gate threading radius +10 m', apply: function (m) { m.gateRadius += 10; } },
    { id: 'patch', name: 'Canvas Patch Kit', part: 'patch', blurb: 'Hull repaired +35 at every strip', apply: function (m) { m.hullRepair += 35; } },
    { id: 'trim', name: 'Formation Trim Tabs', part: 'tab', blurb: 'Pip rejoins 35% faster after a split', apply: function (m) { m.rejoinSpeed *= 1.35; } },
    { id: 'ledger', name: 'Brass Score Ledger', part: 'ledger', blurb: 'Cargo accuracy pays +50%', apply: function (m) { m.cargoPay *= 1.5; } }
  ];

  GW.freshMods = function () {
    return {
      draftWidth: 9, topSpeed: GW.CONFIG.maxSpeed, stallSpeed: GW.CONFIG.stallSpeed,
      cargoDrift: 1, gustResist: 1, fuelBonus: 0, gateRadius: GW.CONFIG.gateRadius,
      hullRepair: 25, rejoinSpeed: 1, cargoPay: 1
    };
  };

  // The three parts offered after landing in a region: a rotating deterministic draw
  // that skips parts already fitted, so the choice is always real.
  GW.upgradeChoices = function (regionIndex, ownedIds) {
    var pool = GW.UPGRADES.filter(function (u) { return ownedIds.indexOf(u.id) < 0; });
    if (pool.length === 0) pool = GW.UPGRADES.slice();
    var start = (regionIndex * 3) % pool.length;
    var out = [];
    for (var i = 0; i < 3 && i < pool.length; i++) out.push(pool[(start + i) % pool.length]);
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
