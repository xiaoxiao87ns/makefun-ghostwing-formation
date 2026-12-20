// Cockpit view: a layered riveted dashboard, not a flat panel. Panel seams, screws,
// lit gauges with needles, a yoke that moves with roll, a throttle lever, windscreen
// frame with reflections, and the nose with its prop. Pip stays visible ahead-right
// through the glass because the world (and Pip) renders before this overlay.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.drawCockpit = function (ctx, cam, state) {
    var w = cam.width, h = cam.height;
    var lead = state.lead;
    var panelTop = h * 0.575;

    // Windscreen frame: pillars and a top rail, glass reflections over the world.
    ctx.fillStyle = '#232733';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(w * 0.2, panelTop);
    ctx.lineTo(0, panelTop + 40); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w * 0.8, panelTop);
    ctx.lineTo(w, panelTop + 40); ctx.closePath(); ctx.fill();
    ctx.fillRect(0, 0, w, 30);
    ctx.fillStyle = 'rgba(180,220,245,0.10)';
    ctx.beginPath();
    ctx.moveTo(w * 0.24, 30); ctx.lineTo(w * 0.44, 30);
    ctx.lineTo(w * 0.3, panelTop); ctx.lineTo(w * 0.16, panelTop);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.62, 30); ctx.lineTo(w * 0.72, 30);
    ctx.lineTo(w * 0.62, panelTop); ctx.lineTo(w * 0.54, panelTop);
    ctx.closePath(); ctx.fill();
    // Centre pillar.
    ctx.fillStyle = '#2c303c';
    ctx.fillRect(w / 2 - 7, 26, 14, panelTop - 20);

    // Nose and prop disc low in the windscreen.
    ctx.fillStyle = '#a11f26';
    ctx.beginPath();
    ctx.ellipse(w / 2, panelTop + 26, 118, 58, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(w / 2 - 9, panelTop - 30, 18, 34);
    ctx.fillStyle = 'rgba(240,240,235,0.20)';
    ctx.beginPath();
    ctx.ellipse(w / 2, panelTop - 6, 158, 54, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(w / 2, panelTop - 6);
    ctx.rotate(state.time * (6 + lead.throttle * 22));
    ctx.fillStyle = 'rgba(58,44,34,0.8)';
    ctx.beginPath(); ctx.ellipse(0, 0, 152, 11, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(w / 2, panelTop - 6, 17, 0, 7); ctx.fill();

    // Dashboard body with a leather glareshield lip.
    var panelGrad = ctx.createLinearGradient(0, panelTop, 0, h);
    panelGrad.addColorStop(0, '#3a3f4d');
    panelGrad.addColorStop(0.12, '#2b2f3a');
    panelGrad.addColorStop(1, '#1b1e28');
    ctx.fillStyle = panelGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, panelTop + 30);
    ctx.quadraticCurveTo(w / 2, panelTop - 46, w, panelTop + 30);
    ctx.lineTo(w, h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#12141c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, panelTop + 30);
    ctx.quadraticCurveTo(w / 2, panelTop - 46, w, panelTop + 30);
    ctx.stroke();

    // Panel seams and rivets.
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    [0.24, 0.5, 0.76].forEach(function (f) {
      ctx.beginPath();
      ctx.moveTo(w * f, panelTop + 44);
      ctx.lineTo(w * f, h - 16);
      ctx.stroke();
    });
    ctx.fillStyle = '#9aa2b2';
    for (var rx = 36; rx < w; rx += 64) {
      [panelTop + 52, h - 30].forEach(function (ry) {
        ctx.beginPath(); ctx.arc(rx, ry, 3.4, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx - 2.4, ry); ctx.lineTo(rx + 2.4, ry);
        ctx.stroke();
      });
    }

    // Six lit gauges across the panel.
    var gy = panelTop + 116, gr = 55;
    GW.drawGauge(ctx, w * 0.115, gy, gr, 'SPEED', lead.speed, 0, 90, 'm/s', state.mods.stallSpeed);
    GW.drawGauge(ctx, w * 0.265, gy, gr, 'ALT', lead.y, 0, 260, 'm');
    GW.drawGauge(ctx, w * 0.415, gy, gr, 'V/S', lead.vy, -15, 15, 'm/s');
    GW.drawGauge(ctx, w * 0.565, gy, gr, 'HDG', GW.headingDegrees(lead), 0, 360, 'deg');
    GW.drawGauge(ctx, w * 0.715, gy, gr, 'FUEL', state.fuel, 0, 80, 'L', 10);
    GW.drawGauge(ctx, w * 0.845, gy, gr, 'HULL', state.hull, 0, 100, '%', 25);

    // Warning lamps: DRAFT green, BRAID gold, SPLIT amber, STALL red.
    var braid = state.braid || GW.freshBraid();
    var lamps = [
      ['DRAFT -38%', state.drafting, '#7bf1a8'],
      ['BRAID x' + braid.level + ' +' + GW.braidValue(braid), braid.level > 0, '#ffd166'],
      ['PIP ' + state.pip.mode, state.pip.mode !== 'FORMATION', '#ffb703'],
      ['STALL', lead.stalled, '#ff5a4a']
    ];
    lamps.forEach(function (lamp, i) {
      var lx = w * 0.27 + i * 172, ly = panelTop + 44;
      ctx.fillStyle = lamp[1] ? lamp[2] : 'rgba(120,130,150,0.35)';
      ctx.beginPath(); ctx.arc(lx, ly, 9, 0, 7); ctx.fill();
      ctx.fillStyle = lamp[1] ? '#ffffff' : 'rgba(200,210,225,0.55)';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(lamp[0], lx + 15, ly + 5);
    });

    // Yoke, big and bottom-centre, turning with roll in front of the gauges.
    ctx.fillStyle = '#232733';
    ctx.fillRect(w / 2 - 15, h - 156, 30, 122);
    ctx.save();
    ctx.translate(w / 2, h - 150);
    ctx.rotate(lead.roll * 0.7);
    ctx.strokeStyle = '#14161e';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-132, -46);
    ctx.quadraticCurveTo(-74, 34, 0, 28);
    ctx.quadraticCurveTo(74, 34, 132, -46);
    ctx.stroke();
    ctx.strokeStyle = '#4a5268';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-132, -46);
    ctx.quadraticCurveTo(-74, 34, 0, 28);
    ctx.quadraticCurveTo(74, 34, 132, -46);
    ctx.stroke();
    // Grip wraps at both ends.
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 15;
    [-132, 132].forEach(function (gx) {
      ctx.beginPath();
      ctx.moveTo(gx, -46);
      ctx.lineTo(gx * 0.88, -26);
      ctx.stroke();
    });
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.arc(0, 28, 27, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 28, 27, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GW', 0, 34);
    ctx.restore();

    // Throttle quadrant on the right with a moving lever.
    var qx = w - 58, qy = panelTop + 210;
    ctx.fillStyle = '#14161e';
    GW.roundRectPath(ctx, qx - 30, qy - 86, 60, 150, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(220,230,245,0.85)';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THR', qx, qy - 66);
    var leverY = qy + 44 - lead.throttle * 92;
    ctx.strokeStyle = '#9aa2b2'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(qx, qy + 48); ctx.lineTo(qx, leverY); ctx.stroke();
    ctx.fillStyle = '#c1272d';
    ctx.beginPath(); ctx.arc(qx, leverY, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(Math.round(lead.throttle * 100) + '%', qx, qy + 66);
  };
})(typeof window !== 'undefined' ? window : globalThis);
