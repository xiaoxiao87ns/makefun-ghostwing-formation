// Cargo drops: parcels inherit the aircraft's velocity, fall under gravity with a
// parachute drag cap, and drift with the wind. A forecast marker shows where a drop
// made right now would land, so the decision is arithmetic, not luck.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.newParcel = function (plane) {
    return {
      x: plane.x, y: plane.y - 2, z: plane.z,
      vx: Math.sin(plane.heading) * plane.speed,
      vy: plane.vy - 1,
      vz: Math.cos(plane.heading) * plane.speed,
      landed: false, sway: 0
    };
  };

  GW.stepParcel = function (parcel, dt, wind, mods) {
    if (parcel.landed) return parcel;
    var drift = mods ? mods.cargoDrift : 1;
    parcel.vy = Math.max(parcel.vy - 9.8 * dt, -11);      // parachute caps the fall
    parcel.vx = GW.lerp(parcel.vx, (wind ? wind.x : 0) * drift, 1 - Math.pow(0.45, dt));
    parcel.vz = GW.lerp(parcel.vz, (wind ? wind.z : 0) * drift, 1 - Math.pow(0.45, dt));
    parcel.x += parcel.vx * dt;
    parcel.y += parcel.vy * dt;
    parcel.z += parcel.vz * dt;
    parcel.sway += dt * 3;
    if (parcel.y <= 0.5) { parcel.y = 0.5; parcel.landed = true; }
    return parcel;
  };

  // Simulate a drop from the current state to find the landing point.
  GW.forecastDrop = function (plane, wind, mods) {
    var ghost = GW.newParcel(plane);
    var guard = 0;
    while (!ghost.landed && guard < 900) {
      GW.stepParcel(ghost, 1 / 30, wind, mods);
      guard++;
    }
    return { x: ghost.x, z: ghost.z };
  };

  GW.cargoScore = function (landing, target, mods) {
    var d = GW.dist2d(landing.x, landing.z, target.x, target.z);
    var pay = mods ? mods.cargoPay : 1;
    if (d > target.radius) return { points: 0, distance: d, hit: false };
    var points = Math.round((1 - d / target.radius) * GW.CONFIG.cargoPointsMax * pay) + 25;
    return { points: points, distance: d, hit: true };
  };
})(typeof window !== 'undefined' ? window : globalThis);
