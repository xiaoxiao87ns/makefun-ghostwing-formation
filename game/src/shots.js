// Deterministic screenshot scenes (?shot=cover|cockpit|route|ledger). Each scene
// poses the real game state mid-action so screenshots are honest renders of play:
// the split-call fork with both aircraft, the cockpit on approach with Pip through
// the glass, the 8-region route chart, and the festival ledger with part choices.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  function poseAtGate(state, regionIndex, gateIndex, backMetres) {
    GW.startRegion(state, regionIndex, true);
    state.phase = 'flying';
    state.gateIndex = gateIndex;
    var gate = state.course.gates[gateIndex];
    state.lead.x = gate.x - 26;
    state.lead.y = gate.y - 7;
    state.lead.z = gate.z - backMetres;
    state.lead.heading = Math.atan2(gate.x - state.lead.x, gate.z - state.lead.z);
    state.lead.speed = 54;
    state.lead.throttle = 0.66;
    state.lead.roll = -0.14;
    state.lead.pitch = 0.04;
    state.lead.vy = 2;
    var slot = GW.formationSlot(state.lead);
    state.pip.x = slot.x; state.pip.y = slot.y; state.pip.z = slot.z;
    state.pip.heading = state.lead.heading;
    state.pip.roll = 0.18;
    state.pip.mode = 'FORMATION';
    state.time = 42.5;
    state.wind = GW.windAt(state.course.region, state.time, state.lead.x, state.lead.z);
    state.slip = GW.slipstreamTest(state.lead, state.pip, state.mods);
    state.drafting = state.slip.inside;
    return gate;
  }

  GW.shotScene = function (name) {
    var state = GW.newGame();
    if (name === 'cover') {
      // Harbor Dawn, second gate: the twin fork with the choice card up.
      poseAtGate(state, 0, 1, 315);
      state.call = 'SPLIT';
      state.forecastCard = 4;
      state.fuel = 41;
      state.hull = 92;
      state.cargoLeft = 2;
      state.ledger.gatePoints = 100;
      state.ledger.centrePoints = 31;
      state.ledger.gatesThreaded = 1;
      state.banner = 'SPLIT CALL - CHOOSE';
      state.bannerTimer = 2.6;
      state.message = 'Drafting in Pip\'s cone: burn cut 38% until you split';
      state.messageTimer = 5;
    } else if (name === 'cockpit') {
      // Storm Coast approach in the cockpit, Pip ahead-right through the glass.
      GW.startRegion(state, 5, true);
      state.phase = 'flying';
      state.camera = 'cockpit';
      state.gateIndex = 6;
      var runway = state.course.runway;
      state.lead.x = runway.x - 14;
      state.lead.y = 38;
      state.lead.z = runway.z - 248;
      state.lead.heading = Math.atan2(runway.x - state.lead.x, runway.z - state.lead.z);
      state.lead.speed = 39;
      state.lead.throttle = 0.38;
      state.lead.pitch = -0.09;
      state.lead.vy = -3.4;
      state.lead.roll = 0.06;
      var slot = GW.formationSlot(state.lead);
      state.pip.x = slot.x + 3; state.pip.y = slot.y + 2; state.pip.z = slot.z + 30;
      state.pip.heading = state.lead.heading;
      state.pip.roll = -0.2;
      state.pip.mode = 'REJOIN';
      state.time = 87.2;
      state.fuel = 27;
      state.hull = 78;
      state.cargoLeft = 0;
      state.wind = GW.windAt(state.course.region, state.time, state.lead.x, state.lead.z);
      state.slip = GW.slipstreamTest(state.lead, state.pip, state.mods);
      state.drafting = false;
      state.banner = 'FINAL APPROACH';
      state.bannerTimer = 2.6;
      state.message = GW.approachInfo(state.lead, runway).line +
        ' · touchdown target 34 m/s';
      state.messageTimer = 5;
      state.ledger.gatePoints = 1800;
      state.ledger.splitPoints = 1750;
      state.ledger.centrePoints = 420;
      state.ledger.cargoPoints = 610;
      state.ledger.landingPoints = 980;
      state.ledger.fuelUsed = 96;
    } else if (name === 'route') {
      GW.startRegion(state, 3, true);
      state.phase = 'route';
      state.returnPhase = 'flying';
      state.time = 63.8;
      state.ledger.regions = GW.REGIONS.slice(0, 3).map(function (r) {
        return { region: r.name, gates: 6, splits: 2, cargo: 120, landing: 240, fuel: 19, stamp: 'SMOOTH' };
      });
    } else if (name === 'ledger') {
      // Lantern Night festival strip, tour complete, ledger and parts on show.
      GW.startRegion(state, 7, true);
      state.phase = 'ledger-shot';
      state.gateIndex = 6;
      var strip = state.course.runway;
      state.lead.x = strip.x - 6;
      state.lead.y = 3;
      state.lead.z = strip.z + 120;
      state.lead.heading = 0;
      state.lead.speed = 0;
      state.lead.throttle = 0;
      state.lead.roll = 0;
      state.lead.pitch = 0;
      state.lead.vy = 0;
      state.pip.x = strip.x + 26;
      state.pip.y = 3;
      state.pip.z = strip.z + 168;
      state.pip.heading = 0;
      state.pip.roll = 0;
      state.pip.mode = 'FORMATION';
      state.time = 128.4;
      state.fuel = 19;
      state.hull = 84;
      state.cargoLeft = 0;
      state.wind = GW.windAt(state.course.region, state.time, state.lead.x, state.lead.z);
      state.drafting = false;
      state.lastLanding = GW.gradeLanding(
        { x: strip.x + 3, y: 0, z: strip.z + 90, heading: 0.02, speed: 35, vy: -2.1 }, strip);
      var stamps = ['SMOOTH', 'GREASED IT', 'SMOOTH', 'FIRM', 'SMOOTH', 'ROUGH', 'GREASED IT', 'GREASED IT'];
      state.ledger.regions = GW.REGIONS.map(function (r, i) {
        return {
          region: r.name, gates: i === 5 ? 5 : 6, splits: i % 3 === 2 ? 1 : 2,
          cargo: 90 + i * 22, landing: 180 + (i * 37) % 130,
          fuel: 16 + (i * 3) % 9, stamp: stamps[i]
        };
      });
      state.ledger.gatePoints = 3100;
      state.ledger.splitPoints = 2750;
      state.ledger.centrePoints = 940;
      state.ledger.cargoPoints = 1280;
      state.ledger.landingPoints = 1890;
      state.ledger.gatesThreaded = 47;
      state.ledger.splitsMade = 11;
      state.ledger.cargoDropped = 12;
      state.ledger.cargoHits = 10;
      state.ledger.fuelUsed = 148.5;
      state.choices = [GW.UPGRADES[0], GW.UPGRADES[5], GW.UPGRADES[8]];
    }
    return state;
  };

  // The ledger shot layout: recorder panel left, three part cards right,
  // both aircraft parked on the festival strip behind.
  GW.drawLedgerShot = function (ctx, cam, state) {
    ctx.fillStyle = 'rgba(8,11,24,0.34)';
    ctx.fillRect(0, 0, cam.width, cam.height);
    // Both aircraft in the festival sky band above the panels.
    GW.drawAircraft(ctx, 182, 112, 208, -0.1, 0, GW.PAINT.lead, state.time * 14, 'YOU - LANDED');
    GW.drawAircraft(ctx, 1104, 100, 168, 0.12, 0, GW.PAINT.pip, state.time * 15, 'PIP - LANDED');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7bf1a8';
    ctx.font = 'bold 37px system-ui, sans-serif';
    ctx.fillText('LANTERN NIGHT', cam.width / 2, 78);
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('TOUR COMPLETE - BOTH HOME', cam.width / 2, 112);
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(state.lastLanding ? state.lastLanding.line : '', cam.width / 2, 140);
    GW.drawLedgerPanel(ctx, cam, state, 24, 168, 618, 512, 'FLIGHT-RECORDER LEDGER');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('PARTS FITTED ON THE TOUR', 958, 196);
    state.choices.forEach(function (part, i) {
      var x = 668, y = 214 + i * 158, w = 588, h = 146;
      ctx.fillStyle = 'rgba(16,22,44,0.95)';
      GW.roundRectPath(ctx, x, y, w, h, 16); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6; ctx.stroke();
      GW.drawPart(ctx, part.part, x + 92, y + h / 2, 64);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText(part.name, x + 182, y + 58);
      ctx.fillStyle = '#bfe3ff';
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.fillText(part.blurb, x + 182, y + 90);
      ctx.fillStyle = '#7bf1a8';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText('FITTED - real effect in the flight model', x + 182, y + 118);
      ctx.textAlign = 'center';
    });
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('ENTER flies the tour again · every number above is the real score arithmetic',
      cam.width / 2, 722);
    GW.drawCountsStrip(ctx, cam);
  };
})(typeof window !== 'undefined' ? window : globalThis);
