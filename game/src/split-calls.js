// Split calls: the fork-gate decision. FORM UP threads one gate together and keeps
// the draft; SPLIT sends each aircraft through its own twin gate for double points
// plus a cargo bonus, at the cost of the draft until the formation rejoins.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  // Score one split call. leadGate/pipGate are 'gold', 'teal' or null (missed).
  GW.scoreSplitCall = function (call, leadGate, pipGate) {
    if (!leadGate && !pipGate) return { points: 0, verdict: 'BOTH MISSED', split: false };
    if (leadGate && pipGate && leadGate !== pipGate) {
      return {
        points: GW.CONFIG.splitPoints + GW.CONFIG.splitCargoBonus,
        verdict: 'SPLIT! TWIN GATES', split: true
      };
    }
    if (leadGate && pipGate && leadGate === pipGate) {
      return { points: GW.CONFIG.gatePoints, verdict: 'FORM UP - DRAFT KEPT', split: false };
    }
    return { points: GW.CONFIG.gatePoints, verdict: leadGate ? 'LEAD THROUGH' : 'PIP THROUGH', split: false };
  };

  // The forecast arithmetic shown on the choice card before the fork: both
  // options as numbered consequence chains, priced with the live braid level.
  GW.splitForecast = function (state) {
    var throttle = state.lead ? state.lead.throttle : state.throttle;
    var loadFactor = state.sortie ? state.sortie.load.burnFactor : 1;
    var burn = GW.burnPerMin(throttle, true, state.mods) * loadFactor;
    var plainBurn = GW.burnPerMin(throttle, false, state.mods) * loadFactor;
    var rejoin = Math.round(GW.CONFIG.twinOffset * 2 + 224);
    var minutes = burn > 0 ? state.fuel / burn : 0;
    var braid = state.braid || GW.freshBraid();
    var splitPts = GW.CONFIG.splitPoints + GW.CONFIG.splitCargoBonus;
    return {
      draftBurn: burn,
      plainBurn: plainBurn,
      savingPct: GW.CONFIG.draftSavingPct,
      splitPoints: splitPts,
      formPoints: GW.CONFIG.gatePoints,
      rejoinMetres: rejoin,
      fuelMinutes: minutes,
      braidLevel: braid.level,
      braidValue: GW.braidValue(braid),
      chain1: '1 FORM UP -> keep draft -' + GW.CONFIG.draftSavingPct + '% -> ' +
        GW.braidNextLabel(braid) + ' -> burn ' + GW.fmt(burn, 1) + ' L/min',
      chain2: '2 SPLIT -> twin gates +' + splitPts + ' -> bank braid +' +
        GW.braidValue(braid) + ' -> rejoin ' + rejoin + ' m',
      line1: 'DRAFT -' + GW.CONFIG.draftSavingPct + '%  BURN ' + GW.fmt(burn, 1) +
        ' L/min vs ' + GW.fmt(plainBurn, 1),
      line2: 'SPLIT +' + splitPts + ' PTS · REJOIN ' + rejoin + ' m',
      line3: 'FUEL ' + GW.fmt(state.fuel, 0) + ' L = ' + GW.fmt(minutes, 0) + ' min drafting'
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
