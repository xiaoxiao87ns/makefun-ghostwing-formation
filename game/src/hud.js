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
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(forecast.line3.replace('min drafting', 'min draft') +
      ' · SCORE ' + GW.ledgerTotal(state.ledger) +
      ' · MEDALS ' + GW.medalsEarned(state.ledger) + '/' + GW.totalMedals(), 32, 116);

    // Compass, top centre.
    GW.drawCompassStrip(ctx, w / 2, 16, GW.headingDegrees(lead));

    // Formation plate, top right: where Pip is, the draft, and the wake braid.
    GW.plate(ctx, w - 356, 16, 338, 146, 'FORMATION - PIP');
    var pipDist = Math.round(GW.wingmanDistance(lead, pip));
    ctx.textAlign = 'left';
    ctx.fillStyle = state.drafting ? '#7bf1a8' : '#ffffff';
    ctx.font = 'bold 23px system-ui, sans-serif';
    var stateWord = state.drafting ? 'DRAFTING -38% BURN' :
      pip.mode === 'SPLIT' ? 'SPLIT - PIP ON HER GATE' :
      pip.mode === 'REJOIN' ? 'REJOIN ' + pipDist + ' m' : 'FORM UP ' + pipDist + ' m';
    ctx.fillText(stateWord, w - 342, 66);
    // Braid meter: label plus five level pips and the weave progress bar.
    var braid = state.braid || GW.freshBraid();
    ctx.fillStyle = braid.level > 0 ? '#ffd166' : '#bfe3ff';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(GW.braidLabel(braid), w - 342, 94);
    for (var bp = 0; bp < GW.BRAID.maxLevel; bp++) {
      var bx = w - 342 + bp * 34;
      ctx.fillStyle = bp < braid.level ? (bp % 2 ? '#12d6c3' : '#ffd166') :
        'rgba(200,215,235,0.25)';
      ctx.beginPath(); ctx.arc(bx + 11, 112, 10, 0, 7); ctx.fill();
      if (bp === braid.level && braid.level < GW.BRAID.maxLevel) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx + 11, 112, 12.5, -Math.PI / 2,
          -Math.PI / 2 + braid.progress * Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#bfe3ff';
    ctx.font = 'bold 14.5px system-ui, sans-serif';
    ctx.fillText('Pip ' + pipDist + ' m · call ' + state.call, w - 166, 118);
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 14.5px system-ui, sans-serif';
    ctx.fillText(state.sortie ? 'Sortie ' + state.sortie.id + ' · ' +
      state.sortie.wind.name + ' · ' + state.sortie.load.name : '', w - 342, 146);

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

  // The choice card: two numbered forecast chains, each option priced step by
  // step - draft and braid growth against twin gates, the bank and the rejoin.
  GW.drawSplitCard = function (ctx, cam, state, forecast) {
    var x = 18, y = 238, w = 478, h = 238;
    GW.plate(ctx, x, y, w, h, 'SPLIT CALL - CHOOSE WITH F, THEN FLY YOUR GATE');
    var rows = [
      {
        key: 'FORM', num: '1', title: 'FORM UP', colour: '#ffb703',
        chain: forecast.chain1,
        tail: '+' + forecast.formPoints + ' pts, draft kept'
      },
      {
        key: 'SPLIT', num: '2', title: 'SPLIT', colour: '#12d6c3',
        chain: forecast.chain2,
        tail: 'no draft until Pip rejoins'
      }
    ];
    rows.forEach(function (row, i) {
      var oy = y + 36 + i * 92, oh = 84;
      var active = state.call === row.key;
      ctx.fillStyle = active ? 'rgba(255,209,102,0.20)' : 'rgba(255,255,255,0.06)';
      GW.roundRectPath(ctx, x + 12, oy, w - 24, oh, 12); ctx.fill();
      ctx.strokeStyle = active ? '#ffd166' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = active ? 3.2 : 1.5;
      ctx.stroke();
      // Big number disc.
      ctx.fillStyle = row.colour;
      ctx.beginPath(); ctx.arc(x + 44, oy + oh / 2, 24, 0, 7); ctx.fill();
      ctx.fillStyle = '#0c1122';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(row.num, x + 44, oy + oh / 2 + 11);
      // Title plus the consequence chain, split across two lines at the arrows.
      ctx.textAlign = 'left';
      ctx.fillStyle = row.colour;
      ctx.font = 'bold 25px system-ui, sans-serif';
      ctx.fillText(row.title + (active ? '  <- CALL' : ''), x + 82, oy + 30);
      var segments = row.chain.split(' -> ').slice(1); // drop "1 FORM UP"
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17.5px system-ui, sans-serif';
      ctx.fillText(segments.slice(0, 2).join(' -> '), x + 82, oy + 56);
      ctx.fillStyle = '#bfe3ff';
      ctx.fillText('-> ' + segments.slice(2).join(' -> ') + ' · ' + row.tail,
        x + 82, oy + 78);
    });
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 14.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('F toggles the call · braid holds until banked, never decays',
      x + 14, y + h - 12);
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
    ctx.textAlign = 'center';
    var text = GW.CONFIG.title + '   ·   ' + GW.CONFIG.countsLine;
    var size = 19;
    ctx.font = 'bold ' + size + 'px system-ui, sans-serif';
    while (ctx.measureText(text).width > cam.width - 24 && size > 11) {
      size -= 0.5;
      ctx.font = 'bold ' + size + 'px system-ui, sans-serif';
    }
    ctx.fillText(text, cam.width / 2, cam.height - 13);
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
