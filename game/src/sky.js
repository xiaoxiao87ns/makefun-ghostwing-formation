// Sky painting: dusk gradients per region, sun or moon, layered clouds, birds,
// aurora ribbons over the ice, fireworks over Lantern Night, rain on the Storm Coast.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.drawSky = function (ctx, cam, region, time) {
    var w = cam.width, h = cam.height;
    var grad = ctx.createLinearGradient(0, 0, 0, cam.horizon + 60);
    grad.addColorStop(0, region.skyTop);
    grad.addColorStop(0.55, region.skyMid);
    grad.addColorStop(1, region.skyLow);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Stars where the sky is dark enough to hold them.
    if (region.id === 'aurora' || region.id === 'lantern' || region.id === 'volcano') {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (var s = 0; s < 90; s++) {
        var sx = GW.hash2(s, 7, region.id.length) * w;
        var sy = GW.hash2(s, 13, 3) * cam.horizon * 0.8;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }
    if (region.id === 'aurora') GW.drawAurora(ctx, cam, time);
    if (region.id === 'lantern') GW.drawFireworks(ctx, cam, time);

    // Sun / moon disc with a halo, placed by the region's sun height.
    var sunX = w * 0.72, sunY = cam.horizon * region.sunY + 40;
    var halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
    halo.addColorStop(0, 'rgba(255,230,170,0.85)');
    halo.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
    ctx.fillStyle = region.sun;
    ctx.beginPath(); ctx.arc(sunX, sunY, region.id === 'lantern' ? 26 : 34, 0, 7); ctx.fill();

    // Two cloud layers drifting slowly, tinted by the sky.
    GW.drawCloudLayer(ctx, cam, time, 0.35, 'rgba(255,235,220,0.35)', 9);
    GW.drawCloudLayer(ctx, cam, time, 0.7, 'rgba(255,255,255,0.55)', 7);

    // Birds: little double-arcs crossing the middle distance.
    ctx.strokeStyle = 'rgba(20,24,40,0.75)';
    ctx.lineWidth = 2.4;
    for (var b = 0; b < 7; b++) {
      var bx = ((GW.hash2(b, 31, 1) * w + time * (14 + b * 3)) % (w + 120)) - 60;
      var by = cam.horizon * (0.35 + GW.hash2(b, 37, 2) * 0.3) + Math.sin(time * 2 + b) * 5;
      var flap = Math.sin(time * 7 + b * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + flap);
      ctx.stroke();
    }
    if (region.id === 'storm') GW.drawRain(ctx, cam, time);
  };

  GW.drawCloudLayer = function (ctx, cam, time, depth, colour, count) {
    ctx.fillStyle = colour;
    for (var i = 0; i < count; i++) {
      var seedX = GW.hash2(i, depth * 100, 5);
      var x = ((seedX * (cam.width + 500) - time * 9 * depth) % (cam.width + 500) + cam.width + 500) % (cam.width + 500) - 250;
      var y = cam.horizon * (0.16 + GW.hash2(i, 41, depth) * 0.5);
      var r = (34 + GW.hash2(i, 43, depth) * 46) * (0.6 + depth);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.9, r * 0.52, 0, 0, 7);
      ctx.ellipse(x - r * 0.8, y + r * 0.16, r * 1.1, r * 0.4, 0, 0, 7);
      ctx.ellipse(x + r * 0.85, y + r * 0.14, r * 1.2, r * 0.42, 0, 0, 7);
      ctx.fill();
    }
  };

  GW.drawAurora = function (ctx, cam, time) {
    for (var band = 0; band < 3; band++) {
      ctx.beginPath();
      for (var x = 0; x <= cam.width; x += 32) {
        var y = 60 + band * 44 + Math.sin(x * 0.006 + time * 0.35 + band * 1.6) * 30;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = band === 1 ? 'rgba(123,241,168,0.5)' : 'rgba(64,224,208,0.34)';
      ctx.lineWidth = 26 - band * 5;
      ctx.stroke();
    }
  };

  GW.drawFireworks = function (ctx, cam, time) {
    var colours = ['#ffd166', '#ff7a9e', '#7bf1a8', '#6ec6ff'];
    for (var f = 0; f < 4; f++) {
      var cycle = (time * 0.24 + f * 0.27) % 1;
      var cx = cam.width * (0.16 + f * 0.23), cy = cam.horizon * (0.3 + (f % 2) * 0.16);
      var radius = cycle * 86;
      ctx.strokeStyle = colours[f % colours.length];
      ctx.globalAlpha = Math.max(0, 1 - cycle);
      ctx.lineWidth = 2.6;
      for (var ray = 0; ray < 12; ray++) {
        var a = ray / 12 * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * radius * 0.55, cy + Math.sin(a) * radius * 0.55);
        ctx.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  };

  GW.drawRain = function (ctx, cam, time) {
    ctx.strokeStyle = 'rgba(190,220,235,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (var i = 0; i < 130; i++) {
      var x = (GW.hash2(i, 51, 1) * cam.width + time * 260) % cam.width;
      var y = (GW.hash2(i, 53, 2) * cam.height + time * 620) % cam.height;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
  };
})(typeof window !== 'undefined' ? window : globalThis);
