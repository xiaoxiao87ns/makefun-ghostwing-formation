// The 8 regions. Each has its own palette, terrain silhouette, weather and landmark:
// no region is a recolour of another, and the route chart draws them differently too.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.REGIONS = [
    {
      id: 'harbor', name: 'Harbor Dawn', weather: 'Calm dawn', landmark: 'lighthouse',
      skyTop: '#1d2a5e', skyMid: '#7a4a7e', skyLow: '#f2a65a', sun: '#ffd98a', sunY: 0.62,
      ground: ['#2e6f8e', '#35799b', '#2a6484', '#3d84a6'], shore: '#e8d8a8',
      hill: '#3a5f7a', accent: '#ffb347', wind: 1.5, gust: 0.4, cargo: 2,
      brief: 'Boats below, lighthouse ahead. Learn the slipstream cone.'
    },
    {
      id: 'canyon', name: 'Red Canyon', weather: 'Thermal lift', landmark: 'mesa',
      skyTop: '#27407c', skyMid: '#b65c4a', skyLow: '#f7c873', sun: '#ffe9b0', sunY: 0.4,
      ground: ['#a34a2e', '#b85a36', '#8f3e26', '#c46a42'], shore: '#d98e5f',
      hill: '#7e3520', accent: '#ffd166', wind: 3, gust: 1.2, cargo: 1,
      brief: 'Mesas and a river bend. Thermals lift both aircraft.'
    },
    {
      id: 'dune', name: 'Dune Sea', weather: 'Heat wind', landmark: 'oasis',
      skyTop: '#2a4a8c', skyMid: '#d98a4a', skyLow: '#f9d976', sun: '#fff3c4', sunY: 0.3,
      ground: ['#e0aa5e', '#eab96e', '#d49a4e', '#f0c67e'], shore: '#c98d45',
      hill: '#c98d45', accent: '#2ec4b6', wind: 5, gust: 2, cargo: 2,
      brief: 'Dune crests and one green oasis. Crosswind drifts cargo.'
    },
    {
      id: 'pine', name: 'Pine Highlands', weather: 'Golden valley light', landmark: 'firetower',
      skyTop: '#2b6cb8', skyMid: '#63b8cf', skyLow: '#ffe6a8', sun: '#fff3b0', sunY: 0.45,
      ground: ['#46a24e', '#5cb85a', '#358a44', '#7cc75f'], shore: '#f2d492',
      hill: '#2f7048', accent: '#ffd166', wind: 2.5, gust: 1, cargo: 1,
      brief: 'Sunlit forest ridges and a bright river. Follow the gold gate glow.'
    },
    {
      id: 'volcano', name: 'Volcano Ash', weather: 'Ash drift', landmark: 'volcano',
      skyTop: '#241a33', skyMid: '#6e3a4a', skyLow: '#e86a3a', sun: '#ff9a5c', sunY: 0.55,
      ground: ['#4a3a3a', '#574444', '#3d3030', '#655050'], shore: '#ff7a3a',
      hill: '#33262b', accent: '#ffcf56', wind: 4, gust: 2.4, cargo: 2,
      brief: 'A cone with a lava seam. Ash pushes the formation wide.'
    },
    {
      id: 'storm', name: 'Storm Coast', weather: 'Rain gusts', landmark: 'stormwall',
      skyTop: '#131e33', skyMid: '#2c4258', skyLow: '#5e7d8c', sun: '#b8ccd4', sunY: 0.5,
      ground: ['#1e4a5e', '#26586e', '#183e50', '#2e647c'], shore: '#9ab4ba',
      hill: '#1a2e3d', accent: '#ffd166', wind: 8, gust: 5, cargo: 1,
      brief: 'Dark sea and rain cells. Gusts buffet Pip wide - shepherd her back.'
    },
    {
      id: 'aurora', name: 'Aurora Ice', weather: 'Aurora sky', landmark: 'icelake',
      skyTop: '#0b1533', skyMid: '#1d3a5e', skyLow: '#3a7d8c', sun: '#e8f6ff', sunY: 0.25,
      ground: ['#dfeef5', '#cfe3ee', '#eaf6fb', '#bcd6e6'], shore: '#8fc3d9',
      hill: '#5e84a0', accent: '#7bf1a8', wind: 2, gust: 0.8, cargo: 2,
      brief: 'Snowfield and a glass ice lake under aurora ribbons.'
    },
    {
      id: 'lantern', name: 'Lantern Night', weather: 'Festival calm', landmark: 'lanternvillage',
      skyTop: '#120f33', skyMid: '#33255e', skyLow: '#7a3a6e', sun: '#ffe9c4', sunY: 0.3,
      ground: ['#2a3a2e', '#33472f', '#22301f', '#3d5538'], shore: '#f2c46b',
      hill: '#1d2a33', accent: '#ffb347', wind: 1.5, gust: 0.5, cargo: 1,
      brief: 'Village lanterns and fireworks. Land at the festival runway.'
    }
  ];

  GW.regionAt = function (index) {
    return GW.REGIONS[GW.clamp(index, 0, GW.REGIONS.length - 1)];
  };

  // Total cargo drops across the tour; the counts strip promises 12.
  GW.totalCargoDrops = function () {
    return GW.REGIONS.reduce(function (sum, r) { return sum + r.cargo; }, 0);
  };
})(typeof window !== 'undefined' ? window : globalThis);
