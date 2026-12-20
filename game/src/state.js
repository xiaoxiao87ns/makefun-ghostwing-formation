// Game state machine: title, flying a region, choosing a part on the strip,
// route chart, pause, and the win / loss ledgers. Restart never reloads the page.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.newGame = function () {
    var state = {
      phase: 'title',            // title | flying | upgrade | route | paused | win | loss
      returnPhase: 'flying',
      regionIndex: 0, gateIndex: 0,
      course: null, lead: null, pip: null,
      fuel: GW.CONFIG.fuelCapacity, hull: GW.CONFIG.hullMax,
      throttle: 0.62, drafting: false, slip: null,
      braid: GW.freshBraid(), sortie: null,
      call: 'SPLIT',             // current split-call intention: FORM or SPLIT
      forecastCard: 0,           // seconds the forecast card stays up
      parcels: [], cargoLeft: 0, cargoTargetIndex: 0,
      mods: GW.freshMods(), ownedUpgrades: [],
      ledger: GW.freshLedger(), regionRecord: null,
      message: '', messageTimer: 0, banner: '', bannerTimer: 0,
      time: 0, camera: 'chase', lossReason: '', lastLanding: null,
      choices: [], splitPending: null, finished: false
    };
    GW.startRegion(state, 0, true);
    state.phase = 'title';
    return state;
  };

  GW.startRegion = function (state, regionIndex, freshTour) {
    state.regionIndex = regionIndex;
    // This region's sortie variant: wind, load and gate layout all take effect.
    state.sortie = GW.tourSortie(regionIndex);
    state.course = GW.buildCourse(regionIndex, state.sortie.layout);
    state.gateIndex = 0;
    state.lead = GW.newAircraft(0, 118, -260);
    state.lead.throttle = 0.62;
    state.pip = GW.newWingman(state.lead);
    state.fuel = GW.CONFIG.fuelCapacity + state.mods.fuelBonus +
      state.sortie.load.fuelBonus;
    if (!freshTour) state.hull = GW.clamp(state.hull + state.mods.hullRepair, 0, GW.CONFIG.hullMax);
    state.cargoLeft = state.course.region.cargo;
    state.cargoTargetIndex = 0;
    state.parcels = [];
    state.splitPending = null;
    state.regionRecord = {
      region: state.course.region.name, gates: 0, splits: 0,
      cargo: 0, landing: 0, fuel: 0, stamp: '',
      // Medal record: the 12 checks in medals.js read exactly these fields.
      gateHits: [false, false, false, false, false, false],
      splitWins: [false, false], splitSeen: 0,
      cargoHits: 0, braidBanked: 0, bestCentre: 0,
      sortie: state.sortie.id
    };
    state.message = state.course.region.name + ' - ' + state.course.region.brief;
    state.messageTimer = 6;
    return state;
  };

  GW.currentGate = function (state) {
    return state.course.gates[state.gateIndex] || null;
  };

  function say(state, banner, message) {
    if (banner) { state.banner = banner; state.bannerTimer = 2.6; }
    if (message) { state.message = message; state.messageTimer = 5; }
  }
  GW.say = say;

  // One simulation step. input comes from input.js (or the test autopilot).
  GW.stepGame = function (state, input, dt) {
    if (state.phase !== 'flying') return state;
    state.time += dt;
    if (state.messageTimer > 0) state.messageTimer -= dt;
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (state.forecastCard > 0) state.forecastCard -= dt;
    var region = state.course.region;
    var wind = GW.windAt(region, state.time, state.lead.x, state.lead.z);
    // The sortie's wind axis scales drift and gusts for the whole region.
    var windFactor = state.sortie ? state.sortie.wind.factor : 1;
    wind = {
      x: wind.x * windFactor, z: wind.z * windFactor,
      gust: wind.gust * windFactor, thermal: wind.thermal
    };
    state.wind = wind;

    if (input.toggleCall) {
      state.call = state.call === 'SPLIT' ? 'FORM' : 'SPLIT';
      state.forecastCard = 4;
      say(state, '', 'Split call set to ' + state.call + ' (F toggles, forecast card up)');
    }
    if (input.showForecast) state.forecastCard = 4;

    // Slipstream test before the step decides this step's fuel burn.
    state.slip = GW.slipstreamTest(state.lead, state.pip, state.mods);
    state.drafting = state.slip.inside && state.pip.mode !== 'SPLIT';
    // Wake braid weaves while drafting and simply holds otherwise.
    GW.stepBraid(state.braid, state.drafting, dt);
    var burn = GW.burnPerMin(state.lead.throttle, state.drafting, state.mods) *
      (state.sortie ? state.sortie.load.burnFactor : 1);
    var fuelUsed = burn * dt / 60;
    state.fuel = Math.max(0, state.fuel - fuelUsed);
    state.ledger.fuelUsed += fuelUsed;
    state.regionRecord.fuel += fuelUsed;
    if (state.fuel <= 0) state.lead.throttle = Math.max(0, state.lead.throttle - dt * 0.5);

    var gustPush = wind.gust > 6 ? (wind.gust - 6) : 0;
    GW.stepFlight(state.lead, input, dt, {
      mods: state.mods,
      windX: wind.x * 0.35 * state.mods.gustResist + gustPush * state.mods.gustResist,
      windZ: wind.z * 0.35,
      groundHeight: function () { return 0; }
    });
    if (wind.thermal) state.lead.y += wind.thermal * dt;

    // Wingman: on a SPLIT call she is sent to the twin the lead is not taking.
    var gate = GW.currentGate(state);
    var splitGate = null;
    if (gate && gate.split && state.call === 'SPLIT' && state.lead.z > gate.z - 620) {
      if (state.pip.mode === 'FORMATION' || state.pip.mode === 'REJOIN') {
        state.pip.mode = 'SPLIT';
        state.pip.gateSide = state.lead.x <= gate.x ? 'teal' : 'gold';
      }
      splitGate = gate[state.pip.gateSide || 'teal'];
    }
    GW.stepWingman(state.pip, state.lead, dt, {
      mods: state.mods, splitGate: splitGate,
      windX: wind.x * 0.4, windZ: wind.z * 0.4
    });
    if (wind.gust > 7 && state.pip.mode === 'FORMATION') state.pip.buffet = 1.2;

    // Cargo.
    if (input.dropCargo && state.cargoLeft > 0) {
      state.parcels.push(GW.newParcel(state.lead));
      state.cargoLeft--;
      state.ledger.cargoDropped++;
      say(state, 'CARGO AWAY', 'Parcel falling - wind drift ' + GW.fmt(wind.x, 0) + ' m/s');
      if (GW.onCargoDrop) GW.onCargoDrop(state);
    }
    state.parcels.forEach(function (parcel) {
      var wasFlying = !parcel.landed;
      GW.stepParcel(parcel, dt, wind, state.mods);
      if (wasFlying && parcel.landed && !parcel.scored) {
        parcel.scored = true;
        var target = state.course.targets[state.cargoTargetIndex] ||
          state.course.targets[state.course.targets.length - 1];
        if (target) {
          var result = GW.cargoScore(parcel, target, state.mods);
          parcel.score = result.points;
          state.ledger.cargoPoints += result.points;
          state.regionRecord.cargo += result.points;
          if (result.hit) {
            state.ledger.cargoHits++;
            state.regionRecord.cargoHits++;
          }
          say(state, result.hit ? 'CARGO +' + result.points : 'CARGO MISSED',
            'Landed ' + GW.fmt(result.distance, 0) + ' m from the ring centre');
          state.cargoTargetIndex = Math.min(
            state.cargoTargetIndex + 1, state.course.targets.length - 1);
        }
      }
    });

    GW.checkGate(state, gate);
    GW.checkGround(state);
    return state;
  };

  GW.checkGate = function (state, gate) {
    if (!gate) return;
    var lead = state.lead, pip = state.pip;
    var radius = state.mods.gateRadius;
    function sideOf(plane) {
      if (!gate.split) {
        return GW.dist3d(plane, gate) < radius ? 'single' : null;
      }
      if (GW.dist3d(plane, gate.gold) < radius) return 'gold';
      if (GW.dist3d(plane, gate.teal) < radius) return 'teal';
      return null;
    }
    // Pip flies ahead, so she may reach the gate first: record her side, but
    // never resolve until the lead aircraft has had its own chance to thread.
    if (!state.splitPending) {
      var leadSide = sideOf(lead);
      var pipSide = sideOf(pip);
      if (leadSide || pipSide || lead.z > gate.z + 90) {
        state.splitPending = {
          gate: gate, leadSide: leadSide, pipSide: pipSide,
          leadDist: gate.split
            ? Math.min(GW.dist3d(lead, gate.gold), GW.dist3d(lead, gate.teal))
            : GW.dist3d(lead, gate),
          deadline: null
        };
      }
      return;
    }
    var pending = state.splitPending;
    if (!pending.leadSide) {
      pending.leadSide = sideOf(lead);
      var d = gate.split
        ? Math.min(GW.dist3d(lead, gate.gold), GW.dist3d(lead, gate.teal))
        : GW.dist3d(lead, gate);
      if (d < pending.leadDist) pending.leadDist = d;
    }
    if (!pending.pipSide) pending.pipSide = sideOf(pip);
    var leadDecided = pending.leadSide || lead.z > gate.z + 60;
    if (leadDecided && pending.deadline === null) {
      pending.deadline = state.time + (gate.split ? 2.2 : 0.01);
    }
    if (leadDecided && (pending.pipSide || !gate.split ||
        state.time >= pending.deadline || lead.z > gate.z + 260)) {
      GW.resolveGate(state, pending);
      state.splitPending = null;
    }
  };

  GW.resolveGate = function (state, pending) {
    var gate = pending.gate;
    gate.done = true;
    var centre = pending.leadSide ? GW.centreBonus(pending.leadDist, state.mods.gateRadius) : 0;
    if (centre > state.regionRecord.bestCentre) state.regionRecord.bestCentre = centre;
    if (gate.split) {
      var result = GW.scoreSplitCall(state.call, pending.leadSide, pending.pipSide);
      gate.result = result.verdict;
      state.ledger.splitPoints += result.points;
      state.regionRecord.splits += result.split ? 1 : 0;
      if (result.split) state.ledger.splitsMade++;
      if (pending.leadSide || pending.pipSide) {
        state.ledger.gatesThreaded++;
        state.regionRecord.gates++;
        state.regionRecord.gateHits[gate.index] = true;
      }
      // Medal record: first and second split call of the region, in order.
      var splitOrdinal = state.regionRecord.splitSeen++;
      if (splitOrdinal < 2) state.regionRecord.splitWins[splitOrdinal] = result.split;
      state.ledger.centrePoints += centre;
      // A won split banks the wake braid: +50 per woven level, paid on the spot.
      var banked = 0;
      if (result.split) {
        banked = GW.bankBraid(state.braid);
        if (banked > 0) {
          state.ledger.braidPoints += banked;
          state.regionRecord.braidBanked += banked;
        }
      }
      say(state, result.verdict + '  +' + (result.points + centre + banked) +
        (banked > 0 ? '  (BRAID BANKED +' + banked + ')' : ''),
        result.split ? 'No draft until Pip rejoins - watch the rejoin distance'
          : 'Formation intact, braid x' + state.braid.level + ' still weaving');
      if (GW.onGate) GW.onGate(state, result.split);
    } else if (pending.leadSide) {
      gate.result = 'THREADED';
      state.ledger.gatePoints += GW.CONFIG.gatePoints;
      state.ledger.centrePoints += centre;
      state.ledger.gatesThreaded++;
      state.regionRecord.gates++;
      state.regionRecord.gateHits[gate.index] = true;
      say(state, 'GATE ' + (gate.index + 1) + '  +' + (GW.CONFIG.gatePoints + centre),
        centre > 18 ? 'Through the middle - centre bonus paid' : 'Threaded, next gate lit');
      if (GW.onGate) GW.onGate(state, false);
    } else {
      gate.result = 'MISSED';
      say(state, 'GATE MISSED', 'No points for that one - the tour flies on');
    }
    state.gateIndex++;
    if (state.gateIndex >= state.course.gates.length) {
      say(state, 'ALL GATES DONE', 'Land on the ' + state.course.runway.name +
        ' - approach lights ahead, slow to 34 m/s');
    }
  };

  GW.checkGround = function (state) {
    var lead = state.lead;
    if (lead.y > 2.2) return;
    var runway = state.course.runway;
    var gatesDone = state.gateIndex >= state.course.gates.length;
    if (gatesDone && GW.onRunway(lead, runway) && lead.vy > -11) {
      GW.landAtStrip(state);
      return;
    }
    if (lead.vy < -13 || lead.speed > 62) {
      state.hull = 0;
      GW.loseGame(state, 'Hard arrival at ' + GW.fmt(lead.speed, 0) +
        ' m/s with sink ' + GW.fmt(Math.abs(lead.vy), 0) + ' m/s');
      return;
    }
    // A gentle field landing: bounce back up with hull damage, tour continues.
    lead.y = 26;
    lead.pitch = 0.18;
    lead.speed = Math.max(lead.speed, 38);
    state.hull -= 12;
    say(state, 'FIELD BOUNCE -12 HULL', 'That was not the strip. Climb away and line up again');
    if (state.hull <= 0) GW.loseGame(state, 'Hull gave out after one arrival too many');
    if (state.fuel <= 0 && state.phase === 'flying') {
      GW.loseGame(state, 'Tanks dry short of the strip');
    }
  };

  GW.landAtStrip = function (state) {
    var grade = GW.gradeLanding(state.lead, state.course.runway);
    state.lastLanding = grade;
    state.ledger.landingPoints += grade.total;
    state.regionRecord.landing = grade.total;
    state.regionRecord.stamp = grade.grade;
    state.hull = GW.clamp(state.hull - grade.hullCost, 0, GW.CONFIG.hullMax);
    state.ledger.regions.push(state.regionRecord);
    if (GW.onTouchdown) GW.onTouchdown(state);
    if (state.regionIndex >= GW.REGIONS.length - 1) {
      state.phase = 'win';
      state.finished = true;
      say(state, 'TOUR COMPLETE', 'Lantern Night festival strip - both aircraft home');
    } else {
      state.choices = GW.upgradeChoices(state.regionIndex, state.ownedUpgrades);
      state.phase = 'upgrade';
      say(state, grade.grade + '  +' + grade.total, grade.line);
    }
  };

  GW.chooseUpgrade = function (state, choiceIndex) {
    if (state.phase !== 'upgrade') return state;
    var part = state.choices[GW.clamp(choiceIndex, 0, state.choices.length - 1)];
    if (part) {
      part.apply(state.mods);
      state.ownedUpgrades.push(part.id);
    }
    GW.startRegion(state, state.regionIndex + 1, false);
    state.phase = 'flying';
    return state;
  };

  GW.loseGame = function (state, reason) {
    if (state.phase === 'loss' || state.phase === 'win') return;
    state.phase = 'loss';
    state.lossReason = reason;
    state.finished = true;
    if (state.regionRecord && state.ledger.regions.indexOf(state.regionRecord) < 0) {
      state.regionRecord.stamp = 'LOST';
      state.ledger.regions.push(state.regionRecord);
    }
  };

  GW.restartTour = function (state) {
    var fresh = GW.newGame();
    Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
    state.phase = 'flying';
    return state;
  };
})(typeof window !== 'undefined' ? window : globalThis);
