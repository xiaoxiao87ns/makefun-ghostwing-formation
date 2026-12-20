// Lit round gauges with needles, a compass strip and labelled bars. Instruments
// should look flown, not drawn: brass bezels, glass glints, tick marks, red arcs.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.roundRectPath = function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  GW.plate = function (ctx, x, y, w, h, title) {
    ctx.fillStyle = 'rgba(12,17,34,0.82)';
    GW.roundRectPath(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (title) {
      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, x + 14, y + 22);
    }
  };

  GW.drawGauge = function (ctx, x, y, r, label, value, min, max, unit, dangerLow) {
    // Brass bezel and dark face.
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#141a2c';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    var start = Math.PI * 0.75, sweep = Math.PI * 1.5;
    // Danger arc.
    if (dangerLow !== undefined) {
      ctx.strokeStyle = '#e04a3a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, r - 6, start, start + sweep * (dangerLow - min) / (max - min));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(240,240,230,0.85)';
    ctx.fillStyle = 'rgba(240,240,230,0.9)';
    ctx.font = 'bold ' + Math.round(r * 0.26) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (var i = 0; i <= 8; i++) {
      var a = start + sweep * i / 8;
      var inner = i % 2 === 0 ? r - 13 : r - 9;
      ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
      ctx.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
      ctx.stroke();
    }
    // Needle.
    var frac = GW.clamp((value - min) / (max - min), 0, 1);
    var na = start + sweep * frac;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(na) * r * 0.18, y - Math.sin(na) * r * 0.18);
    ctx.lineTo(x + Math.cos(na) * (r - 12), y + Math.sin(na) * (r - 12));
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
    // Digital readout and label.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(r * 0.4) + 'px system-ui, sans-serif';
    ctx.fillText(String(Math.round(value)), x, y + r * 0.52);
    ctx.fillStyle = 'rgba(220,230,245,0.85)';
    ctx.font = 'bold ' + Math.round(r * 0.2) + 'px system-ui, sans-serif';
    ctx.fillText(label + (unit ? ' ' + unit : ''), x, y + r * 0.76);
    // Glass glint.
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.34, y - r * 0.42, r * 0.42, r * 0.2, -0.6, 0, 7);
    ctx.fill();
  };

  GW.drawCompassStrip = function (ctx, cx, y, headingDeg) {
    var w = 340, h = 40;
    GW.plate(ctx, cx - w / 2, y, w, h, null);
    ctx.save();
    GW.roundRectPath(ctx, cx - w / 2, y, w, h, 12);
    ctx.clip();
    ctx.textAlign = 'center';
    for (var d = -60; d <= 60; d += 15) {
      var deg = ((headingDeg + d) % 360 + 360) % 360;
      var x = cx + d * 2.6;
      var major = deg % 45 === 0;
      ctx.fillStyle = major ? '#ffd166' : 'rgba(220,230,245,0.7)';
      ctx.font = major ? 'bold 17px system-ui, sans-serif' : 'bold 12px system-ui, sans-serif';
      var label = major ? GW.compassPoint(deg) : String(Math.round(deg / 10));
      ctx.fillText(label, x, y + 26);
      ctx.fillRect(x - 1, y + 30, 2, 6);
    }
    ctx.restore();
    ctx.fillStyle = '#ff7a6e';
    ctx.beginPath();
    ctx.moveTo(cx - 7, y + 2); ctx.lineTo(cx + 7, y + 2); ctx.lineTo(cx, y + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(GW.fmt(headingDeg, 0) + '°', cx + w / 2 - 44, y + 26);
  };

  GW.drawBar = function (ctx, x, y, w, label, frac, colour, valueText) {
    ctx.fillStyle = 'rgba(220,230,245,0.92)';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, y - 5);
    ctx.textAlign = 'right';
    ctx.fillText(valueText, x + w, y - 5);
    ctx.fillStyle = 'rgba(10,14,28,0.75)';
    GW.roundRectPath(ctx, x, y, w, 15, 7); ctx.fill();
    ctx.fillStyle = colour;
    if (frac > 0.01) {
      GW.roundRectPath(ctx, x + 2, y + 2, Math.max(8, (w - 4) * GW.clamp(frac, 0, 1)), 11, 5);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    GW.roundRectPath(ctx, x, y, w, 15, 7); ctx.stroke();
  };
})(typeof window !== 'undefined' ? window : globalThis);
