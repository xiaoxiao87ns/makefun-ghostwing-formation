// WAKE BRAID: drafting inside Pip's slipstream cone weaves a gold-and-teal ribbon
// between the two aircraft. The braid climbs one level every few seconds of draft,
// up to x5. SPLIT banks +50 per level on the spot; FORM UP keeps weaving. The braid
// never decays and never subtracts - it simply holds until you choose to bank it.
(function (root) {
  'use strict';
  var GW = root.GW = root.GW || {};

  GW.BRAID = {
    maxLevel: 5,
    pointsPerLevel: 50,
    secondsPerLevel: 6
  };

  GW.freshBraid = function () {
    return { level: 0, progress: 0, bankedTotal: 0, banks: 0, bestLevel: 0 };
  };

  // Points the current braid would pay if banked right now.
  GW.braidValue = function (braid) {
    return braid.level * GW.BRAID.pointsPerLevel;
  };

  // One step of weaving. Only drafting builds; not drafting simply holds the
  // level and the partial progress - there is no decay and no penalty.
  GW.stepBraid = function (braid, drafting, dt) {
    if (drafting && braid.level < GW.BRAID.maxLevel) {
      braid.progress += dt / GW.BRAID.secondsPerLevel;
      while (braid.progress >= 1 && braid.level < GW.BRAID.maxLevel) {
        braid.level++;
        braid.progress -= 1;
        if (braid.level > braid.bestLevel) braid.bestLevel = braid.level;
      }
      if (braid.level >= GW.BRAID.maxLevel) braid.progress = 0;
    }
    return braid;
  };

  // Bank the braid on a won split: pays +50 per level and resets to x0 so the
  // next draft starts weaving again. Banking an empty braid pays 0, harmlessly.
  GW.bankBraid = function (braid) {
    var points = GW.braidValue(braid);
    if (points > 0) {
      braid.bankedTotal += points;
      braid.banks++;
    }
    braid.level = 0;
    braid.progress = 0;
    return points;
  };

  // HUD wording, e.g. "BRAID x3 - BANK ON SPLIT +150".
  GW.braidLabel = function (braid) {
    if (braid.level <= 0) return 'BRAID x0 - DRAFT PIP TO WEAVE';
    return 'BRAID x' + braid.level + ' - BANK ON SPLIT +' + GW.braidValue(braid);
  };

  // Forecast wording for the FORM UP side of the choice card.
  GW.braidNextLabel = function (braid) {
    if (braid.level >= GW.BRAID.maxLevel) return 'braid x5 MAX';
    return 'braid x' + braid.level + ' to x' + (braid.level + 1);
  };
})(typeof window !== 'undefined' ? window : globalThis);
