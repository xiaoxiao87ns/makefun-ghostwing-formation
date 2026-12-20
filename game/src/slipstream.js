// Pip's slipstream: a visible translucent cone trailing behind the wingman.
// Fly inside it and fuel burn drops 38%. The cone is real geometry: a tapered
// volume along Pip's heading that the lead aircraft can enter and leave.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.SLIP = { length: 48, nearRadius: 5, farRadius: 14 };

  // Where is the lead relative to Pip's trailing cone?
  // Returns {inside, behind, lateral, vertical, strength 0..1}.
  GW.slipstreamTest = function (lead, pip, mods) {
    var fx = Math.sin(pip.heading), fz = Math.cos(pip.heading);
    var rx = Math.cos(pip.heading), rz = -Math.sin(pip.heading);
    var dx = lead.x - pip.x, dz = lead.z - pip.z, dy = lead.y - pip.y;
    var ahead = dx * fx + dz * fz;          // positive ahead of Pip
    var behind = -ahead;                    // positive in the cone
    var lateral = dx * rx + dz * rz;
    var width = (mods ? mods.draftWidth : 9);
    var radiusHere = GW.SLIP.nearRadius +
      (GW.SLIP.farRadius - GW.SLIP.nearRadius) * GW.clamp(behind / GW.SLIP.length, 0, 1);
    radiusHere *= width / 9;
    var radial = Math.sqrt(lateral * lateral + dy * dy);
    var inside = behind > 4 && behind < GW.SLIP.length && radial < radiusHere;
    var strength = inside ? GW.clamp(1 - radial / radiusHere, 0.15, 1) : 0;
    return {
      inside: inside, behind: behind, lateral: lateral, vertical: dy,
      radial: radial, radiusHere: radiusHere, strength: strength
    };
  };

  // Cone outline points in world space, for the renderer to project.
  GW.slipstreamConePoints = function (pip) {
    var fx = Math.sin(pip.heading), fz = Math.cos(pip.heading);
    var rx = Math.cos(pip.heading), rz = -Math.sin(pip.heading);
    var pts = [];
    for (var i = 0; i <= 4; i++) {
      var t = i / 4;
      var back = 4 + t * (GW.SLIP.length - 4);
      var r = GW.SLIP.nearRadius + (GW.SLIP.farRadius - GW.SLIP.nearRadius) * t;
      pts.push({
        cx: pip.x - fx * back, cy: pip.y, cz: pip.z - fz * back, r: r,
        lx: pip.x - fx * back - rx * r, lz: pip.z - fz * back - rz * r,
        rxp: pip.x - fx * back + rx * r, rzp: pip.z - fz * back + rz * r
      });
    }
    return pts;
  };
})(typeof window !== 'undefined' ? window : globalThis);
