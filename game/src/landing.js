// Landing grading: sink rate, alignment with the strip and touchdown speed each
// earn points, shown as arithmetic on approach and in the ledger. Generous by design:
// a rough arrival costs hull, it does not end the tour.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.gradeLanding = function (plane, runway) {
    var sink = Math.abs(Math.min(plane.vy, 0));                 // m/s downward
    var lateral = Math.abs(plane.x - runway.x);
    var headingErr = Math.abs(GW.angleWrap(plane.heading - runway.heading)) * 180 / Math.PI;
    var speedErr = Math.abs(plane.speed - 34);
    var sinkPts = Math.round(GW.clamp(120 - sink * 22, 0, 120));
    var alignPts = Math.round(GW.clamp(100 - lateral * 2.2 - headingErr * 2.4, 0, 100));
    var speedPts = Math.round(GW.clamp(80 - speedErr * 2.6, 0, 80));
    var total = sinkPts + alignPts + speedPts;
    var grade = total >= 260 ? 'GREASED IT' : total >= 200 ? 'SMOOTH' :
      total >= 130 ? 'FIRM' : total >= 60 ? 'ROUGH' : 'ARRIVAL';
    var hullCost = sink > 6 ? Math.round((sink - 6) * 4) : 0;
    return {
      sink: sink, lateral: lateral, headingErr: headingErr,
      sinkPts: sinkPts, alignPts: alignPts, speedPts: speedPts,
      total: total, grade: grade, hullCost: hullCost,
      line: 'SINK ' + GW.fmt(sink, 1) + ' m/s +' + sinkPts +
        ' · ALIGN ' + GW.fmt(lateral, 0) + ' m +' + alignPts +
        ' · SPEED ' + GW.fmt(plane.speed, 0) + ' +' + speedPts + ' = ' + total
    };
  };

  GW.onRunway = function (plane, runway) {
    return Math.abs(plane.x - runway.x) < runway.width &&
      plane.z > runway.z - 40 && plane.z < runway.z + runway.length;
  };

  GW.approachInfo = function (plane, runway) {
    var dist = GW.dist2d(plane.x, plane.z, runway.x, runway.z + 90);
    var glide = plane.y > 0 ? Math.atan2(plane.y, Math.max(dist, 1)) * 180 / Math.PI : 0;
    return {
      distance: dist, glideDeg: glide,
      line: 'STRIP ' + GW.fmt(dist, 0) + ' m · GLIDE ' + GW.fmt(glide, 1) +
        ' deg · SINK ' + GW.fmt(Math.abs(Math.min(plane.vy, 0)), 1) + ' m/s'
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
