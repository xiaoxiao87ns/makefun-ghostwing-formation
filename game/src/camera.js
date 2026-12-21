// Camera and projection: a chase view behind the lead aircraft, or the cockpit.
// World points are rotated into camera space and projected with a focal length,
// so gates, terrain, Pip and the slipstream cone share one honest 3D space.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.makeCamera = function (width, height) {
    return {
      width: width, height: height,
      focal: height * 0.92,
      cx: width / 2, horizon: height * 0.46,
      x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0
    };
  };

  GW.updateCamera = function (cam, lead, mode, time) {
    var fx = Math.sin(lead.heading), fz = Math.cos(lead.heading);
    if (mode === 'cockpit') {
      cam.x = lead.x + fx * 2; cam.y = lead.y + 1.6; cam.z = lead.z + fz * 2;
      cam.horizon = cam.height * 0.38;
    } else {
      var back = 26, up = 8;
      cam.x = lead.x - fx * back;
      cam.y = lead.y + up + Math.sin(time * 1.7) * 0.25;
      cam.z = lead.z - fz * back;
      cam.horizon = cam.height * 0.46;
    }
    cam.heading = lead.heading;
    cam.pitch = lead.pitch * 0.55;
    cam.roll = lead.roll * 0.35;
    return cam;
  };

  // Project a world point. Returns null when behind the camera.
  GW.project = function (cam, x, y, z) {
    var dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
    var sinH = Math.sin(-cam.heading), cosH = Math.cos(-cam.heading);
    // Right vector is (cos h, -sin h): rx = dx*cos h - dz*sin h, written
    // here with sinH = -sin h. (A minus sign here mirrors the world.)
    var rx = dx * cosH + dz * sinH;
    var rz = dx * sinH + dz * cosH;
    if (rz < 2.5) return null;
    var scale = cam.focal / rz;
    var sx = cam.cx + rx * scale;
    var sy = cam.horizon - (dy + rz * Math.tan(cam.pitch)) * scale;
    // Gentle camera roll so banked turns tilt the world, not just the plane.
    var ox = sx - cam.cx, oy = sy - cam.horizon;
    var cosR = Math.cos(-cam.roll), sinR = Math.sin(-cam.roll);
    return {
      x: cam.cx + ox * cosR - oy * sinR,
      y: cam.horizon + ox * sinR + oy * cosR,
      scale: scale, depth: rz
    };
  };

  GW.projectPlane = function (cam, plane) {
    return GW.project(cam, plane.x, plane.y, plane.z);
  };
})(typeof window !== 'undefined' ? window : globalThis);
