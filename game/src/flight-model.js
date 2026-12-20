// Lead aircraft flight model: pitch, roll, yaw, throttle, stall with a friendly
// recovery (nose drops, dive to regain speed), banked turns and ground effect.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.burnPerMin = function (throttle, drafting, mods) {
    var burn = GW.CONFIG.baseBurnPerMin + GW.clamp(throttle, 0, 1) * GW.CONFIG.throttleBurnPerMin;
    if (drafting) burn *= GW.CONFIG.draftBurnFactor;
    return burn;
  };

  GW.newAircraft = function (x, y, z) {
    return {
      x: x, y: y, z: z, heading: 0, pitch: 0, roll: 0,
      speed: GW.CONFIG.cruiseSpeed, throttle: 0.62, vy: 0, stalled: false
    };
  };

  // input: {pitch:-1..1 (pull up positive), roll:-1..1, rudder:-1..1, throttleDelta}
  GW.stepFlight = function (plane, input, dt, env) {
    var mods = env.mods;
    plane.throttle = GW.clamp(plane.throttle + (input.throttleDelta || 0) * dt, 0, 1);
    var authority = GW.clamp(plane.speed / 40, 0.35, 1.15); // controls answer at every speed
    plane.roll = GW.lerp(plane.roll, (input.roll || 0) * 1.05, 1 - Math.pow(0.02, dt));
    plane.pitch += (input.pitch || 0) * 0.85 * authority * dt;
    plane.pitch = GW.clamp(plane.pitch, -0.62, 0.55);

    // Stall: below stall speed the nose drops on its own; diving restores speed.
    plane.stalled = plane.speed < mods.stallSpeed;
    if (plane.stalled) plane.pitch = GW.lerp(plane.pitch, -0.38, 1 - Math.pow(0.05, dt));

    // Banked turn plus a touch of rudder yaw.
    var turnRate = Math.sin(plane.roll) * 0.62 * authority + (input.rudder || 0) * 0.22;
    plane.heading = GW.angleWrap(plane.heading + turnRate * dt);

    // Speed: thrust against drag, gravity along the flight path.
    var thrust = plane.throttle * 26;
    var drag = 0.0038 * plane.speed * plane.speed + Math.abs(plane.roll) * 2.2;
    var gravityAlong = -Math.sin(plane.pitch) * 9.8;
    plane.speed = GW.clamp(plane.speed + (thrust - drag + gravityAlong) * dt, 8, mods.topSpeed + 14);

    var liftSink = plane.stalled ? -7.5 : -Math.max(0, (30 - plane.speed)) * 0.12;
    plane.vy = Math.sin(plane.pitch) * plane.speed + liftSink;
    // Ground effect: a cushion of lift in the last metres softens touchdowns.
    var groundY = env.groundHeight ? env.groundHeight(plane.x, plane.z) : 0;
    if (plane.y - groundY < 9 && plane.vy < 0) plane.vy *= 0.55;

    plane.x += Math.sin(plane.heading) * plane.speed * dt + (env.windX || 0) * dt;
    plane.z += Math.cos(plane.heading) * plane.speed * dt + (env.windZ || 0) * dt;
    plane.y += plane.vy * dt;
    return plane;
  };

  GW.headingDegrees = function (plane) {
    var deg = Math.round(((plane.heading * 180 / Math.PI) % 360 + 360) % 360);
    return deg;
  };
  GW.compassPoint = function (deg) {
    var names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return names[Math.round(deg / 45) % 8];
  };
})(typeof window !== 'undefined' ? window : globalThis);
