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

  // Compact choice-card rows: one big headline number per option, then the
  // consequence chain in a short line. FORM UP pays the single gate and keeps
  // weaving; SPLIT pays the twin gates plus the braid bank on top.
  GW.splitCardRows = function (forecast, call) {
    var splitTotal = forecast.splitPoints + forecast.braidValue;
    return [
      {
        key: 'FORM', num: '1', title: 'FORM UP', colour: '#ffb703',
        headline: '+' + forecast.formPoints,
        chain: 'keep draft · ' + GW.braidNextLabel({ level: forecast.braidLevel }),
        tail: 'burn ' + GW.fmt(forecast.draftBurn, 1) + ' L/min · braid keeps weaving',
        active: call === 'FORM'
      },
      {
        key: 'SPLIT', num: '2', title: 'SPLIT', colour: '#12d6c3',
        headline: '+' + splitTotal,
        chain: 'twin gates +' + forecast.splitPoints +
          ' · bank braid +' + forecast.braidValue,
        tail: 'Pip rejoins ' + forecast.rejoinMetres + ' m on',
        active: call === 'SPLIT'
      }
    ];
  };

  // Split-call focus presentation: while a twin fork is the next gate, the
  // corridor (both aircraft, the braid, the twin rings, the choice card) is
  // the one thing on screen. Secondary HUD dims and shrinks, and the banner /
  // message that merely repeat the card are suppressed so there is a single
  // headline. Pure presentation - no scoring or flight effect.
  GW.focusPresentation = function (state) {
    var gate = null;
    if (state && state.course && GW.currentGate) gate = GW.currentGate(state);
    var active = !!(state && state.phase === 'flying' && gate && gate.split);
    var banner = (state && state.banner) || '';
    var message = (state && state.message) || '';
    return {
      active: active,
      secondaryAlpha: active ? 0.36 : 1,   // gauges, bars, compass, route strip
      plateDetail: !active,               // top plates drop their detail lines
      gaugeScale: active ? 0.74 : 1,
      suppressBanner: active && banner.indexOf('SPLIT CALL') === 0,
      suppressMessage: active && /bank/.test(message)
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
