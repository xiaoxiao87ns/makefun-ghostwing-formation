// Heads-up display: objective plate with the split forecast arithmetic, formation
// plate tracking Pip, the FORM UP / SPLIT choice card, gauges, bars, route strip,
// banner and message lines, and the counts strip along the bottom.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.drawHud = function (ctx, cam, state) {
    var w = cam.width, h = cam.height;
    var lead = state.lead, pip = state.pip;
    var gate = GW.currentGate(state);
    var region = state.course.region;

    // Objective plate, top left.
    GW.plate(ctx, 18, 16, 392, 118, region.name.toUpperCase() + '  ·  REGION ' +
      (state.regionIndex + 1) + ' / 8');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    var objective;
    if (gate) {
      var gateDist = Math.round(GW.dist3d(lead, gate));
      objective = gate.split
        ? 'SPLIT CALL - TWIN GATES ' + gateDist + ' m'
        : 'GATE ' + (gate.index + 1) + ' / 6 · ' + gateDist + ' m';
    } else {
      objective = GW.approachInfo(lead, state.course.runway).line;
    }
    ctx.font = 'bold ' + (objective.length > 34 ? 17.5 : 21) + 'px system-ui, sans-serif';
    ctx.fillText(objective, 32, 66);
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#bfe3ff';
    var forecast = GW.splitForecast(state);
    ctx.fillText(forecast.line1, 32, 92);
    ctx.fillStyle = '#ffe1a8';
    ctx.fillText(forecast.line3 + ' · SCORE ' + GW.ledgerTotal(state.ledger), 32, 116);

    // Compass, top centre.
    GW.drawCompassStrip(ctx, w / 2, 16, GW.headingDegrees(lead));

    // Formation plate, top right: where Pip is and what the cone is doing.
    GW.plate(ctx, w - 356, 16, 338, 118, 'FORMATION - PIP');
    var pipDist = Math.round(GW.wingmanDistance(lead, pip));
    ctx.textAlign = 'left';
    ctx.fillStyle = state.drafting ? '#7bf1a8' : '#ffffff';
    ctx.font = 'bold 23px system-ui, sans-serif';
    var stateWord = state.drafting ? 'DRAFTING -38% BURN' :
      pip.mode === 'SPLIT' ? 'SPLIT - PIP ON HER GATE' :
      pip.mode === 'REJOIN' ? 'REJOIN ' + pipDist + ' m' : 'FORM UP ' + pipDist + ' m';
    ctx.fillText(stateWord, w - 342, 68);
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = '#bfe3ff';
    ctx.fillText('Pip ' + pipDist + ' m · call: ' + state.call + ' (F toggles)', w - 342, 94);
    ctx.fillStyle = '#ffe1a8';
    ctx.fillText(GW.windLabel(region, state.wind || { x: region.wind }), w - 342, 118);

    // Banner and message.
    if (state.bannerTimer > 0 && state.banner) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 40px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(10,14,28,0.55)';
      var bw = ctx.measureText(state.banner).width + 44;
      GW.roundRectPath(ctx, w / 2 - bw / 2, 104, bw, 58, 14); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillText(state.banner, w / 2, 145);
    }
    if (state.messageTimer > 0 && state.message) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(10,14,28,0.6)';
      var mw = ctx.measureText(state.message).width + 36;
      GW.roundRectPath(ctx, w / 2 - mw / 2, 168, mw, 36, 10); ctx.fill();
      ctx.fillStyle = '#eaf4ff';
      ctx.fillText(state.message, w / 2, 192);
    }

    // Split choice card whenever a fork is next or the forecast is called up.
    var showCard = (gate && gate.split) || state.forecastCard > 0;
    if (showCard && state.phase === 'flying') GW.drawSplitCard(ctx, cam, state, forecast);

    if (state.camera === 'chase') {
      // Gauge cluster, bottom left.
      GW.drawGauge(ctx, 86, h - 128, 54, 'SPEED', lead.speed, 0, 90, 'm/s', state.mods.stallSpeed);
      GW.drawGauge(ctx, 208, h - 128, 54, 'ALT', lead.y, 0, 260, 'm');
      GW.drawGauge(ctx, 330, h - 128, 54, 'V/S', lead.vy, -15, 15, 'm/s');
      // Bars and throttle, bottom right.
      GW.plate(ctx, w - 330, h - 196, 312, 138, null);
      GW.drawBar(ctx, w - 306, h - 156, 264, 'FUEL',
        state.fuel / (GW.CONFIG.fuelCapacity + state.mods.fuelBonus),
        state.fuel < 12 ? '#ff5a4a' : '#ffb703',
        GW.fmt(state.fuel, 0) + ' L · ' + forecast.line3.split('= ')[1]);
      GW.drawBar(ctx, w - 306, h - 112, 264, 'HULL', state.hull / 100,
        state.hull < 30 ? '#ff5a4a' : '#7bf1a8', GW.fmt(state.hull, 0) + ' %');
      GW.drawBar(ctx, w - 306, h - 68, 264, 'THROTTLE', lead.throttle,
        '#12d6c3', Math.round(lead.throttle * 100) + ' % · burn ' +
        GW.fmt(GW.burnPerMin(lead.throttle, state.drafting, state.mods), 1) + ' L/min');
      // Cargo pips.
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffe1a8';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText('CARGO x' + state.cargoLeft +
        (state.cargoLeft > 0 ? '  (SPACE to drop)' : '  none left'), w - 306, h - 200 + 22);
    }

    GW.drawRouteStrip(ctx, cam, state);
    GW.drawCountsStrip(ctx, cam);
    if (lead.stalled && state.phase === 'flying') {
      ctx.textAlign = 'center';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillStyle = '#ff5a4a';
      ctx.fillText('STALL - PUSH THE NOSE DOWN (S)', w / 2, h * 0.34);
    }
  };

  // The choice card: both options priced in the open, current call highlighted.
  GW.drawSplitCard = function (ctx, cam, state, forecast) {
    var x = 18, y = 252, w = 392, h = 196;
    GW.plate(ctx, x, y, w, h, 'SPLIT CALL - CHOOSE WITH F, FLY YOUR GATE');
    var options = [
      {
        key: 'FORM', title: 'FORM UP', colour: '#ffb703',
        lines: ['Both thread ONE gate', '+' + forecast.formPoints +
          ' pts · draft kept', 'Burn ' + GW.fmt(forecast.draftBurn, 1) + ' L/min']
      },
      {
        key: 'SPLIT', title: 'SPLIT', colour: '#12d6c3',
        lines: ['You GOLD · Pip TEAL', '+' + forecast.splitPoints +
          ' pts · cargo bonus', 'Rejoin ' + forecast.rejoinMetres + ' m, no draft']
      }
    ];
    options.forEach(function (opt, i) {
      var ox = x + 14 + i * 190, oy = y + 40, ow = 176, oh = 118;
      var active = state.call === opt.key;
      ctx.fillStyle = active ? 'rgba(255,209,102,0.20)' : 'rgba(255,255,255,0.06)';
      GW.roundRectPath(ctx, ox, oy, ow, oh, 10); ctx.fill();
      ctx.strokeStyle = active ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = active ? 3 : 1.4;
      ctx.stroke();
      ctx.fillStyle = opt.colour;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(opt.title + (active ? ' ◀' : ''), ox + 12, oy + 30);
      ctx.fillStyle = '#eaf4ff';
      ctx.font = 'bold 13px system-ui, sans-serif';
      opt.lines.forEach(function (line, li) {
        ctx.fillText(line, ox + 12, oy + 56 + li * 21);
      });
    });
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.font = 'bold 13.5px system-ui, sans-serif';
    ctx.fillText(forecast.line2 + ' · F toggles the call', x + 14, y + h - 14);
  };

  // Mini route strip: 8 region dots, gates as ticks, both aircraft marked.
  GW.drawRouteStrip = function (ctx, cam, state) {
    var w = 430, x = cam.width / 2 - w / 2, y = cam.height - 104;
    GW.plate(ctx, x, y, w, 52, null);
    ctx.textAlign = 'center';
    GW.REGIONS.forEach(function (region, i) {
      var cx = x + 34 + i * 52;
      ctx.fillStyle = i < state.regionIndex ? '#7bf1a8' :
        i === state.regionIndex ? '#ffd166' : 'rgba(200,215,235,0.45)';
      ctx.beginPath(); ctx.arc(cx, y + 20, i === state.regionIndex ? 10 : 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#0c1122';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText(String(i + 1), cx, y + 24);
      ctx.fillStyle = 'rgba(220,230,245,0.85)';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText(region.name.split(' ')[0].toUpperCase(), cx, y + 44);
      if (i < 7) {
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + 11, y + 20); ctx.lineTo(cx + 41, y + 20);
        ctx.stroke();
      }
    });
    // Gate ticks for the current region.
    var gx = x + 34 + state.regionIndex * 52;
    state.course.gates.forEach(function (gate, i) {
      ctx.fillStyle = gate.done ? '#7bf1a8' : gate.split ? '#12d6c3' : '#ffb703';
      ctx.fillRect(gx - 18 + i * 7, y + 6, 4.5, 7);
    });
  };

  GW.drawCountsStrip = function (ctx, cam) {
    ctx.fillStyle = 'rgba(8,11,24,0.92)';
    ctx.fillRect(0, cam.height - 38, cam.width, 38);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(GW.CONFIG.title + '   ·   ' + GW.CONFIG.countsLine, cam.width / 2, cam.height - 13);
  };

  GW.drawLegend = function (ctx, cam) {
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px system-ui, sans-serif';
    GW.CONTROLS_LEGEND.forEach(function (line, i) {
      ctx.fillStyle = 'rgba(10,14,28,0.62)';
      var w = ctx.measureText(line).width + 22;
      GW.roundRectPath(ctx, 18, cam.height - 268 + i * 30, w, 25, 7);
      ctx.fill();
      ctx.fillStyle = '#dbeafe';
      ctx.fillText(line, 29, cam.height - 250 + i * 30);
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
