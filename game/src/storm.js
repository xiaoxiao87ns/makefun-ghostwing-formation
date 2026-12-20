// Weather: a steady crosswind per region plus gust cells that push both aircraft.
// Pip, being lighter, gets pushed further and can be buffeted wide of the formation.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.windAt = function (region, time, x, z) {
    var base = region.wind;
    var gustWave = Math.sin(time * 0.55 + z * 0.004) + Math.sin(time * 1.31 + x * 0.006) * 0.6;
    var gust = gustWave * region.gust;
    // Storm Coast rain cells: stronger push inside moving bands.
    var cell = region.id === 'storm' ? Math.max(0, Math.sin(z * 0.0035 - time * 0.22)) * 6 : 0;
    return {
      x: base * 0.8 + gust + cell,
      z: -base * 0.25 + gust * 0.3,
      gust: Math.abs(gust) + cell,
      thermal: region.id === 'canyon' ? Math.max(0, Math.sin(x * 0.01 + time * 0.4)) * 2.6 : 0
    };
  };

  GW.windLabel = function (region, wind) {
    return region.weather.toUpperCase() + ' · WIND ' + GW.fmt(Math.abs(wind.x), 0) + ' m/s';
  };
})(typeof window !== 'undefined' ? window : globalThis);
