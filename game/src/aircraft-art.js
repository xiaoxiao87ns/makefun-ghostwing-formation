// Aircraft art: two detailed rear-three-quarter biplanes, lead in crimson and Pip in
// teal. Wings with struts, spinning prop blur, canopy, tail feathers, roundels,
// landing gear and exhaust shimmer - drawn big enough to read at thumbnail size.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.PAINT = {
    lead: { body: '#c1272d', wing: '#e04a3a', trim: '#ffd166', dark: '#7e1a20', name: 'YOU' },
    pip: { body: '#0e7c86', wing: '#12a5b4', trim: '#ffe9c4', dark: '#0a5560', name: 'PIP' }
  };

  // Draw one aircraft centred at (x, y) with the given wingspan width in pixels.
  GW.drawAircraft = function (ctx, x, y, width, roll, pitch, paint, propAngle, label) {
    var u = width / 100;              // one unit = 1% of wingspan
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roll * 0.85);
    ctx.scale(1, 1 - Math.abs(pitch) * 0.22);

    // Drop shadow ellipse is skipped in the air; instead a soft rim light.
    // Lower wing (behind fuselage), then upper wing with dihedral.
    function wing(yOff, span, chord, colour) {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(-span / 2, yOff + chord * 0.28);
      ctx.quadraticCurveTo(-span * 0.28, yOff - chord * 0.42, 0, yOff - chord * 0.3);
      ctx.quadraticCurveTo(span * 0.28, yOff - chord * 0.42, span / 2, yOff + chord * 0.28);
      ctx.quadraticCurveTo(span * 0.3, yOff + chord * 0.72, 0, yOff + chord * 0.62);
      ctx.quadraticCurveTo(-span * 0.3, yOff + chord * 0.72, -span / 2, yOff + chord * 0.28);
      ctx.closePath(); ctx.fill();
      // Rib lines and a trim stripe near each tip.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = Math.max(1, u * 0.5);
      for (var rib = -4; rib <= 4; rib++) {
        if (rib === 0) continue;
        ctx.beginPath();
        ctx.moveTo(rib * span * 0.1, yOff - chord * 0.3);
        ctx.lineTo(rib * span * 0.1, yOff + chord * 0.58);
        ctx.stroke();
      }
      ctx.fillStyle = paint.trim;
      ctx.fillRect(-span / 2 + u * 2, yOff - chord * 0.05, u * 7, chord * 0.52);
      ctx.fillRect(span / 2 - u * 9, yOff - chord * 0.05, u * 7, chord * 0.52);
      // Roundels.
      [-0.33, 0.33].forEach(function (f) {
        ctx.fillStyle = '#f6f2e4';
        ctx.beginPath(); ctx.arc(f * span, yOff + chord * 0.16, chord * 0.34, 0, 7); ctx.fill();
        ctx.fillStyle = paint.dark;
        ctx.beginPath(); ctx.arc(f * span, yOff + chord * 0.16, chord * 0.2, 0, 7); ctx.fill();
        ctx.fillStyle = paint.trim;
        ctx.beginPath(); ctx.arc(f * span, yOff + chord * 0.16, chord * 0.09, 0, 7); ctx.fill();
      });
    }

    wing(u * 7, width * 0.82, u * 11, paint.dark);            // lower wing
    // Interplane struts.
    ctx.strokeStyle = '#3a2c22';
    ctx.lineWidth = Math.max(1.4, u * 0.9);
    [-34, -20, 20, 34].forEach(function (sx) {
      ctx.beginPath();
      ctx.moveTo(sx * u, u * 8);
      ctx.lineTo(sx * u * 1.06, -u * 9);
      ctx.stroke();
    });
    // Rigging wires.
    ctx.strokeStyle = 'rgba(30,30,40,0.5)';
    ctx.lineWidth = Math.max(0.8, u * 0.35);
    [-34, 20].forEach(function (sx) {
      ctx.beginPath();
      ctx.moveTo(sx * u, u * 8); ctx.lineTo((sx + 14) * u * 1.06, -u * 9);
      ctx.moveTo((sx + 14) * u, u * 8); ctx.lineTo(sx * u * 1.06, -u * 9);
      ctx.stroke();
    });

    // Fuselage: tapered body from engine cowling (top) to tail (bottom).
    var bodyGrad = ctx.createLinearGradient(-u * 9, 0, u * 9, 0);
    bodyGrad.addColorStop(0, paint.dark);
    bodyGrad.addColorStop(0.45, paint.body);
    bodyGrad.addColorStop(1, paint.dark);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-u * 7.5, -u * 17);
    ctx.quadraticCurveTo(0, -u * 21, u * 7.5, -u * 17);
    ctx.quadraticCurveTo(u * 8.5, -u * 2, u * 4.6, u * 14);
    ctx.quadraticCurveTo(u * 2.6, u * 24, 0, u * 26);
    ctx.quadraticCurveTo(-u * 2.6, u * 24, -u * 4.6, u * 14);
    ctx.quadraticCurveTo(-u * 8.5, -u * 2, -u * 7.5, -u * 17);
    ctx.closePath(); ctx.fill();
    // Spine stripe.
    ctx.fillStyle = paint.trim;
    ctx.fillRect(-u * 1.5, -u * 8, u * 3, u * 31);

    // Tail feathers at the near end: stabiliser plus striped rudder.
    ctx.fillStyle = paint.wing;
    ctx.beginPath();
    ctx.moveTo(-u * 21, u * 25);
    ctx.quadraticCurveTo(0, u * 19.5, u * 21, u * 25);
    ctx.quadraticCurveTo(u * 12, u * 30.5, 0, u * 29.5);
    ctx.quadraticCurveTo(-u * 12, u * 30.5, -u * 21, u * 25);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = paint.body;
    ctx.beginPath();
    ctx.moveTo(-u * 1.8, u * 15);
    ctx.quadraticCurveTo(u * 5.5, u * 17, u * 4.6, u * 27);
    ctx.lineTo(-u * 1.8, u * 28);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = paint.trim;
    ctx.fillRect(-u * 1.2, u * 19, u * 4.6, u * 2.4);
    ctx.fillRect(-u * 1.2, u * 24, u * 4.6, u * 2.4);

    // Upper wing over the fuselage.
    wing(-u * 12, width, u * 12.5, paint.wing);

    // Canopy bubble with a sky reflection and the pilot's helmet.
    ctx.fillStyle = '#9fd8ea';
    ctx.beginPath();
    ctx.ellipse(0, -u * 3.5, u * 5.6, u * 7.5, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.beginPath(); ctx.arc(0, -u * 1.5, u * 3.1, 0, 7); ctx.fill();
    ctx.fillStyle = paint.trim;
    ctx.beginPath(); ctx.arc(0, -u * 2.6, u * 3.1, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(-u * 2.2, -u * 6.5, u * 1.7, u * 3.4, -0.4, 0, 7);
    ctx.fill();

    // Engine cowling and spinning prop blur at the nose.
    ctx.fillStyle = paint.dark;
    ctx.beginPath();
    ctx.ellipse(0, -u * 17.5, u * 7.6, u * 4.6, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,240,235,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, -u * 19.5, u * 17, u * 5.2, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(0, -u * 19.5);
    ctx.rotate(propAngle || 0);
    ctx.fillStyle = 'rgba(58,44,34,0.85)';
    ctx.beginPath(); ctx.ellipse(0, 0, u * 16.5, u * 1.7, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = paint.trim;
    ctx.beginPath(); ctx.arc(0, -u * 19.5, u * 2.3, 0, 7); ctx.fill();

    // Landing gear legs and spats below the lower wing.
    ctx.strokeStyle = '#2c2f36';
    ctx.lineWidth = Math.max(1.6, u * 1.1);
    [-11, 11].forEach(function (gx) {
      ctx.beginPath();
      ctx.moveTo(gx * u * 0.6, u * 11);
      ctx.lineTo(gx * u, u * 19);
      ctx.stroke();
      ctx.fillStyle = paint.dark;
      ctx.beginPath();
      ctx.ellipse(gx * u, u * 20.5, u * 2.6, u * 4.2, 0, 0, 7);
      ctx.fill();
    });

    ctx.restore();
    if (label) {
      ctx.fillStyle = 'rgba(10,14,28,0.72)';
      var tw = ctx.measureText(label).width;
      ctx.font = 'bold 15px system-ui, sans-serif';
      tw = ctx.measureText(label).width;
      ctx.beginPath();
      ctx.roundRect(x - tw / 2 - 9, y - width * 0.34 - 24, tw + 18, 24, 7);
      ctx.fill();
      ctx.fillStyle = paint.trim;
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y - width * 0.34 - 7);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
