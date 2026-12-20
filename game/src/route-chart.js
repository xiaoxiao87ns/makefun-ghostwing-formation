// Route chart: 8 DIFFERENT region vignettes, each with its own terrain silhouette,
// landmark icon and weather tag, plus gates, split calls and cargo marked per leg.
// Both aircraft sit on the chart at the current region.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  function vignette(ctx, region, x, y, w, h, done, current) {
    // Sky.
    var grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, region.skyTop);
    grad.addColorStop(0.62, region.skyMid);
    grad.addColorStop(1, region.skyLow);
    ctx.fillStyle = grad;
    GW.roundRectPath(ctx, x, y, w, h, 12); ctx.fill();
    ctx.save();
    GW.roundRectPath(ctx, x, y, w, h, 12); ctx.clip();
    // Sun/moon.
    ctx.fillStyle = region.sun;
    ctx.beginPath();
    ctx.arc(x + w * 0.78, y + h * region.sunY * 0.7 + 12, 13, 0, 7);
    ctx.fill();
    if (region.id === 'aurora') {
      ctx.strokeStyle = 'rgba(123,241,168,0.75)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (var ax = 0; ax <= w; ax += 14) {
        var ay = y + 22 + Math.sin(ax * 0.05) * 9;
        if (ax === 0) ctx.moveTo(x + ax, ay); else ctx.lineTo(x + ax, ay);
      }
      ctx.stroke();
    }
    if (region.id === 'lantern') {
      ['#ffd166', '#ff7a9e', '#7bf1a8'].forEach(function (c, i) {
        ctx.strokeStyle = c; ctx.lineWidth = 2;
        for (var ray = 0; ray < 8; ray++) {
          var a = ray / 8 * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(x + w * (0.25 + i * 0.3), y + 34);
          ctx.lineTo(x + w * (0.25 + i * 0.3) + Math.cos(a) * 17, y + 34 + Math.sin(a) * 17);
          ctx.stroke();
        }
      });
    }
    // Terrain silhouette, shaped by region identity.
    ctx.fillStyle = region.hill;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    var steps = 16;
    for (var i = 0; i <= steps; i++) {
      var fx = i / steps;
      var lift;
      if (region.id === 'dune') lift = 0.34 + Math.sin(fx * 9.4) * 0.13;
      else if (region.id === 'canyon') lift = 0.3 + (Math.floor(fx * 4) % 2) * 0.3;
      else if (region.id === 'volcano') lift = 0.24 + Math.max(0, 0.62 - Math.abs(fx - 0.5) * 1.5);
      else if (region.id === 'pine') lift = 0.34 + Math.abs(Math.sin(fx * 12.6)) * 0.34;
      else if (region.id === 'aurora') lift = 0.3 + Math.sin(fx * 6.3) * 0.07;
      else if (region.id === 'storm') lift = 0.3 + Math.sin(fx * 15.7) * 0.11;
      else lift = 0.32 + Math.sin(fx * 7.9 + 1) * 0.14;
      ctx.lineTo(x + fx * w, y + h - lift * h);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // Ground band in the region's own palette.
    ctx.fillStyle = region.ground[0];
    ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
    ctx.fillStyle = region.ground[1];
    for (var patch = 0; patch < 5; patch++) {
      ctx.fillRect(x + patch * w / 5 + 3, y + h * 0.78, w / 10, h * 0.22);
    }
    // Landmark icon.
    drawIcon(ctx, region, x + w * 0.5, y + h * 0.8, h * 0.42);
    ctx.restore();
    // Frame and state.
    ctx.strokeStyle = current ? '#ffd166' : done ? '#7bf1a8' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = current ? 4 : 2;
    GW.roundRectPath(ctx, x, y, w, h, 12); ctx.stroke();
    if (done) {
      ctx.fillStyle = '#7bf1a8';
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('FLOWN ✓', x + w - 10, y + 24);
    }
  }

  function drawIcon(ctx, region, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    if (region.landmark === 'lighthouse') {
      for (var b = 0; b < 4; b++) {
        ctx.fillStyle = b % 2 ? '#f4ead2' : '#d64541';
        ctx.fillRect(-s * 0.13 + b * 1.5, -s * (b + 1) / 4, s * 0.26 - b * 3, s / 4 + 1);
      }
      ctx.fillStyle = '#ffe696';
      ctx.beginPath(); ctx.arc(0, -s * 1.05, s * 0.09, 0, 7); ctx.fill();
    } else if (region.landmark === 'mesa' || region.landmark === 'volcano') {
      ctx.fillStyle = region.landmark === 'mesa' ? '#c46a42' : '#574444';
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, 0); ctx.lineTo(-s * 0.3, -s * 0.8);
      ctx.lineTo(s * 0.3, -s * 0.8); ctx.lineTo(s * 0.62, 0);
      ctx.closePath(); ctx.fill();
      if (region.landmark === 'volcano') {
        ctx.fillStyle = '#ff6a2a';
        ctx.beginPath(); ctx.ellipse(0, -s * 0.8, s * 0.24, s * 0.07, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#ff8a3a'; ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(s * 0.06, -s * 0.78);
        ctx.quadraticCurveTo(s * 0.26, -s * 0.4, s * 0.4, -s * 0.04);
        ctx.stroke();
      }
    } else if (region.landmark === 'oasis') {
      ctx.fillStyle = '#2ec4b6';
      ctx.beginPath(); ctx.ellipse(0, -2, s * 0.62, s * 0.14, 0, 0, 7); ctx.fill();
      [-0.34, 0, 0.34].forEach(function (off) {
        ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(off * s, 0);
        ctx.quadraticCurveTo(off * s + 4, -s * 0.4, off * s + 9, -s * 0.72);
        ctx.stroke();
        ctx.strokeStyle = '#2e8b57'; ctx.lineWidth = 3;
        for (var f = 0; f < 5; f++) {
          var a = f / 5 * Math.PI;
          ctx.beginPath();
          ctx.moveTo(off * s + 9, -s * 0.72);
          ctx.lineTo(off * s + 9 + Math.cos(a) * s * 0.3, -s * 0.72 - Math.sin(a) * s * 0.2 + 5);
          ctx.stroke();
        }
      });
    } else if (region.landmark === 'firetower') {
      ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 3.4;
      [[-0.3, -0.08], [0.3, 0.08]].forEach(function (leg) {
        ctx.beginPath();
        ctx.moveTo(leg[0] * s, 0); ctx.lineTo(leg[1] * s, -s * 0.66); ctx.stroke();
      });
      ctx.fillStyle = '#8a6a4a';
      ctx.fillRect(-s * 0.24, -s * 0.92, s * 0.48, s * 0.28);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(-s * 0.15, -s * 0.86, s * 0.3, s * 0.14);
      ctx.fillStyle = '#5a3a2a';
      ctx.beginPath();
      ctx.moveTo(-s * 0.32, -s * 0.92); ctx.lineTo(0, -s * 1.1); ctx.lineTo(s * 0.32, -s * 0.92);
      ctx.closePath(); ctx.fill();
      [-0.55, 0.55].forEach(function (off) {
        ctx.fillStyle = '#1f4a2e';
        ctx.beginPath();
        ctx.moveTo(off * s, -s * 0.62);
        ctx.lineTo(off * s - s * 0.17, 0);
        ctx.lineTo(off * s + s * 0.17, 0);
        ctx.closePath(); ctx.fill();
      });
    } else if (region.landmark === 'stormwall') {
      ctx.fillStyle = '#2c4258';
      [-0.34, 0, 0.34].forEach(function (off, i) {
        ctx.beginPath();
        ctx.ellipse(off * s, -s * (0.66 + (i % 2) * 0.12), s * 0.36, s * 0.24, 0, 0, 7);
        ctx.fill();
      });
      ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.55);
      ctx.lineTo(-s * 0.05, -s * 0.3);
      ctx.lineTo(s * 0.07, -s * 0.3);
      ctx.lineTo(-s * 0.09, -s * 0.02);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(190,220,235,0.8)'; ctx.lineWidth = 2;
      for (var r = 0; r < 6; r++) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.5 + r * s * 0.2, -s * 0.42);
        ctx.lineTo(-s * 0.56 + r * s * 0.2, -s * 0.2);
        ctx.stroke();
      }
    } else if (region.landmark === 'icelake') {
      ctx.fillStyle = '#a8d8ea';
      ctx.beginPath(); ctx.ellipse(0, -3, s * 0.72, s * 0.16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#eaf6fb';
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, 0); ctx.lineTo(-s * 0.14, -s * 0.5); ctx.lineTo(s * 0.14, 0);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.1, 0); ctx.lineTo(s * 0.34, -s * 0.36); ctx.lineTo(s * 0.56, 0);
      ctx.closePath(); ctx.fill();
    } else if (region.landmark === 'lanternvillage') {
      [-0.42, -0.14, 0.14, 0.42].forEach(function (off, i) {
        var hh = s * (0.4 + (i % 2) * 0.16);
        ctx.fillStyle = '#3a3350';
        ctx.fillRect(off * s - s * 0.11, -hh, s * 0.22, hh);
        ctx.fillStyle = '#ffd98a';
        ctx.fillRect(off * s - s * 0.04, -hh + 7, s * 0.08, s * 0.09);
        ctx.fillStyle = i % 2 ? '#ffb347' : '#ff7a6e';
        ctx.beginPath();
        ctx.ellipse(off * s + s * 0.17, -s * 0.52, s * 0.065, s * 0.09, 0, 0, 7);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  GW.drawRouteChart = function (ctx, cam, state) {
    var w = cam.width, h = cam.height;
    ctx.fillStyle = '#101830';
    ctx.fillRect(0, 0, w, h);
    // Parchment-like panel.
    ctx.fillStyle = '#16203f';
    GW.roundRectPath(ctx, 26, 22, w - 52, h - 96, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.6)';
    ctx.lineWidth = 2.4; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('GHOSTWING FORMATION - ROUTE CHART', w / 2, 74);
    ctx.fillStyle = '#dbeafe';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('8 regions · 6 gates each · twin split calls at gates 2 and 5 · cargo rings on marked legs',
      w / 2, 104);

    var cardW = (w - 52 - 5 * 16) / 4, cardH = 218;
    GW.REGIONS.forEach(function (region, i) {
      var col = i % 4, row = Math.floor(i / 4);
      var x = 42 + col * (cardW + 16), y = 126 + row * (cardH + 62);
      vignette(ctx, region, x, y, cardW, cardH, i < state.regionIndex, i === state.regionIndex);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText((i + 1) + '. ' + region.name, x + 4, y + cardH + 26);
      ctx.fillStyle = '#9fc3e8';
      ctx.font = 'bold 13.5px system-ui, sans-serif';
      ctx.fillText(region.weather + ' · cargo x' + region.cargo, x + 4, y + cardH + 47);
      // Gate / split / cargo marks along the card foot.
      for (var g = 0; g < 6; g++) {
        var gx = x + cardW - 100 + g * 16.5;
        var isSplit = GW.CONFIG.splitGateIndexes.indexOf(g) >= 0;
        if (isSplit) {
          ctx.fillStyle = '#ffb703';
          ctx.beginPath(); ctx.arc(gx - 4, y + cardH + 42, 5.5, 0, 7); ctx.fill();
          ctx.fillStyle = '#12d6c3';
          ctx.beginPath(); ctx.arc(gx + 5, y + cardH + 42, 5.5, 0, 7); ctx.fill();
        } else {
          ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(gx, y + cardH + 42, 6, 0, 7); ctx.stroke();
        }
      }
      // Flight path dashes between cards.
      if (col < 3) {
        ctx.strokeStyle = 'rgba(255,209,102,0.75)';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(x + cardW + 2, y + cardH / 2);
        ctx.lineTo(x + cardW + 14, y + cardH / 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    // Both aircraft parked on the current region card.
    var curCol = state.regionIndex % 4, curRow = Math.floor(state.regionIndex / 4);
    var ax = 42 + curCol * (cardW + 16) + cardW * 0.34;
    var ay = 126 + curRow * (cardH + 62) + 96;
    GW.drawAircraft(ctx, ax, ay, 132, -0.12, 0, GW.PAINT.lead, state.time * 18, 'YOU');
    GW.drawAircraft(ctx, ax + cardW * 0.42, ay - 20, 100, 0.14, 0, GW.PAINT.pip, state.time * 19, 'PIP');
    // Slipstream dashed link between them.
    ctx.strokeStyle = 'rgba(123,241,168,0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(ax + 52, ay - 8);
    ctx.lineTo(ax + cardW * 0.42 - 40, ay - 30);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe1a8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('Gold + teal pair = split call · ring = gate · M or ENTER to fly', w / 2, h - 92);
    GW.drawCountsStrip(ctx, cam);
  };
})(typeof window !== 'undefined' ? window : globalThis);
