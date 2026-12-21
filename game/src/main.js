// Main loop and scene composition: sky, terrain, landmark, gates, slipstream cone,
// Pip, the lead aircraft (or cockpit), then HUD and overlays. Fixed-step simulation
// with an accumulator so flight feel is identical at any refresh rate.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.drawScene = function (ctx, cam, state) {
    GW.updateCamera(cam, state.lead, state.camera, state.time);
    GW.drawSky(ctx, cam, state.course.region, state.time);
    GW.drawTerrain(ctx, cam, state);
    GW.drawLandmark(ctx, cam, state);
    GW.drawGates(ctx, cam, state);
    GW.drawParcels(ctx, cam, state);
    // Pip, projected from her real simulated position. (The ledger shot draws
    // its own parked pair, so the world aircraft stay out of that frame.)
    var pipScreen = state.phase === 'ledger-shot' ? null : GW.projectPlane(cam, state.pip);
    if (pipScreen) {
      var pipWidth = GW.clamp(13.5 * pipScreen.scale, 54, 330);
      // Soft dark halo so teal Pip never camouflages into the teal gate ring.
      ctx.fillStyle = 'rgba(8,12,26,0.16)';
      ctx.beginPath();
      ctx.ellipse(pipScreen.x, pipScreen.y, pipWidth * 0.46, pipWidth * 0.26,
        state.pip.roll * 0.85, 0, 7);
      ctx.fill();
      GW.drawAircraft(ctx, pipScreen.x, pipScreen.y, pipWidth,
        state.pip.roll, state.pip.pitch, GW.PAINT.pip,
        state.pip.propAngle + state.time * 16,
        state.camera === 'chase' && !GW.focusPresentation(state).active
          ? 'PIP · ' + state.pip.mode : 'PIP');
    }

    // Braid ribbon over Pip's wake and behind the lead, so the woven gold
    // run between the two aircraft is never hidden by either wing; its
    // value pill is drawn over the lead afterwards.
    if (state.phase !== 'ledger-shot') GW.drawSlipstreamCone(ctx, cam, state);

    if (state.phase === 'ledger-shot') {
      // Parked pair drawn by the ledger shot itself.
    } else if (state.camera === 'cockpit') {
      GW.drawCockpit(ctx, cam, state);
    } else {
      // Lead aircraft big in the lower left-centre, banking with the roll
      // input, so Pip, the braid and the gates own the corridor to its right.
      var leadX = cam.width * 0.42 + state.lead.roll * 46;
      var leadY = cam.height * 0.725 - state.lead.pitch * 90;
      GW.drawAircraft(ctx, leadX, leadY, 465, state.lead.roll, state.lead.pitch,
        GW.PAINT.lead, state.time * (10 + state.lead.throttle * 26), 'YOU');
      GW.drawSlipstreamCone(ctx, cam, state, 'pill');
    }

    if (state.phase === 'route') {
      GW.drawRouteChart(ctx, cam, state);
    } else if (state.phase === 'ledger-shot') {
      GW.drawLedgerShot(ctx, cam, state);
    } else if (state.phase === 'upgrade') {
      GW.drawUpgradeChoice(ctx, cam, state);
    } else if (state.phase === 'win') {
      GW.drawEndScreen(ctx, cam, state, true);
    } else if (state.phase === 'loss') {
      GW.drawEndScreen(ctx, cam, state, false);
    } else {
      GW.drawHud(ctx, cam, state);
      if (state.phase === 'title') GW.drawTitle(ctx, cam, state);
      if (state.phase === 'paused') GW.drawPause(ctx, cam);
    }
  };

  function boot() {
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    var cam = GW.makeCamera(canvas.width, canvas.height);
    var params = new URLSearchParams(root.location.search);
    var shot = params.get('shot');
    var state = shot ? GW.shotScene(shot) : GW.newGame();
    var audio = GW.makeAudio();
    GW.onGate = function (s, split) { audio.gate(split); };
    GW.onCargoDrop = function () { audio.cargo(); };
    GW.onTouchdown = function () { audio.touchdown(); };

    var input = GW.makeInput(canvas, function (code) {
      audio.unlock();
      if (code === 'Enter') {
        if (state.phase === 'title') { state.phase = 'flying'; audio.click(); }
        else if (state.phase === 'win' || state.phase === 'loss') GW.restartTour(state);
        else if (state.phase === 'route') state.phase = state.returnPhase || 'flying';
      }
      if (code === 'KeyC' && (state.phase === 'flying' || state.phase === 'title')) {
        state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
      }
      if (code === 'KeyM') {
        if (state.phase === 'route') state.phase = state.returnPhase || 'flying';
        else if (state.phase === 'flying' || state.phase === 'title' || state.phase === 'paused') {
          state.returnPhase = state.phase === 'title' ? 'title' : 'flying';
          state.phase = 'route';
        }
      }
      if (code === 'KeyP') {
        if (state.phase === 'flying') state.phase = 'paused';
        else if (state.phase === 'paused') state.phase = 'flying';
      }
      if (state.phase === 'upgrade') {
        if (code === 'Digit1') GW.chooseUpgrade(state, 0);
        if (code === 'Digit2') GW.chooseUpgrade(state, 1);
        if (code === 'Digit3') GW.chooseUpgrade(state, 2);
      }
    });
    canvas.addEventListener('mousedown', function (e) {
      audio.unlock();
      if (state.phase === 'upgrade') {
        var rect = canvas.getBoundingClientRect();
        var mx = (e.clientX - rect.left) / rect.width * canvas.width;
        var my = (e.clientY - rect.top) / rect.height * canvas.height;
        if (my > 150 && my < 450) {
          var idx = Math.floor((mx - (canvas.width / 2 - 537)) / 358);
          if (idx >= 0 && idx < 3) GW.chooseUpgrade(state, idx);
        }
      }
    });

    if (shot) {
      // One deterministic frame for the screenshot, canvas filling the viewport.
      document.body.style.margin = '0';
      var stage = document.getElementById('stage');
      stage.style.padding = '0';
      stage.style.minHeight = '0';
      canvas.style.width = '1280px';
      canvas.style.height = '800px';
      canvas.style.border = 'none';
      canvas.style.borderRadius = '0';
      document.getElementById('hint').style.display = 'none';
      GW.drawScene(ctx, cam, state);
      root.__shotReady = true;
      return;
    }

    var last = performance.now();
    var accumulator = 0;
    var step = 1 / 60;
    function frame(now) {
      var elapsed = Math.min((now - last) / 1000, 0.12);
      last = now;
      accumulator += elapsed;
      var sampled = input.sample();
      var first = true;
      while (accumulator >= step) {
        var stepInput = first ? sampled : {
          pitch: sampled.pitch, roll: sampled.roll, rudder: sampled.rudder,
          throttleDelta: sampled.throttleDelta,
          dropCargo: false, toggleCall: false, showForecast: sampled.showForecast
        };
        if (state.phase === 'title') {
          // Attract mode: the formation flies itself behind the title.
          state.time += step;
          state.lead.z += state.lead.speed * step * 0.4;
          var slot = GW.formationSlot(state.lead);
          state.pip.x = slot.x; state.pip.y = slot.y; state.pip.z = slot.z;
          state.pip.heading = state.lead.heading;
          state.wind = GW.windAt(state.course.region, state.time, state.lead.x, state.lead.z);
          state.slip = GW.slipstreamTest(state.lead, state.pip, state.mods);
          state.drafting = state.slip.inside;
          if (state.lead.z > 900) { state.lead.z = -260; }
        } else {
          GW.stepGame(state, stepInput, step);
        }
        first = false;
        accumulator -= step;
      }
      audio.engine(state.phase === 'flying' ? state.lead.throttle : 0, state.drafting);
      GW.drawScene(ctx, cam, state);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
