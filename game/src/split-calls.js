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

  // The forecast arithmetic shown on the choice card before the fork.
  GW.splitForecast = function (state) {
    var throttle = state.lead ? state.lead.throttle : state.throttle;
    var burn = GW.burnPerMin(throttle, true, state.mods);
    var plainBurn = GW.burnPerMin(throttle, false, state.mods);
    var rejoin = Math.round(GW.CONFIG.twinOffset * 2 + 224);
    var minutes = burn > 0 ? state.fuel / burn : 0;
    return {
      draftBurn: burn,
      plainBurn: plainBurn,
      savingPct: GW.CONFIG.draftSavingPct,
      splitPoints: GW.CONFIG.splitPoints + GW.CONFIG.splitCargoBonus,
      formPoints: GW.CONFIG.gatePoints,
      rejoinMetres: rejoin,
      fuelMinutes: minutes,
      line1: 'DRAFT -' + GW.CONFIG.draftSavingPct + '%  BURN ' + GW.fmt(burn, 1) +
        ' L/min vs ' + GW.fmt(plainBurn, 1),
      line2: 'SPLIT +' + (GW.CONFIG.splitPoints + GW.CONFIG.splitCargoBonus) +
        ' PTS · REJOIN ' + rejoin + ' m',
      line3: 'FUEL ' + GW.fmt(state.fuel, 0) + ' L = ' + GW.fmt(minutes, 0) + ' min drafting'
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
