// Flight-recorder ledger and end screens: per-region stamps, the score arithmetic
// in the open, and three part upgrades drawn as physical parts to choose from.
// Title, pause, win and loss all live here too.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  // Draw one upgrade part as a physical object.
  GW.drawPart = function (ctx, part, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    if (part === 'fin') {
      ctx.fillStyle = '#12d6c3';
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, s * 0.34);
      ctx.quadraticCurveTo(-s * 0.1, -s * 0.52, s * 0.42, -s * 0.4);
      ctx.quadraticCurveTo(s * 0.3, s * 0.1, s * 0.5, s * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, s * 0.22);
      ctx.quadraticCurveTo(0, -s * 0.3, s * 0.34, -s * 0.26);
      ctx.stroke();
    } else if (part === 'prop') {
      ctx.save(); ctx.rotate(0.6);
      ctx.fillStyle = '#8a5a36';
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.15, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.15, s * 0.62, 0, 0, 7); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.14, 0, 7); ctx.fill();
    } else if (part === 'spar') {
      ctx.fillStyle = '#d9b380';
      ctx.fillRect(-s * 0.62, -s * 0.1, s * 1.24, s * 0.2);
      ctx.fillStyle = '#b98d54';
      for (var i = 0; i < 5; i++) ctx.fillRect(-s * 0.55 + i * s * 0.26, -s * 0.1, s * 0.07, s * 0.2);
    } else if (part === 'winch') {
      ctx.strokeStyle = '#9aa2b2'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, s * 0.05); ctx.stroke();
      ctx.fillStyle = '#5a4632';
      ctx.beginPath(); ctx.arc(0, -s * 0.34, s * 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#c98d45';
      ctx.fillRect(-s * 0.3, s * 0.08, s * 0.6, s * 0.46);
      ctx.fillStyle = '#8a5f2a';
      ctx.fillRect(-s * 0.3, s * 0.26, s * 0.6, s * 0.1);
    } else if (part === 'glass') {
      ctx.fillStyle = '#9fd8ea';
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, s * 0.36);
      ctx.quadraticCurveTo(-s * 0.44, -s * 0.5, 0, -s * 0.52);
      ctx.quadraticCurveTo(s * 0.44, -s * 0.5, s * 0.5, s * 0.36);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.2, -s * 0.18, s * 0.12, s * 0.28, -0.4, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-s * 0.52, s * 0.38); ctx.lineTo(s * 0.52, s * 0.38);
      ctx.stroke();
    } else if (part === 'tank') {
      ctx.fillStyle = '#e04a3a';
      GW.roundRectPath(ctx, -s * 0.34, -s * 0.5, s * 0.68, s * 1.0, s * 0.2); ctx.fill();
      ctx.fillStyle = '#7e1a20';
      ctx.fillRect(-s * 0.34, -s * 0.12, s * 0.68, s * 0.14);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-s * 0.1, -s * 0.66, s * 0.2, s * 0.18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold ' + Math.round(s * 0.3) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+18L', 0, s * 0.34);
    } else if (part === 'coil') {
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 6;
      for (var ring = 0; ring < 3; ring++) {
        ctx.beginPath();
        ctx.arc(0, 0, s * (0.2 + ring * 0.17), 0, 7);
        ctx.stroke();
      }
      ctx.fillStyle = '#12d6c3';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, 7); ctx.fill();
    } else if (part === 'patch') {
      ctx.fillStyle = '#e8dcc4';
      GW.roundRectPath(ctx, -s * 0.52, -s * 0.4, s * 1.04, s * 0.8, 8); ctx.fill();
      ctx.strokeStyle = '#c1272d'; ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      GW.roundRectPath(ctx, -s * 0.42, -s * 0.3, s * 0.84, s * 0.6, 6); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#8a4a3a';
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 0.16); ctx.lineTo(s * 0.2, s * 0.16);
      ctx.moveTo(s * 0.2, -s * 0.16); ctx.lineTo(-s * 0.2, s * 0.16);
      ctx.stroke();
    } else if (part === 'tab') {
      ctx.fillStyle = '#12a5b4';
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, s * 0.3);
      ctx.lineTo(-s * 0.2, -s * 0.34);
      ctx.lineTo(s * 0.34, -s * 0.34);
      ctx.lineTo(s * 0.62, s * 0.3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-s * 0.62, s * 0.3, s * 1.24, s * 0.13);
    } else { // ledger
      ctx.fillStyle = '#5a3a2a';
      GW.roundRectPath(ctx, -s * 0.4, -s * 0.54, s * 0.8, s * 1.08, 7); ctx.fill();
      ctx.fillStyle = '#f4ead2';
      ctx.fillRect(-s * 0.3, -s * 0.44, s * 0.6, s * 0.88);
      ctx.fillStyle = '#8a6a3a';
      for (var line = 0; line < 5; line++) {
        ctx.fillRect(-s * 0.22, -s * 0.3 + line * s * 0.16, s * 0.44, 3.4);
      }
      ctx.fillStyle = '#c1272d';
      ctx.beginPath(); ctx.arc(s * 0.14, s * 0.3, s * 0.13, 0, 7); ctx.fill();
    }
    // Detail pass: bolts, gauges, grain and clasps so parts read as hardware.
    ctx.fillStyle = '#d7dde8';
    function bolt(bx, by) {
      ctx.beginPath(); ctx.arc(bx, by, s * 0.045, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx - s * 0.03, by); ctx.lineTo(bx + s * 0.03, by);
      ctx.stroke();
    }
    if (part === 'fin') {
      bolt(-s * 0.36, s * 0.24); bolt(s * 0.36, s * 0.24); bolt(0, -s * 0.34);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, s * 0.28);
      ctx.quadraticCurveTo(s * 0.05, -s * 0.18, s * 0.3, -s * 0.3);
      ctx.stroke();
    } else if (part === 'prop') {
      bolt(-s * 0.09, -s * 0.09); bolt(s * 0.09, -s * 0.09);
      bolt(-s * 0.09, s * 0.09); bolt(s * 0.09, s * 0.09);
      ctx.fillStyle = '#ffd166';
      ctx.save(); ctx.rotate(0.6);
      ctx.fillRect(s * 0.5, -s * 0.13, s * 0.1, s * 0.26);
      ctx.fillRect(-s * 0.6, -s * 0.13, s * 0.1, s * 0.26);
      ctx.restore();
    } else if (part === 'spar') {
      ctx.strokeStyle = 'rgba(122,84,40,0.7)'; ctx.lineWidth = 2;
      [-0.04, 0.03].forEach(function (off) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.6, off * s);
        ctx.bezierCurveTo(-s * 0.2, off * s + 3, s * 0.2, off * s - 3, s * 0.6, off * s);
        ctx.stroke();
      });
      bolt(-s * 0.5, 0); bolt(s * 0.5, 0);
    } else if (part === 'winch') {
      ctx.strokeStyle = '#d7dde8'; ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(s * 0.12, s * 0.02, s * 0.09, Math.PI * 0.2, Math.PI * 1.5);
      ctx.stroke();
      ctx.fillStyle = '#f4ead2';
      ctx.font = 'bold ' + Math.round(s * 0.2) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MAIL', 0, s * 0.42);
    } else if (part === 'glass') {
      bolt(-s * 0.44, s * 0.3); bolt(s * 0.44, s * 0.3); bolt(0, s * 0.3);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(s * 0.16, -s * 0.36); ctx.lineTo(s * 0.3, s * 0.1);
      ctx.stroke();
    } else if (part === 'tank') {
      ctx.strokeStyle = '#5a4632'; ctx.lineWidth = s * 0.07;
      [-0.36, 0.44].forEach(function (off) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.36, off * s); ctx.lineTo(s * 0.36, off * s);
        ctx.stroke();
      });
      ctx.fillStyle = '#f4ead2';
      ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.32, s * 0.11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c1272d'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(s * 0.18, -s * 0.32); ctx.lineTo(s * 0.24, -s * 0.39);
      ctx.stroke();
    } else if (part === 'coil') {
      ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 2.6;
      [[-0.52, -0.4], [0.52, -0.34], [0.46, 0.44]].forEach(function (pt) {
        ctx.beginPath();
        ctx.moveTo(pt[0] * s, pt[1] * s);
        ctx.lineTo(pt[0] * s + 6, pt[1] * s + 9);
        ctx.lineTo(pt[0] * s + 1, pt[1] * s + 10);
        ctx.lineTo(pt[0] * s + 8, pt[1] * s + 20);
        ctx.stroke();
      });
    } else if (part === 'patch') {
      bolt(-s * 0.44, -s * 0.32); bolt(s * 0.44, -s * 0.32);
      bolt(-s * 0.44, s * 0.32); bolt(s * 0.44, s * 0.32);
    } else if (part === 'tab') {
      bolt(-s * 0.42, s * 0.36); bolt(0, s * 0.36); bolt(s * 0.42, s * 0.36);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, s * 0.18); ctx.lineTo(s * 0.4, -s * 0.24);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#c9a44a';
      ctx.fillRect(s * 0.3, -s * 0.08, s * 0.14, s * 0.16);
      ctx.strokeStyle = 'rgba(90,58,42,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.44); ctx.lineTo(-s * 0.3, s * 0.44);
      ctx.stroke();
    }
    ctx.restore();
  };

  GW.drawLedgerPanel = function (ctx, cam, state, x, y, w, h, heading) {
    ctx.fillStyle = 'rgba(16,22,44,0.94)';
    GW.roundRectPath(ctx, x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.65)';
    ctx.lineWidth = 2.4; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(heading, x + 24, y + 40);
    // Per-region stamps, one compact line each.
    var sy = y + 70;
    state.ledger.regions.forEach(function (rec, i) {
      ctx.fillStyle = rec.stamp === 'LOST' ? '#ff8a7a' : '#ffffff';
      ctx.font = 'bold 15.5px system-ui, sans-serif';
      ctx.fillText((i + 1) + '. ' + rec.region, x + 24, sy);
      ctx.fillStyle = '#9fc3e8';
      ctx.font = 'bold 13.5px system-ui, sans-serif';
      ctx.fillText('gates ' + rec.gates + '/6 splits ' + rec.splits +
        ' cargo +' + rec.cargo +
        ' medals ' + GW.medalCountForRegion(rec) + '/12', x + 196, sy);
      ctx.fillStyle = rec.stamp === 'LOST' ? '#ff5a4a' : '#7bf1a8';
      ctx.font = 'bold 13.5px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(rec.stamp || '', x + w - 24, sy);
      ctx.textAlign = 'left';
      sy += 26;
    });
    // Score arithmetic.
    sy += 6;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.moveTo(x + 24, sy - 14); ctx.lineTo(x + w - 24, sy - 14); ctx.stroke();
    GW.ledgerLines(state.ledger).forEach(function (line, i, arr) {
      var last = i === arr.length - 1;
      ctx.fillStyle = last ? '#ffd166' : '#eaf4ff';
      ctx.font = last ? 'bold 23px system-ui, sans-serif' : 'bold 16px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(line[0], x + 24, sy);
      ctx.fillStyle = '#9fc3e8';
      ctx.font = 'bold 13.5px system-ui, sans-serif';
      ctx.fillText(line[1], x + 232, sy);
      ctx.textAlign = 'right';
      ctx.fillStyle = last ? '#ffd166' : '#ffffff';
      ctx.font = last ? 'bold 25px system-ui, sans-serif' : 'bold 16.5px system-ui, sans-serif';
      ctx.fillText(line[2], x + w - 24, sy);
      ctx.textAlign = 'left';
      sy += last ? 30 : 23.5;
    });
    return sy;
  };

  // Upgrade choice over the landed scene: three part cards, keys 1-3 or click.
  GW.drawUpgradeChoice = function (ctx, cam, state) {
    var w = cam.width;
    ctx.fillStyle = 'rgba(8,11,24,0.45)';
    ctx.fillRect(0, 0, w, cam.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 38px system-ui, sans-serif';
    ctx.fillText((state.lastLanding ? state.lastLanding.grade : 'LANDED') +
      ' +' + (state.lastLanding ? state.lastLanding.total : 0) +
      ' - FIT ONE PART BEFORE ' + GW.regionAt(state.regionIndex + 1).name.toUpperCase(), w / 2, 84);
    ctx.fillStyle = '#dbeafe';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(state.lastLanding ? state.lastLanding.line : '', w / 2, 114);
    state.choices.forEach(function (part, i) {
      var cw = 330, ch = 300;
      var x = w / 2 + (i - 1) * (cw + 28) - cw / 2, y = 150;
      ctx.fillStyle = 'rgba(16,22,44,0.95)';
      GW.roundRectPath(ctx, x, y, cw, ch, 16); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.6; ctx.stroke();
      GW.drawPart(ctx, part.part, x + cw / 2, y + 104, 92);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 23px system-ui, sans-serif';
      ctx.fillText(part.name, x + cw / 2, y + 216);
      ctx.fillStyle = '#bfe3ff';
      ctx.font = 'bold 16px system-ui, sans-serif';
      // Wrap the blurb by hand into two lines.
      var words = part.blurb.split(' '), line1 = '', line2 = '';
      words.forEach(function (word) {
        if ((line1 + ' ' + word).length < 30) line1 += (line1 ? ' ' : '') + word;
        else line2 += (line2 ? ' ' : '') + word;
      });
      ctx.fillText(line1, x + cw / 2, y + 244);
      ctx.fillText(line2, x + cw / 2, y + 266);
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 19px system-ui, sans-serif';
      ctx.fillText('PRESS ' + (i + 1), x + cw / 2, y + ch - 16);
    });
    GW.drawCountsStrip(ctx, cam);
  };

  GW.drawTitle = function (ctx, cam, state) {
    var w = cam.width;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8,11,24,0.42)';
    ctx.fillRect(0, 0, w, 252);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('GHOSTWING FORMATION', w / 2, 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Draft your wingman to save fuel, or split through twin gates to score double', w / 2, 132);
    ctx.fillStyle = '#bfe3ff';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('Pip flies formation ahead-right. Draft her wake braid: burn -38%, braid weaves to x5.', w / 2, 164);
    ctx.fillText('At 16 split calls: form up +100 and keep weaving, or split +250 and bank braid +50 a level.', w / 2, 192);
    ctx.fillStyle = '#7bf1a8';
    ctx.font = 'bold 27px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER TO FLY  ·  M FOR ROUTE CHART', w / 2, 236);
    GW.drawLegend(ctx, cam);
    GW.drawCountsStrip(ctx, cam);
  };

  GW.drawEndScreen = function (ctx, cam, state, won) {
    var w = cam.width, h = cam.height;
    ctx.fillStyle = won ? 'rgba(10,20,16,0.5)' : 'rgba(24,10,12,0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? '#7bf1a8' : '#ff8a7a';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText(won ? 'TOUR COMPLETE - BOTH HOME' : 'FLIGHT RECORDER', w / 2, 78);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(won
      ? 'Eight regions, lanterns below, Pip on your wing all the way in.'
      : state.lossReason, w / 2, 112);
    GW.drawLedgerPanel(ctx, cam, state, w / 2 - 430, 132, 860, h - 240,
      'FLIGHT-RECORDER LEDGER');
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER TO FLY THE TOUR AGAIN', w / 2, h - 66);
    GW.drawCountsStrip(ctx, cam);
  };

  GW.drawPause = function (ctx, cam) {
    ctx.fillStyle = 'rgba(8,11,24,0.55)';
    ctx.fillRect(0, 0, cam.width, cam.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText('PAUSED', cam.width / 2, cam.height / 2 - 10);
    ctx.fillStyle = '#dbeafe';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('P to resume · M route chart · C camera', cam.width / 2, cam.height / 2 + 34);
    GW.drawCountsStrip(ctx, cam);
  };
})(typeof window !== 'undefined' ? window : globalThis);
