// Score arithmetic, kept visible: gates, split doubles, centre bonuses, cargo
// accuracy and landing grades add up; fuel burned is subtracted at the end.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.freshLedger = function () {
    return {
      gatePoints: 0, splitPoints: 0, centrePoints: 0, cargoPoints: 0,
      braidPoints: 0,
      landingPoints: 0, gatesThreaded: 0, splitsMade: 0, cargoDropped: 0,
      cargoHits: 0, fuelUsed: 0, regions: []
    };
  };

  GW.ledgerTotal = function (ledger) {
    return Math.round(
      ledger.gatePoints + ledger.splitPoints + ledger.centrePoints +
      ledger.cargoPoints + (ledger.braidPoints || 0) +
      ledger.landingPoints - ledger.fuelUsed * 2
    );
  };

  GW.ledgerLines = function (ledger) {
    return [
      ['Gates threaded', ledger.gatesThreaded + ' / ' + GW.CONFIG.counts.gates, '+' + ledger.gatePoints],
      ['Split calls won', ledger.splitsMade + ' / ' + GW.CONFIG.counts.splitCalls, '+' + ledger.splitPoints],
      ['Wake braid banked', '+50 per woven level', '+' + (ledger.braidPoints || 0)],
      ['Medals earned', GW.medalsEarned(ledger) + ' / ' + GW.totalMedals() +
        ' · 12 checks per region', ''],
      ['Centre bonuses', 'threading the middle', '+' + ledger.centrePoints],
      ['Cargo accuracy', ledger.cargoHits + ' rings hit', '+' + ledger.cargoPoints],
      ['Landing grades', 'sink + alignment + speed', '+' + ledger.landingPoints],
      ['Fuel burned', GW.fmt(ledger.fuelUsed, 1) + ' L x 2', '-' + Math.round(ledger.fuelUsed * 2)],
      ['TOTAL', '', String(GW.ledgerTotal(ledger))]
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
