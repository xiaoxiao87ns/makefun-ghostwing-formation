// Medals: 12 named checks in every region, 96 across the tour. Each check reads
// the region record the state machine actually fills in - gates threaded one by
// one, both split calls, a cargo ring hit, a smooth landing, a banked braid and
// a near-centre threading. Medals are pure bonus honours; missing one costs nothing.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  function gateCheck(index) {
    return {
      id: 'gate' + (index + 1),
      name: 'Gate ' + (index + 1) + ' threaded',
      test: function (rec) { return !!(rec.gateHits && rec.gateHits[index]); }
    };
  }
  function splitCheck(index) {
    return {
      id: 'split' + (index + 1),
      name: (index === 0 ? 'First' : 'Second') + ' split won',
      test: function (rec) { return !!(rec.splitWins && rec.splitWins[index]); }
    };
  }

  // The 12 checks, in ledger order: 6 gates + 2 split calls + cargo + landing
  // grade + braid bank + centre bonus.
  GW.MEDAL_CHECKS = [
    gateCheck(0), gateCheck(1), gateCheck(2),
    gateCheck(3), gateCheck(4), gateCheck(5),
    splitCheck(0), splitCheck(1),
    {
      id: 'cargo', name: 'Cargo ring hit',
      test: function (rec) { return (rec.cargoHits || 0) >= 1; }
    },
    {
      id: 'landing', name: 'Smooth landing 200+',
      test: function (rec) { return (rec.landing || 0) >= 200; }
    },
    {
      id: 'braid', name: 'Braid banked',
      test: function (rec) { return (rec.braidBanked || 0) >= GW.BRAID.pointsPerLevel; }
    },
    {
      id: 'centre', name: 'Centre bonus 25+',
      test: function (rec) { return (rec.bestCentre || 0) >= 25; }
    }
  ];

  GW.medalsPerRegion = function () { return GW.MEDAL_CHECKS.length; };
  GW.totalMedals = function () {
    return GW.REGIONS.length * GW.MEDAL_CHECKS.length;
  };

  // Every medal for one region record: [{id, name, earned}] in check order.
  // A missing record (region not flown yet) earns none.
  GW.medalsForRegion = function (record) {
    var rec = record || {};
    return GW.MEDAL_CHECKS.map(function (check) {
      return { id: check.id, name: check.name, earned: !!check.test(rec) };
    });
  };

  GW.medalCountForRegion = function (record) {
    return GW.medalsForRegion(record).filter(function (m) { return m.earned; }).length;
  };

  // Tour tally, e.g. 71 of 96, from the ledger's per-region records.
  GW.medalsEarned = function (ledger) {
    return (ledger.regions || []).reduce(function (sum, rec) {
      return sum + GW.medalCountForRegion(rec);
    }, 0);
  };
})(typeof window !== 'undefined' ? window : globalThis);
