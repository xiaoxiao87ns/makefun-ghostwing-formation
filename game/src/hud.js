// Heads-up display: objective plate with the split forecast arithmetic, formation
// plate tracking Pip, the FORM UP / SPLIT choice card, gauges, bars, route strip,
// banner and message lines, and the counts strip along the bottom.
//
// Split-call focus: while a twin fork is next, GW.focusPresentation dims and
// shrinks the secondary HUD (gauges, bars, compass, route strip), the top
// plates drop their detail lines, and duplicate banner/message text is
// suppressed - one corridor, one headline, the choice card carries the numbers.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.drawHud = function (ctx, cam, state) {
    var w = cam.width, h = cam.height;
    var lead = state.lead, pip = state.pip;
    var gate = GW.currentGate(state);
    var region = state.course.region;
    var focus = GW.focusPresentation(state);
    var forecast = GW.splitForecast(state);
    // In focus the secondary HUD all but vanishes: the choice card's two
    // numbers are the one arithmetic read on screen.
    var secondaryAlpha = focus.active ? 0.13 : focus.secondaryAlpha;

    // Objective plate, top left. In focus it shrinks to region + objective +
    // progress; the draft arithmetic lives on the choice card instead.
    var plateH = focus.active ? 92 : 118;
    GW.plate(ctx, 18, 16, 392, plateH, region.name.toUpperCase() + '  ·  REGION ' +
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
    if (focus.plateDetail) {
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillStyle = '#bfe3ff';
      ctx.fillText(forecast.line1, 32, 92);
    }
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 14.5px system-ui, sans-serif';
    ctx.fillText(forecast.line3.replace('min drafting', 'min') +
      ' · SCORE ' + GW.ledgerTotal(state.ledger) +
      ' · MEDALS ' + GW.medalsEarned(state.ledger) + '/' + GW.totalMedals(),
      32, focus.active ? 92 : 116);

    // Compass, top centre - quiet while the fork has focus.
    ctx.globalAlpha = secondaryAlpha;
    GW.drawCompassStrip(ctx, w / 2, 16, GW.headingDegrees(lead));
    ctx.globalAlpha = 1;

    // Formation plate, top right: where Pip is, the draft, and the wake braid.
    // In focus the sortie detail line drops and the plate shrinks with it.
    var formH = focus.active ? 118 : 146;
    GW.plate(ctx, w - 356, 16, 338, formH, 'FORMATION - PIP');
    var pipDist = Math.round(GW.wingmanDistance(lead, pip));
    ctx.textAlign = 'left';
    ctx.fillStyle = state.drafting ? '#7bf1a8' : '#ffffff';
    ctx.font = 'bold 23px system-ui, sans-serif';
    var stateWord = state.drafting ? 'DRAFTING WITH PIP' :
      pip.mode === 'SPLIT' ? 'SPLIT - PIP ON HER GATE' :
      pip.mode === 'REJOIN' ? 'REJOIN ' + pipDist + ' m' : 'FORM UP ' + pipDist + ' m';
    ctx.fillText(stateWord, w - 342, 66);
    // Braid meter: label plus five level pips and the weave progress bar.
    var braid = state.braid || GW.freshBraid();
    ctx.fillStyle = braid.level > 0 ? '#ffd166' : '#bfe3ff';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(focus.active && braid.level > 0
      ? 'BRAID x' + braid.level + ' · +' + GW.braidValue(braid) + ' ON SPLIT'
      : GW.braidLabel(braid), w - 342, 94);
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
    if (!focus.active) {
      ctx.fillStyle = '#bfe3ff';
      ctx.font = 'bold 14.5px system-ui, sans-serif';
      ctx.fillText('Pip ' + pipDist + ' m · ' + state.call, w - 150, 118);
    }
    if (focus.plateDetail) {
      ctx.fillStyle = '#ffe1a8';
      ctx.font = 'bold 14.5px system-ui, sans-serif';
      ctx.fillText(state.sortie ? 'Sortie ' + state.sortie.id + ' · ' +
        state.sortie.wind.name + ' · ' + state.sortie.load.name : '', w - 342, 146);
    }

    // Banner and message - one headline at a time. In focus the choice card
    // is the headline, so a banner/message repeating it stays off screen; a
    // message that merely repeats the objective line is likewise dropped.
    if (state.bannerTimer > 0 && state.banner && !focus.suppressBanner) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 40px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(10,14,28,0.55)';
      var bw = ctx.measureText(state.banner).width + 44;
      GW.roundRectPath(ctx, w / 2 - bw / 2, 104, bw, 58, 14); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillText(state.banner, w / 2, 145);
    }
    var dupMessage = state.message && objective &&
      state.message.indexOf(objective) === 0;
    if (state.messageTimer > 0 && state.message &&
        !focus.suppressMessage && !dupMessage) {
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
    if (showCard && state.phase === 'flying') {
      GW.drawSplitCard(ctx, cam, state, forecast, focus.active ? 122 : 150);
    }

    if (state.camera === 'chase') {
      // Gauge cluster, bottom left - smaller and dimmer in focus.
      var gr = 54 * focus.gaugeScale;
      var gy = h - 128 * focus.gaugeScale - (focus.active ? 6 : 0);
      ctx.globalAlpha = secondaryAlpha;
      GW.drawGauge(ctx, 18 + gr + 14, gy, gr, 'SPEED', lead.speed, 0, 90, 'm/s', state.mods.stallSpeed);
      GW.drawGauge(ctx, 18 + gr * 3 + 36, gy, gr, 'ALT', lead.y, 0, 260, 'm');
      GW.drawGauge(ctx, 18 + gr * 5 + 58, gy, gr, 'V/S', lead.vy, -15, 15, 'm/s');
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
      ctx.globalAlpha = 1;
    }

    ctx.globalAlpha = secondaryAlpha;
    GW.drawRouteStrip(ctx, cam, state);
    ctx.globalAlpha = 1;
    GW.drawCountsStrip(ctx, cam);
    if (lead.stalled && state.phase === 'flying') {
      ctx.textAlign = 'center';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillStyle = '#ff5a4a';
      ctx.fillText('STALL - PUSH THE NOSE DOWN (S)', w / 2, h * 0.34);
    }
  };

  // The choice card, dominant: each option is a number disc, a title, one
  // huge headline total and a single short sub-line. The two totals are the
  // biggest numbers on screen - one decision, priced twice.
  GW.drawSplitCard = function (ctx, cam, state, forecast, topY) {
    var x = 18, y = topY || 150, w = 478, h = 224;
    GW.plate(ctx, x, y, w, h, 'SPLIT CALL - F TO CHOOSE, THEN FLY YOUR GATE');
    var rows = GW.splitCardRows(forecast, state.call);
    rows.forEach(function (row, i) {
      var oy = y + 38 + i * 92, oh = 84;
      ctx.fillStyle = row.active ? 'rgba(255,209,102,0.20)' : 'rgba(255,255,255,0.06)';
      GW.roundRectPath(ctx, x + 12, oy, w - 24, oh, 12); ctx.fill();
      ctx.strokeStyle = row.active ? '#ffd166' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = row.active ? 3.2 : 1.5;
      ctx.stroke();
      // Number disc.
      ctx.fillStyle = row.colour;
      ctx.beginPath(); ctx.arc(x + 48, oy + oh / 2, 25, 0, 7); ctx.fill();
      ctx.fillStyle = '#0c1122';
      ctx.font = 'bold 32px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(row.num, x + 48, oy + oh / 2 + 12);
      // Title, then the one sub-line under it.
      ctx.textAlign = 'left';
      ctx.fillStyle = row.colour;
      ctx.font = 'bold 29px system-ui, sans-serif';
      ctx.fillText(row.title + (row.active ? '  <- CALL' : ''), x + 88, oy + 38);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.fillText(row.chain, x + 88, oy + 68);
      // Headline total, huge, right-aligned in the row.
      ctx.textAlign = 'right';
      ctx.fillStyle = row.active ? '#ffd166' : '#eaf4ff';
      ctx.font = 'bold 56px system-ui, sans-serif';
      ctx.fillText(row.headline, x + w - 24, oy + 58);
    });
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
    // Fewer, bigger counts: the four headline numbers at poster size. The
    // full count line still lives in the title and README.
    ctx.fillStyle = 'rgba(8,11,24,0.92)';
    ctx.fillRect(0, cam.height - 48, cam.width, 48);
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'center';
    var text = GW.CONFIG.title + '   ·   48 GATES · 16 SPLIT CALLS · ' +
      '96 MEDALS · 1,152 SORTIES';
    var size = 26;
    ctx.font = 'bold ' + size + 'px system-ui, sans-serif';
    while (ctx.measureText(text).width > cam.width - 24 && size > 11) {
      size -= 0.5;
      ctx.font = 'bold ' + size + 'px system-ui, sans-serif';
    }
    ctx.fillText(text, cam.width / 2, cam.height - 16);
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
