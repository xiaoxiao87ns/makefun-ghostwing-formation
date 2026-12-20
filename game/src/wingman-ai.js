// Pip, the wingman: a real simulated aircraft with her own position, bank and prop.
// Modes: FORMATION (ahead-right, laying the slipstream), SPLIT (threads her own twin
// gate), REJOIN (springs back to formation after a split), BUFFETED (gusts shove her wide).
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.newWingman = function (lead) {
    return {
      x: lead.x + 13, y: lead.y + 4, z: lead.z + 17,
      heading: lead.heading, pitch: 0, roll: 0, speed: lead.speed,
      mode: 'FORMATION', gateSide: null, propAngle: 0, buffet: 0
    };
  };

  // Formation slot: ahead and to the right, so her slipstream cone falls across the lead.
  GW.formationSlot = function (lead) {
    var fx = Math.sin(lead.heading), fz = Math.cos(lead.heading);
    var rx = Math.cos(lead.heading), rz = -Math.sin(lead.heading);
    return {
      x: lead.x + fx * 21 + rx * 7,
      y: lead.y + 4,
      z: lead.z + fz * 21 + rz * 7
    };
  };

  GW.stepWingman = function (pip, lead, dt, env) {
    var target, urgency = 1;
    if (pip.mode === 'SPLIT' && env.splitGate) {
      // Aim through her gate, then a point beyond it so she flies through, not at it.
      target = {
        x: env.splitGate.x, y: env.splitGate.y,
        z: env.splitGate.z + 60
      };
      urgency = 1.5;
    } else {
      target = GW.formationSlot(lead);
      urgency = pip.mode === 'REJOIN' ? 1.45 * (env.mods ? env.mods.rejoinSpeed : 1) : 1;
    }
    var dx = target.x - pip.x, dy = target.y - pip.y, dz = target.z - pip.z;
    var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    var wantHeading = Math.atan2(dx, dz);
    var turn = GW.angleWrap(wantHeading - pip.heading);
    var maxTurn = 1.15 * dt * urgency;
    pip.heading = GW.angleWrap(pip.heading + GW.clamp(turn, -maxTurn, maxTurn));
    pip.roll = GW.lerp(pip.roll, GW.clamp(turn * 1.6, -1, 1), 1 - Math.pow(0.01, dt));
    pip.pitch = GW.clamp(Math.asin(GW.clamp(dy / Math.max(dist, 1), -1, 1)), -0.5, 0.5);

    var wantSpeed = GW.clamp(lead.speed + (dist - 18) * 0.55 * urgency, 26, 84);
    pip.speed = GW.lerp(pip.speed, wantSpeed, 1 - Math.pow(0.03, dt));
    pip.x += Math.sin(pip.heading) * pip.speed * dt + (env.windX || 0) * 1.35 * dt;
    pip.z += Math.cos(pip.heading) * pip.speed * dt + (env.windZ || 0) * 1.35 * dt;
    pip.y += Math.sin(pip.pitch) * pip.speed * dt;
    pip.y = Math.max(pip.y, 14);
    pip.propAngle += dt * (14 + pip.speed * 0.5);

    // State transitions the HUD and tests rely on.
    if (pip.mode === 'SPLIT' && env.splitGate && pip.z > env.splitGate.z + 26) {
      pip.mode = 'REJOIN';
    }
    if (pip.mode === 'REJOIN' && dist < 9) {
      pip.mode = 'FORMATION';
      pip.gateSide = null;
    }
    if (pip.buffet > 0) pip.buffet = Math.max(0, pip.buffet - dt);
    return { distToSlot: dist, target: target };
  };

  GW.wingmanDistance = function (lead, pip) { return GW.dist3d(lead, pip); };
})(typeof window !== 'undefined' ? window : globalThis);
