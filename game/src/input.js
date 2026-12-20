// Keyboard and mouse input. W/S pitch, A/D roll, Q/E rudder, R/F throttle
// (Shift/Ctrl too), Space drops cargo, F toggles the split call, C camera,
// M route chart, P pause, Enter start/restart. Mouse steer is optional.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.makeInput = function (canvas, onAction) {
    var keys = {};
    var input = {
      pitch: 0, roll: 0, rudder: 0, throttleDelta: 0,
      dropCargo: false, toggleCall: false, showForecast: false,
      mouseSteer: false, mouseX: 0, mouseY: 0
    };
    var queued = { dropCargo: false, toggleCall: false };

    function down(code) { return !!keys[code]; }
    root.addEventListener('keydown', function (e) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) >= 0) {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (e.code === 'Space') queued.dropCargo = true;
        if (e.code === 'KeyF') queued.toggleCall = true;
        if (onAction) onAction(e.code);
      }
      keys[e.code] = true;
    });
    root.addEventListener('keyup', function (e) { keys[e.code] = false; });
    if (canvas) {
      canvas.addEventListener('mousemove', function (e) {
        var rect = canvas.getBoundingClientRect();
        input.mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        input.mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      });
      canvas.addEventListener('mousedown', function () { input.mouseSteer = true; });
      root.addEventListener('mouseup', function () { input.mouseSteer = false; });
    }

    input.sample = function () {
      input.pitch = (down('KeyW') || down('ArrowUp') ? 1 : 0) +
        (down('KeyS') || down('ArrowDown') ? -1 : 0);
      input.roll = (down('KeyD') || down('ArrowRight') ? 1 : 0) +
        (down('KeyA') || down('ArrowLeft') ? -1 : 0);
      input.rudder = (down('KeyE') ? 1 : 0) + (down('KeyQ') ? -1 : 0);
      input.throttleDelta = (down('KeyR') || down('ShiftLeft') || down('ShiftRight') ? 0.55 : 0) +
        (down('KeyF') && false ? 0 : 0) +
        (down('ControlLeft') || down('ControlRight') ? -0.55 : 0);
      // F is the split-call toggle, so throttle-down lives on Ctrl and V.
      if (down('KeyV')) input.throttleDelta -= 0.55;
      if (input.mouseSteer) {
        input.roll = GW.clamp(input.mouseX * 1.4, -1, 1);
        input.pitch = GW.clamp(-input.mouseY * 1.2, -1, 1);
      }
      input.dropCargo = queued.dropCargo; queued.dropCargo = false;
      input.toggleCall = queued.toggleCall; queued.toggleCall = false;
      input.showForecast = down('KeyF');
      return input;
    };
    return input;
  };

  GW.CONTROLS_LEGEND = [
    'W/S pitch · A/D roll · Q/E rudder',
    'R / V throttle · hold mouse to steer',
    'SPACE drop cargo · F split call FORM/SPLIT',
    'C camera · M route chart · P pause · ENTER start'
  ];
})(typeof window !== 'undefined' ? window : globalThis);
