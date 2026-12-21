// Terrain: projected patchwork ground in each region's palette, a winding river or
// road, forest and village detail near the course, cargo rings and the runway strip.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  function poly(ctx, points, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    points.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath(); ctx.fill();
  }
  GW.fillPoly = poly;

  GW.drawTerrain = function (ctx, cam, state) {
    var region = state.course.region;
    // Base ground below the horizon so no sky ever shows through gaps.
    ctx.fillStyle = region.ground[2];
    ctx.fillRect(0, cam.horizon - 4, cam.width, cam.height - cam.horizon + 4);

    // Distant ridge silhouette, shaped per region.
    GW.drawRidges(ctx, cam, region, state.lead.z);

    // Patchwork cells marching to the horizon, far rows first.
    var cell = 150;
    var zStart = Math.floor((cam.z - 120) / cell) * cell;
    var rows = 17, cols = 15;
    for (var r = rows - 1; r >= 0; r--) {
      var z0 = zStart + r * cell, z1 = z0 + cell;
      for (var c = -cols; c < cols; c++) {
        var x0 = c * cell + Math.floor(cam.x / cell) * 0; // world-anchored columns
        var corners = [
          GW.project(cam, x0, 0, z0), GW.project(cam, x0 + cell, 0, z0),
          GW.project(cam, x0 + cell, 0, z1), GW.project(cam, x0, 0, z1)
        ];
        if (corners.some(function (p) { return !p; })) continue;
        var pick = Math.floor(GW.hash2(c, Math.floor(z0 / cell), region.id.length) * region.ground.length);
        poly(ctx, corners, region.ground[pick % region.ground.length]);
      }
    }
    GW.drawRiverOrRoad(ctx, cam, region);
    GW.drawGroundDetail(ctx, cam, state);
    GW.drawCargoRings(ctx, cam, state);
    GW.drawRunway(ctx, cam, state);
  };

  GW.drawRidges = function (ctx, cam, region, leadZ) {
    ctx.fillStyle = region.hill;
    ctx.beginPath();
    ctx.moveTo(0, cam.horizon + 6);
    for (var x = 0; x <= cam.width; x += 40) {
      var phase = x * 0.008 + region.id.length * 2.1 + leadZ * 0.00012;
      var amp = region.id === 'canyon' || region.id === 'volcano' ? 86 :
        region.id === 'pine' ? 104 : region.id === 'dune' ? 44 : 58;
      var y = cam.horizon - 8 - Math.abs(Math.sin(phase)) * amp -
        Math.sin(phase * 2.7) * amp * 0.28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(cam.width, cam.horizon + 6);
    ctx.closePath(); ctx.fill();
    // Snow caps / pale crests on the high regions.
    if (region.id === 'pine' || region.id === 'aurora') {
      ctx.fillStyle = 'rgba(240,248,252,0.85)';
      for (var i = 0; i < 7; i++) {
        var px = (i / 7) * cam.width + 60;
        var py = cam.horizon - 86 - Math.sin(i * 2.2) * 22;
        ctx.beginPath();
        ctx.moveTo(px - 26, py + 22); ctx.lineTo(px, py); ctx.lineTo(px + 26, py + 22);
        ctx.closePath(); ctx.fill();
      }
    }
  };

  GW.drawRiverOrRoad = function (ctx, cam, region) {
    // Sunlit water where the region has it: a wide glow, a saturated cyan
    // body and a near-white glitter core, so the lower frame carries one
    // bright band instead of flat patchwork. Dry regions keep the pale road.
    var isWater = region.id === 'harbor' || region.id === 'canyon' ||
      region.id === 'storm' || region.id === 'pine';
    var passes = isWater
      ? [{ width: 44, alpha: 0.30, colour: 'rgba(64,200,240,0.9)' },
         { width: 24, alpha: 0.95, colour: 'rgba(38,190,235,0.95)' },
         { width: 9, alpha: 0.9, colour: 'rgba(235,252,255,0.95)' }]
      : [{ width: 26, alpha: 0.35, colour: 'rgba(240,225,190,0.75)' },
         { width: 13, alpha: 0.9, colour: 'rgba(240,225,190,0.75)' }];
    ctx.lineCap = 'round';
    passes.forEach(function (pass) {
      ctx.strokeStyle = pass.colour;
      ctx.beginPath();
      var started = false;
      for (var d = 40; d < 2100; d += 90) {
        var wz = cam.z + d;
        var wx = Math.sin(wz * 0.0016 + region.id.length) * 330 - 50;
        var p = GW.project(cam, wx, 0.4, wz);
        if (!p) continue;
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.lineWidth = pass.width;
      ctx.globalAlpha = pass.alpha;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  };

  GW.drawGroundDetail = function (ctx, cam, state) {
    var region = state.course.region;
    var cell = 110;
    var zStart = Math.floor(cam.z / cell) * cell;
    for (var r = 12; r >= 0; r--) {
      var wz = zStart + r * cell;
      for (var c = -9; c < 9; c++) {
        var wx = c * cell + GW.hash2(c, wz / cell, 9) * 70;
        var p = GW.project(cam, wx, 0, wz + GW.hash2(c, wz / cell, 4) * 60);
        if (!p || p.x < -80 || p.x > cam.width + 80) continue;
        var kind = GW.hash2(c * 3, wz / cell, 6);
        var s = Math.max(2, p.scale * 9);
        if ((region.id === 'pine' && kind < 0.82) || region.id === 'lantern' ||
            (region.id !== 'pine' && kind < 0.42)) {
          // Pine: trunk plus two green tiers (snowy on the ice).
          ctx.fillStyle = region.id === 'aurora' ? '#7fa8bc' : '#1f4a2e';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - s * 2.2);
          ctx.lineTo(p.x - s * 0.62, p.y);
          ctx.lineTo(p.x + s * 0.62, p.y);
          ctx.closePath(); ctx.fill();
        } else if (kind < 0.62 || region.id === 'pine') {
          // Village house with a lit window: warm roofs among the pines.
          ctx.fillStyle = '#e8dcc4';
          ctx.fillRect(p.x - s * 0.7, p.y - s * 0.8, s * 1.4, s * 0.8);
          ctx.fillStyle = '#8a4a3a';
          ctx.beginPath();
          ctx.moveTo(p.x - s * 0.85, p.y - s * 0.8);
          ctx.lineTo(p.x, p.y - s * 1.45);
          ctx.lineTo(p.x + s * 0.85, p.y - s * 0.8);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffd98a';
          ctx.fillRect(p.x - s * 0.16, p.y - s * 0.55, s * 0.32, s * 0.32);
        } else if (region.id === 'harbor' || region.id === 'storm') {
          // Boat hull with a sail on the water.
          ctx.fillStyle = '#f4ead2';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - s * 1.9);
          ctx.lineTo(p.x, p.y - s * 0.3);
          ctx.lineTo(p.x + s * 0.95, p.y - s * 0.3);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#7a4a32';
          ctx.fillRect(p.x - s * 0.8, p.y - s * 0.3, s * 1.7, s * 0.3);
        } else {
          ctx.fillStyle = region.shore;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, s * 0.9, s * 0.3, 0, 0, 7);
          ctx.fill();
        }
      }
    }
  };

  GW.drawCargoRings = function (ctx, cam, state) {
    state.course.targets.forEach(function (target, i) {
      var centre = GW.project(cam, target.x, 0.5, target.z);
      if (!centre) return;
      var active = i === state.cargoTargetIndex && state.cargoLeft > 0;
      [1, 0.66, 0.34].forEach(function (f, ring) {
        ctx.strokeStyle = active ? (ring === 1 ? '#ffffff' : '#ffcf56') : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = Math.max(2, centre.scale * 2.4);
        ctx.beginPath();
        ctx.ellipse(centre.x, centre.y, target.radius * f * centre.scale,
          target.radius * f * centre.scale * 0.3, 0, 0, 7);
        ctx.stroke();
      });
      // Label only outside split-call focus, where the fork owns the screen.
      if (active && !GW.focusPresentation(state).active) {
        ctx.fillStyle = '#ffcf56';
        ctx.font = 'bold 17px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CARGO RING', centre.x, centre.y - target.radius * centre.scale * 0.3 - 12);
      }
    });
    // Forecast drop marker: where a parcel released now would land.
    if (state.phase === 'flying' && state.cargoLeft > 0) {
      var spot = GW.forecastDrop(state.lead, state.wind || { x: 0, z: 0 }, state.mods);
      var p = GW.project(cam, spot.x, 0.5, spot.z);
      if (p) {
        ctx.strokeStyle = '#7bf1a8';
        ctx.lineWidth = 3;
        var r = Math.max(9, p.scale * 12);
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x - r, p.y); ctx.lineTo(p.x + r, p.y);
        ctx.moveTo(p.x, p.y - r * 0.4); ctx.lineTo(p.x, p.y + r * 0.4);
        ctx.stroke();
      }
    }
  };

  GW.drawRunway = function (ctx, cam, state) {
    var runway = state.course.runway;
    var corners = [
      GW.project(cam, runway.x - runway.width / 2, 0.3, runway.z),
      GW.project(cam, runway.x + runway.width / 2, 0.3, runway.z),
      GW.project(cam, runway.x + runway.width / 2, 0.3, runway.z + runway.length),
      GW.project(cam, runway.x - runway.width / 2, 0.3, runway.z + runway.length)
    ];
    if (corners.some(function (p) { return !p; })) return;
    poly(ctx, corners, '#2c2f36');
    // Pale apron outline so the strip reads as one big slab from the cockpit.
    ctx.strokeStyle = 'rgba(246,242,228,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    corners.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath(); ctx.stroke();
    // Threshold bars: eight white stripes across the near end.
    ctx.fillStyle = '#f6f2e4';
    for (var bar = 0; bar < 8; bar++) {
      var bx = runway.x - runway.width / 2 + 5 + bar * (runway.width - 10) / 7;
      var barPts = [
        GW.project(cam, bx - 1.8, 0.4, runway.z + 8),
        GW.project(cam, bx + 1.8, 0.4, runway.z + 8),
        GW.project(cam, bx + 1.8, 0.4, runway.z + 44),
        GW.project(cam, bx - 1.8, 0.4, runway.z + 44)
      ];
      if (barPts.every(function (p) { return p; })) poly(ctx, barPts, '#f6f2e4');
    }
    // Centreline dashes.
    for (var i = 0; i < 9; i++) {
      var z = runway.z + 64 + i * 36;
      var a = GW.project(cam, runway.x - 1.8, 0.4, z);
      var b = GW.project(cam, runway.x + 1.8, 0.4, z + 18);
      if (a && b) ctx.fillRect(Math.min(a.x, b.x), Math.min(a.y, b.y),
        Math.max(2, Math.abs(b.x - a.x)), Math.max(2, Math.abs(b.y - a.y)));
    }
    // Approach lights: a sequenced centreline row running out from the threshold
    // toward the aircraft, plus gold edge lamps either side of the strip.
    for (var seq = 0; seq < 9; seq++) {
      var sz = runway.z - 24 - seq * 36;
      var sp = GW.project(cam, runway.x, 1.4, sz);
      if (!sp) continue;
      var flash = 0.45 + 0.55 * Math.max(0, Math.sin(state.time * 6 - seq * 0.9));
      ctx.fillStyle = 'rgba(255,255,255,' + flash.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, Math.max(3, sp.scale * 2.6), 0, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,207,86,0.8)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sp.x - Math.max(7, sp.scale * 7), sp.y);
      ctx.lineTo(sp.x + Math.max(7, sp.scale * 7), sp.y);
      ctx.stroke();
    }
    for (var lamp = 0; lamp < 10; lamp++) {
      var lz = runway.z - 60 + lamp * 52;
      [-1, 1].forEach(function (side) {
        var p = GW.project(cam, runway.x + side * (runway.width / 2 + 6), 1.8, lz);
        if (!p) return;
        var pulse = 0.65 + 0.35 * Math.sin(state.time * 5 - lamp * 0.8);
        ctx.fillStyle = 'rgba(255,207,86,' + pulse.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(3.2, p.scale * 2.8), 0, 7);
        ctx.fill();
      });
    }
    var label = GW.project(cam, runway.x, 4, runway.z + 40);
    if (label && state.gateIndex >= state.course.gates.length) {
      // Dark pill behind the words, lifted clear of the threshold bars, so the
      // label reads over terrain, braid and wingman alike.
      var labelText = 'LAND HERE - ' + runway.name.toUpperCase();
      ctx.font = 'bold 20px system-ui, sans-serif';
      var labelW = ctx.measureText(labelText).width + 30;
      // In the cockpit the centre pillar crosses screen centre; slide the
      // pill left so the words stay whole above the threshold.
      if (state.camera === 'cockpit') label.x -= 190;
      ctx.fillStyle = 'rgba(10,14,28,0.78)';
      GW.roundRectPath(ctx, label.x - labelW / 2, label.y - 86, labelW, 34, 17);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,207,86,0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffcf56';
      ctx.textAlign = 'center';
      ctx.fillText(labelText, label.x, label.y - 62);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
