// Landmarks and gate rings: each region's recognisable structure (lighthouse, mesa,
// oasis, fire tower, volcano, storm wall, ice lake, lantern village) plus the huge
// saturated gates - gold and teal twins at split calls.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.drawGateRing = function (ctx, cam, gatePos, colour, label, pulse, isNext) {
    var centre = GW.project(cam, gatePos.x, gatePos.y, gatePos.z);
    if (!centre) return null;
    var radius = GW.CONFIG.gateRadius * centre.scale;
    if (radius < 3) return centre;
    // Glow halo, then the ring itself with a bright inner edge.
    ctx.strokeStyle = colour;
    ctx.globalAlpha = isNext ? 0.3 + pulse * 0.18 : 0.14;
    ctx.lineWidth = Math.max(5, radius * 0.16);
    ctx.beginPath(); ctx.arc(centre.x, centre.y, radius, 0, 7); ctx.stroke();
    ctx.globalAlpha = isNext ? 1 : 0.55;
    ctx.lineWidth = Math.max(3, radius * 0.075);
    ctx.beginPath(); ctx.arc(centre.x, centre.y, radius, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = Math.max(1.4, radius * 0.026);
    ctx.beginPath(); ctx.arc(centre.x, centre.y, radius * 0.93, 0, 7); ctx.stroke();
    // Beacon pips around the rim so the ring reads at thumbnail size.
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2 + pulse * 0.6;
      ctx.beginPath();
      ctx.arc(centre.x + Math.cos(a) * radius, centre.y + Math.sin(a) * radius,
        Math.max(2, radius * 0.045), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (label && radius > 26) {
      ctx.fillStyle = colour;
      ctx.font = 'bold ' + Math.round(GW.clamp(radius * 0.34, 15, 30)) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, centre.x, centre.y - radius - 14);
    }
    return centre;
  };

  GW.drawGates = function (ctx, cam, state) {
    var pulse = 0.5 + 0.5 * Math.sin(state.time * 4);
    // Next gate plus one beyond it, far first so the next paints over it.
    // The rest of the course stays off screen - one corridor at a time.
    var lastShown = GW.focusPresentation(state).active
      ? state.gateIndex
      : Math.min(state.course.gates.length - 1, state.gateIndex + 1);
    for (var i = lastShown; i >= state.gateIndex; i--) {
      var gate = state.course.gates[i];
      var isNext = i === state.gateIndex;
      if (gate.split) {
        GW.drawGateRing(ctx, cam, gate.gold, '#ffb703', isNext ? 'GOLD' : '', pulse, isNext);
        GW.drawGateRing(ctx, cam, gate.teal, '#12d6c3', isNext ? 'TEAL' : '', pulse, isNext);
      } else {
        GW.drawGateRing(ctx, cam, gate, isNext ? '#ffb703' : '#e8b34b',
          isNext ? 'GATE ' + (gate.index + 1) : '', pulse, isNext);
      }
    }
  };

  // One landmark per region, anchored beside the course so it slides past recognisably.
  GW.drawLandmark = function (ctx, cam, state) {
    var region = state.course.region;
    var anchorZ = Math.floor((cam.z + 500) / 2600) * 2600 + 1150;
    var base = GW.project(cam, -330, 0, anchorZ);
    if (!base) return;
    var s = Math.max(6, base.scale * 130);   // landmark height in pixels
    var x = base.x, y = base.y;
    ctx.save();
    if (region.landmark === 'lighthouse') {
      for (var band = 0; band < 5; band++) {
        ctx.fillStyle = band % 2 ? '#f4ead2' : '#d64541';
        var bw = s * (0.2 - band * 0.018);
        ctx.fillRect(x - bw / 2, y - s * (band + 1) / 5, bw, s / 5 + 1);
      }
      ctx.fillStyle = '#2c2f36';
      ctx.fillRect(x - s * 0.09, y - s * 1.12, s * 0.18, s * 0.12);
      ctx.fillStyle = 'rgba(255,230,150,0.9)';
      ctx.beginPath(); ctx.arc(x, y - s * 1.06, s * 0.055, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,150,0.22)';
      ctx.beginPath();
      ctx.moveTo(x, y - s * 1.06);
      ctx.lineTo(x + s * 1.5, y - s * 0.86);
      ctx.lineTo(x + s * 1.5, y - s * 1.3);
      ctx.closePath(); ctx.fill();
    } else if (region.landmark === 'mesa' || region.landmark === 'volcano') {
      ctx.fillStyle = region.landmark === 'mesa' ? '#9a452a' : '#3d2c33';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.95, y);
      ctx.lineTo(x - s * 0.42, y - s * 0.92);
      ctx.lineTo(x + s * 0.42, y - s * 0.92);
      ctx.lineTo(x + s * 0.95, y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.42, y - s * 0.92);
      ctx.lineTo(x + s * 0.42, y - s * 0.92);
      ctx.lineTo(x + s * 0.6, y);
      ctx.lineTo(x, y);
      ctx.closePath(); ctx.fill();
      if (region.landmark === 'volcano') {
        ctx.fillStyle = '#ff6a2a';
        ctx.beginPath();
        ctx.ellipse(x, y - s * 0.92, s * 0.34, s * 0.07, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#ff8a3a';
        ctx.lineWidth = Math.max(2, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(x + s * 0.1, y - s * 0.9);
        ctx.quadraticCurveTo(x + s * 0.34, y - s * 0.5, x + s * 0.52, y - s * 0.05);
        ctx.stroke();
        ctx.fillStyle = 'rgba(200,200,210,0.4)';
        for (var puff = 0; puff < 4; puff++) {
          ctx.beginPath();
          ctx.ellipse(x + puff * s * 0.14, y - s * (1.05 + puff * 0.13),
            s * (0.16 + puff * 0.06), s * 0.08, 0, 0, 7);
          ctx.fill();
        }
      }
    } else if (region.landmark === 'oasis') {
      ctx.fillStyle = '#2ec4b6';
      ctx.beginPath(); ctx.ellipse(x, y, s * 0.85, s * 0.17, 0, 0, 7); ctx.fill();
      for (var palm = -2; palm <= 2; palm++) {
        var px = x + palm * s * 0.3, ph = s * (0.62 - Math.abs(palm) * 0.09);
        ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = Math.max(2, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(px, y);
        ctx.quadraticCurveTo(px + s * 0.08, y - ph * 0.6, px + s * 0.16, y - ph);
        ctx.stroke();
        ctx.strokeStyle = '#2e8b57';
        for (var frond = 0; frond < 6; frond++) {
          var fa = frond / 6 * Math.PI - 0.2;
          ctx.beginPath();
          ctx.moveTo(px + s * 0.16, y - ph);
          ctx.quadraticCurveTo(
            px + s * 0.16 + Math.cos(fa) * s * 0.24, y - ph - Math.sin(fa) * s * 0.2,
            px + s * 0.16 + Math.cos(fa) * s * 0.4, y - ph - Math.sin(fa) * s * 0.1 + s * 0.08);
          ctx.stroke();
        }
      }
    } else if (region.landmark === 'firetower') {
      ctx.strokeStyle = '#5a4632'; ctx.lineWidth = Math.max(2, s * 0.03);
      [[-0.3, -0.1], [0.3, 0.1], [-0.1, 0.3], [0.1, -0.3]].forEach(function (leg) {
        ctx.beginPath();
        ctx.moveTo(x + leg[0] * s, y);
        ctx.lineTo(x + leg[1] * s * 0.4, y - s * 0.78);
        ctx.stroke();
      });
      ctx.fillStyle = '#8a6a4a';
      ctx.fillRect(x - s * 0.22, y - s * 1.02, s * 0.44, s * 0.26);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(x - s * 0.15, y - s * 0.96, s * 0.3, s * 0.13);
      ctx.fillStyle = '#5a3a2a';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.3, y - s * 1.02);
      ctx.lineTo(x, y - s * 1.2);
      ctx.lineTo(x + s * 0.3, y - s * 1.02);
      ctx.closePath(); ctx.fill();
    } else if (region.landmark === 'stormwall') {
      ctx.fillStyle = 'rgba(38,54,72,0.92)';
      for (var cellI = 0; cellI < 5; cellI++) {
        ctx.beginPath();
        ctx.ellipse(x + (cellI - 2) * s * 0.42, y - s * (0.78 + (cellI % 2) * 0.14),
          s * 0.46, s * 0.3, 0, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(160,195,215,0.35)';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.9, y - s * 0.62);
      ctx.lineTo(x + s * 0.9, y - s * 0.62);
      ctx.lineTo(x + s * 0.65, y);
      ctx.lineTo(x - s * 1.1, y);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = Math.max(2, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(x + s * 0.1, y - s * 0.7);
      ctx.lineTo(x - s * 0.06, y - s * 0.42);
      ctx.lineTo(x + s * 0.08, y - s * 0.42);
      ctx.lineTo(x - s * 0.12, y - s * 0.08);
      ctx.stroke();
    } else if (region.landmark === 'icelake') {
      ctx.fillStyle = '#a8d8ea';
      ctx.beginPath(); ctx.ellipse(x, y, s * 1.05, s * 0.2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = Math.max(1.5, s * 0.018);
      for (var crack = 0; crack < 5; crack++) {
        ctx.beginPath();
        ctx.moveTo(x - s * 0.8 + crack * s * 0.36, y - s * 0.05);
        ctx.lineTo(x - s * 0.55 + crack * s * 0.36, y + s * 0.06);
        ctx.lineTo(x - s * 0.3 + crack * s * 0.36, y - s * 0.02);
        ctx.stroke();
      }
      ctx.fillStyle = '#eaf6fb';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x - s * 0.18, y - s * 0.42);
      ctx.lineTo(x + s * 0.12, y); ctx.closePath(); ctx.fill();
    } else if (region.landmark === 'lanternvillage') {
      for (var house = 0; house < 6; house++) {
        var hx = x + (house - 2.5) * s * 0.34;
        var hh = s * (0.34 + GW.hash2(house, 3, 8) * 0.22);
        ctx.fillStyle = '#3a3350';
        ctx.fillRect(hx - s * 0.14, y - hh, s * 0.28, hh);
        ctx.fillStyle = '#241f3d';
        ctx.beginPath();
        ctx.moveTo(hx - s * 0.19, y - hh);
        ctx.lineTo(hx, y - hh - s * 0.14);
        ctx.lineTo(hx + s * 0.19, y - hh);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd98a';
        ctx.fillRect(hx - s * 0.05, y - hh + s * 0.08, s * 0.1, s * 0.1);
        // Paper lantern on a pole beside each house.
        ctx.strokeStyle = '#241f3d'; ctx.lineWidth = Math.max(1.5, s * 0.016);
        ctx.beginPath();
        ctx.moveTo(hx + s * 0.2, y);
        ctx.lineTo(hx + s * 0.2, y - s * 0.52);
        ctx.stroke();
        ctx.fillStyle = house % 2 ? '#ffb347' : '#ff7a6e';
        ctx.beginPath();
        ctx.ellipse(hx + s * 0.2, y - s * 0.56, s * 0.075, s * 0.1, 0, 0, 7);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  // Parcels under parachutes, plus the slipstream cone between the two aircraft.
  GW.drawParcels = function (ctx, cam, state) {
    state.parcels.forEach(function (parcel) {
      var p = GW.project(cam, parcel.x, parcel.y, parcel.z);
      if (!p) return;
      var s = Math.max(4, p.scale * 7);
      var sway = Math.sin(parcel.sway) * s * 0.3;
      ctx.fillStyle = '#ff7a6e';
      ctx.beginPath();
      ctx.arc(p.x + sway, p.y - s * 0.9, s * 0.85, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p.x + sway - s * 0.8, p.y - s * 0.9); ctx.lineTo(p.x, p.y);
      ctx.moveTo(p.x + sway + s * 0.8, p.y - s * 0.9); ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.fillStyle = '#c98d45';
      ctx.fillRect(p.x - s * 0.42, p.y, s * 0.84, s * 0.7);
      ctx.fillStyle = '#8a5f2a';
      ctx.fillRect(p.x - s * 0.42, p.y + s * 0.28, s * 0.84, s * 0.12);
    });
  };

  // The wake braid: three thick intertwining strands - gold, teal and cream -
  // woven between Pip and the lead aircraft while drafting, each with a dark
  // outline so the ribbon reads as one saturated entity against sky, rings and
  // terrain. Strand thickness, wave amplitude and chevron size all grow with
  // the braid level, so the banked value is visible in the world, not just on
  // the HUD. A faint cone wash keeps the draft volume. In the cockpit the
  // ribbon fades while not drafting so the runway stays the focal point.
  GW.drawSlipstreamCone = function (ctx, cam, state, layer) {
    var pipScreen = GW.projectPlane(cam, state.pip);
    if (!pipScreen) return;
    // Lead anchor matches where main.js draws the lead aircraft (chase) or the
    // cockpit nose, so the ribbon physically connects the two aircraft. The
    // chase anchor sits on the lead's upper fuselage, clear of the wings.
    var cockpit = state.camera === 'cockpit';
    var leadAnchor = cockpit
      ? { x: cam.width / 2, y: cam.height * 0.575 }
      : {
          x: cam.width * 0.42 + state.lead.roll * 46,
          y: cam.height * 0.725 - state.lead.pitch * 90 - 44
        };
    var braid = state.braid || GW.freshBraid();
    var level = braid.level;
    var active = state.drafting;
    var dx = leadAnchor.x - pipScreen.x, dy = leadAnchor.y - pipScreen.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 30) return;
    var ux = dx / dist, uy = dy / dist;      // along the ribbon
    var px = -uy, py = ux;                   // across the ribbon
    var scale = cockpit ? 0.55 : 1;
    var amp = (6 + level * 2.8) * scale;   // weave amplitude grows per level
    var strandWidth = (5 + level * 2.2) * scale;
    var twists = 2.1;                      // few, clean crossings - one ribbon
    var phase = state.time * 5;
    var fade = cockpit && !active ? 0.32 : 1;
    var pillOnly = layer === 'pill';

    if (!pillOnly) {
    // Faint draft wash under the strands.
    ctx.beginPath();
    ctx.moveTo(pipScreen.x + px * amp * 0.8, pipScreen.y + py * amp * 0.8);
    ctx.lineTo(leadAnchor.x + px * amp * 1.6, leadAnchor.y + py * amp * 1.6);
    ctx.lineTo(leadAnchor.x - px * amp * 1.6, leadAnchor.y - py * amp * 1.6);
    ctx.lineTo(pipScreen.x - px * amp * 0.8, pipScreen.y - py * amp * 0.8);
    ctx.closePath();
    ctx.fillStyle = active ? 'rgba(123,241,168,0.13)' : 'rgba(160,225,255,0.08)';
    ctx.globalAlpha = fade;
    ctx.fill();
    ctx.globalAlpha = 1;

    function strandPath(offset) {
      ctx.beginPath();
      for (var i = 0; i <= 56; i++) {
        var t = i / 56;
        var wave = Math.sin(t * twists * Math.PI * 2 + phase + offset) *
          amp * (0.45 + 0.55 * t);
        var x = pipScreen.x + dx * t + px * wave;
        var y = pipScreen.y + dy * t + py * wave;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    }

    // Three strands, a third of a twist apart, gold dominant: a thick gold
    // ribbon with teal and cream woven through it, a soft gold glow under
    // the whole braid, dark outlines so it reads as one entity.
    var strands = [
      { colour: '#ffc21f', offset: 0, width: 1.6 },
      { colour: '#12d6c3', offset: Math.PI * 2 / 3, width: 0.9 },
      { colour: '#fff3d6', offset: Math.PI * 4 / 3, width: 0.75 }
    ];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = fade * (active || level > 0 ? 0.30 : 0.12);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = strandWidth * 3.4;
    strandPath(0);
    ctx.stroke();
    strands.forEach(function (strand) {
      ctx.globalAlpha = fade * (active || level > 0 ? 0.55 : 0.25);
      ctx.strokeStyle = '#0a0e1c';
      ctx.lineWidth = strandWidth * strand.width + 4.5 * scale;
      strandPath(strand.offset);
      ctx.stroke();
    });
    strands.forEach(function (strand) {
      ctx.globalAlpha = fade * (active || level > 0 ? 0.98 : 0.45);
      ctx.strokeStyle = strand.colour;
      ctx.lineWidth = strandWidth * strand.width;
      strandPath(strand.offset);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Chevrons marching from Pip toward the lead: the draft direction, and a
    // size cue for the level. One chevron per level plus a base pair, each
    // with a dark shadow so it reads over the strands.
    var chevrons = 2 + level;
    for (var c = 0; c < chevrons; c++) {
      var ct = (c + 0.5) / chevrons;
      var cx = pipScreen.x + dx * ct, cy = pipScreen.y + dy * ct;
      var cs = (8 + level * 1.6) * scale;
      [['rgba(10,14,28,0.65)', 2.5], ['#ffffff', 0]].forEach(function (pass) {
        ctx.strokeStyle = pass[0];
        ctx.globalAlpha = fade;
        ctx.lineWidth = (3.4 + level * 0.5) * scale;
        ctx.beginPath();
        ctx.moveTo(cx - ux * cs + px * cs * 0.9, cy - uy * cs + py * cs * 0.9 + pass[1]);
        ctx.lineTo(cx + ux * cs * 0.75, cy + uy * cs * 0.75 + pass[1]);
        ctx.lineTo(cx - ux * cs - px * cs * 0.9, cy - uy * cs - py * cs * 0.9 + pass[1]);
        ctx.stroke();
      });
    }
    ctx.globalAlpha = 1;
    }

    // Value pill beside the ribbon midpoint (offset clear of the strands)
    // when there is something to bank.
    if (level > 0 && !cockpit) {
      var mx = pipScreen.x + dx * 0.78, my = pipScreen.y + dy * 0.78;
      var side = py < 0 ? 1 : -1;   // offset toward the top of the screen
      mx += px * side * (amp + 34);
      my += py * side * (amp + 34);
      var text = 'BRAID x' + level + ' +' + GW.braidValue(braid);
      ctx.font = 'bold 20px system-ui, sans-serif';
      var tw = ctx.measureText(text).width + 28;
      ctx.fillStyle = 'rgba(10,14,28,0.85)';
      GW.roundRectPath(ctx, mx - tw / 2, my - 17, tw, 34, 17); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.textAlign = 'center';
      ctx.fillText(text, mx, my + 7);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
