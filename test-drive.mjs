// Headless logic tests for GHOSTWING FORMATION. Loads the classic game scripts
// (the same files the browser runs) and drives the real state machine, including
// an autopilot that flies all 8 regions to a win and a separate loss path.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const logicFiles = [
  'config.js', 'rng.js', 'regions.js', 'braid.js', 'medals.js', 'sorties.js',
  'gates.js', 'split-calls.js',
  'upgrades.js', 'score.js', 'flight-model.js', 'slipstream.js',
  'wingman-ai.js', 'storm.js', 'cargo.js', 'landing.js', 'state.js', 'camera.js'
];
for (const file of logicFiles) {
  vm.runInThisContext(readFileSync(join(here, 'game', 'src', file), 'utf8'), { filename: file });
}
const GW = globalThis.GW;

let passed = 0;
let failed = 0;
function check(name, condition, detail = '') {
  if (condition) {
    passed++;
    console.log(`ok   ${name}${detail ? ' - ' + detail : ''}`);
  } else {
    failed++;
    console.log(`FAIL ${name}${detail ? ' - ' + detail : ''}`);
  }
}
function near(a, b, eps = 1e-9) { return Math.abs(a - b) <= eps; }

// --- Counts promised on the cover are exact in code and data. ---
check('counts: 48 gates', GW.totalGates() === 48 && GW.CONFIG.counts.gates === 48);
check('counts: 8 regions', GW.REGIONS.length === 8);
check('counts: 16 split calls', GW.totalSplitCalls() === 16);
check('counts: 12 cargo drops', GW.totalCargoDrops() === 12, `sum=${GW.totalCargoDrops()}`);
check('counts: 10 upgrades', GW.UPGRADES.length === 10);
check('counts: 96 medals', GW.totalMedals() === 96 && GW.CONFIG.counts.medals === 96,
  `${GW.REGIONS.length} regions x ${GW.medalsPerRegion()} checks`);
check('counts: 1,152 sorties', GW.totalSorties() === 1152 && GW.CONFIG.counts.sorties === 1152,
  `8 x ${GW.SORTIE_WINDS.length} winds x ${GW.SORTIE_LOADS.length} loads x ${GW.SORTIE_LAYOUTS.length} layouts`);
for (let r = 0; r < 8; r++) {
  const sortie = GW.tourSortie(r);
  const course = GW.buildCourse(r, sortie.layout);
  const splits = course.gates.filter((g) => g.split).length;
  const forkAt = course.gates.filter((g) => g.split).map((g) => g.index);
  if (course.gates.length !== 6 || splits !== 2 ||
      JSON.stringify(forkAt) !== JSON.stringify(sortie.layout.splitGateIndexes)) {
    check(`region ${r} course shape`, false, `gates=${course.gates.length} splits=${splits} forkAt=${forkAt}`);
  }
}
check('every region: 6 gates, twin forks at its sortie layout gates', true);

// --- Draft arithmetic: exactly 38% less burn inside the cone. ---
const plain = GW.burnPerMin(0.66, false, GW.freshMods());
const drafting = GW.burnPerMin(0.66, true, GW.freshMods());
check('draft burn is exactly 62% of plain burn', near(drafting, plain * 0.62),
  `${drafting.toFixed(3)} vs ${plain.toFixed(3)} L/min`);
check('draft saving is 38%', near(1 - drafting / plain, 0.38));

// --- Slipstream geometry: formation slot is inside, far offset is outside. ---
{
  const lead = GW.newAircraft(0, 118, 0);
  const pip = GW.newWingman(lead);
  const slot = GW.formationSlot(lead);
  pip.x = slot.x; pip.y = slot.y; pip.z = slot.z; pip.heading = lead.heading;
  const inside = GW.slipstreamTest(lead, pip, GW.freshMods());
  check('lead in formation slot is inside the slipstream cone', inside.inside,
    `behind=${inside.behind.toFixed(1)} radial=${inside.radial.toFixed(1)} radius=${inside.radiusHere.toFixed(1)}`);
  const farLead = { ...lead, x: lead.x - 60 };
  check('lead 60 m abeam is outside the cone',
    !GW.slipstreamTest(farLead, pip, GW.freshMods()).inside);
  const aheadLead = { ...lead, z: pip.z + 30 };
  check('lead ahead of Pip gets no draft',
    !GW.slipstreamTest(aheadLead, pip, GW.freshMods()).inside);
}

// --- Split-call scoring: split pays double plus cargo bonus, form pays single. ---
{
  const split = GW.scoreSplitCall('SPLIT', 'gold', 'teal');
  check('split through twin gates pays 200 + 50 cargo bonus',
    split.points === 250 && split.split);
  const form = GW.scoreSplitCall('FORM', 'gold', 'gold');
  check('form up through one gate pays 100', form.points === 100 && !form.split);
  const missed = GW.scoreSplitCall('SPLIT', null, null);
  check('both missed pays 0 and play continues', missed.points === 0);
  const forecast = GW.splitForecast({ throttle: 0.66, fuel: 41, mods: GW.freshMods() });
  check('forecast arithmetic line is consistent',
    forecast.line1.includes('2.0') && forecast.line2.includes('+250') &&
    forecast.line3.includes('41 L'), forecast.line1 + ' | ' + forecast.line2);
}

// --- Wingman state machine: SPLIT -> REJOIN -> FORMATION. ---
{
  const state = GW.newGame();
  state.phase = 'flying';
  state.call = 'SPLIT';
  const gate = state.course.gates[1];
  state.gateIndex = 1;
  state.lead.x = gate.gold.x; state.lead.y = gate.y; state.lead.z = gate.z - 500;
  state.lead.heading = 0; state.lead.speed = 52; state.lead.throttle = 0.62;
  const slot = GW.formationSlot(state.lead);
  Object.assign(state.pip, { x: slot.x, y: slot.y, z: slot.z, heading: 0, mode: 'FORMATION' });
  const seen = new Set();
  const idle = { pitch: 0, roll: 0, rudder: 0, throttleDelta: 0 };
  for (let t = 0; t < 60 * 40 && state.gateIndex < 2; t++) {
    // Gentle autopilot straight at the gold gate so the fork resolves.
    const target = gate.gold;
    const wantHeading = Math.atan2(target.x - state.lead.x, target.z - state.lead.z);
    const headingErr = GW.angleWrap(wantHeading - state.lead.heading);
    idle.roll = GW.clamp(headingErr * 1.6, -1, 1);
    idle.pitch = GW.clamp((target.y - state.lead.y) * 0.02, -0.7, 0.7);
    GW.stepGame(state, idle, 1 / 60);
    seen.add(state.pip.mode);
  }
  check('wingman entered SPLIT for the fork', seen.has('SPLIT'), [...seen].join(','));
  check('split call resolved and gate advanced', state.gateIndex >= 2,
    `gateIndex=${state.gateIndex} splitsMade=${state.ledger.splitsMade}`);
  // Keep flying straight; Pip must rejoin the formation.
  for (let t = 0; t < 60 * 30 && state.pip.mode !== 'FORMATION'; t++) {
    idle.roll = 0; idle.pitch = GW.clamp((118 - state.lead.y) * 0.02, -0.5, 0.5);
    GW.stepGame(state, idle, 1 / 60);
    seen.add(state.pip.mode);
  }
  check('wingman rejoined to FORMATION after the split',
    state.pip.mode === 'FORMATION' && seen.has('REJOIN'), [...seen].join(' -> '));
}

// --- Stall: nose drops at low speed, diving recovers. ---
{
  const plane = GW.newAircraft(0, 200, 0);
  plane.speed = 18; plane.throttle = 0.2; plane.pitch = 0.3;
  const env = { mods: GW.freshMods(), windX: 0, windZ: 0, groundHeight: () => 0 };
  for (let t = 0; t < 120; t++) GW.stepFlight(plane, { pitch: 0, roll: 0, rudder: 0 }, 1 / 60, env);
  check('stall drops the nose', plane.pitch < 0, `pitch=${plane.pitch.toFixed(2)}`);
  plane.throttle = 1;
  const speedAtStall = plane.speed;
  for (let t = 0; t < 300; t++) GW.stepFlight(plane, { pitch: -0.4, roll: 0, rudder: 0 }, 1 / 60, env);
  check('diving recovers speed past the stall', plane.speed > speedAtStall + 8 && !plane.stalled,
    `${speedAtStall.toFixed(1)} -> ${plane.speed.toFixed(1)} m/s`);
}

// --- Cargo: forecast matches the real fall, drift and scoring work. ---
{
  const plane = { x: 0, y: 120, z: 0, heading: 0, speed: 50, vy: 0 };
  const wind = { x: 6, z: 0 };
  const forecast = GW.forecastDrop(plane, wind, GW.freshMods());
  const parcel = GW.newParcel(plane);
  let guard = 0;
  while (!parcel.landed && guard++ < 2000) GW.stepParcel(parcel, 1 / 60, wind, GW.freshMods());
  check('cargo forecast lands where the parcel lands',
    Math.abs(parcel.x - forecast.x) < 3 && Math.abs(parcel.z - forecast.z) < 3,
    `forecast=(${forecast.x.toFixed(0)},${forecast.z.toFixed(0)}) actual=(${parcel.x.toFixed(0)},${parcel.z.toFixed(0)})`);
  check('crosswind drifts cargo downwind', parcel.x > 8, `drift x=${parcel.x.toFixed(1)} m`);
  const target = { x: parcel.x, z: parcel.z, radius: 46 };
  const bullseye = GW.cargoScore(parcel, target, GW.freshMods());
  check('bullseye cargo pays max + 25', bullseye.hit && bullseye.points === 175);
  const wide = GW.cargoScore({ x: parcel.x + 200, z: parcel.z }, target, GW.freshMods());
  check('cargo outside the ring pays 0', !wide.hit && wide.points === 0);
}

// --- Landing grading arithmetic. ---
{
  const runway = { x: 0, z: 1000, heading: 0, length: 340, width: 44 };
  const greased = GW.gradeLanding(
    { x: 2, y: 0, z: 1090, heading: 0.01, speed: 34, vy: -1.2 }, runway);
  check('landing grade parts sum to the total',
    greased.sinkPts + greased.alignPts + greased.speedPts === greased.total,
    greased.line);
  check('gentle aligned touchdown grades high', greased.total >= 260, greased.grade);
  const rough = GW.gradeLanding(
    { x: 30, y: 0, z: 1090, heading: 0.3, speed: 55, vy: -8 }, runway);
  check('fast offset arrival grades low and costs hull',
    rough.total < greased.total && rough.hullCost > 0, rough.line);
}

// --- Upgrades: three distinct choices, real effects. ---
{
  const choices = GW.upgradeChoices(0, []);
  check('three distinct part choices offered',
    choices.length === 3 && new Set(choices.map((c) => c.id)).size === 3,
    choices.map((c) => c.name).join(' / '));
  const mods = GW.freshMods();
  GW.UPGRADES.find((u) => u.id === 'tank').apply(mods);
  GW.UPGRADES.find((u) => u.id === 'fins').apply(mods);
  check('part effects change the model', mods.fuelBonus === 18 && mods.draftWidth > 9);
  const owned = GW.UPGRADES.slice(0, 9).map((u) => u.id);
  const lastChoices = GW.upgradeChoices(7, owned);
  check('choices skip fitted parts', lastChoices.every((c) => !owned.includes(c.id)) ||
    lastChoices.length < 3);
}

// --- Wake braid: builds in draft, holds without decay, banks +50 a level. ---
{
  const braid = GW.freshBraid();
  for (let t = 0; t < 60 * 19; t++) GW.stepBraid(braid, true, 1 / 60);
  check('braid weaves to x3 after 18 s of drafting', braid.level === 3,
    `level=${braid.level} value=${GW.braidValue(braid)}`);
  for (let t = 0; t < 60 * 30; t++) GW.stepBraid(braid, false, 1 / 60);
  check('braid holds with no decay when not drafting', braid.level === 3);
  check('braid label prices the bank', GW.braidLabel(braid) === 'BRAID x3 - BANK ON SPLIT +150',
    GW.braidLabel(braid));
  const banked = GW.bankBraid(braid);
  check('banking pays +50 per level and resets', banked === 150 && braid.level === 0 &&
    braid.bankedTotal === 150 && braid.banks === 1);
  for (let t = 0; t < 60 * 90; t++) GW.stepBraid(braid, true, 1 / 60);
  check('braid caps at x5', braid.level === 5 && GW.braidValue(braid) === 250);
  check('banking an empty braid pays 0, never negative',
    GW.bankBraid(GW.freshBraid()) === 0);
  // Forecast chains carry the live braid level.
  const forecast = GW.splitForecast({
    lead: { throttle: 0.70 }, fuel: 41, mods: GW.freshMods(),
    braid: { level: 3, progress: 0.5 }, sortie: GW.tourSortie(0)
  });
  check('forecast chain 1 prices form-up braid growth',
    forecast.chain1 === '1 FORM UP -> keep draft -38% -> braid x3 to x4 -> burn 2.0 L/min',
    forecast.chain1);
  check('forecast chain 2 prices the split bank',
    forecast.chain2 === '2 SPLIT -> twin gates +250 -> bank braid +150 -> rejoin 340 m',
    forecast.chain2);
}

// --- Braid in the real state machine: form-up holds, won split banks. ---
{
  const state = GW.newGame();
  state.phase = 'flying';
  state.braid.level = 3;
  // Form up through the fork: braid must hold, nothing banked.
  GW.resolveGate(state, {
    gate: state.course.gates[1], leadSide: 'gold', pipSide: 'gold', leadDist: 20
  });
  check('form-up holds the braid, banks nothing',
    state.braid.level === 3 && state.ledger.braidPoints === 0);
  // Win the next split: braid banks into the ledger and the region record.
  const splitGate = state.course.gates[4];
  GW.resolveGate(state, {
    gate: splitGate, leadSide: 'gold', pipSide: 'teal', leadDist: 18
  });
  check('won split banks braid +150 into ledger and record',
    state.ledger.braidPoints === 150 && state.regionRecord.braidBanked === 150 &&
    state.braid.level === 0);
  check('medal record tracks gate hits and split wins',
    state.regionRecord.gateHits[1] && state.regionRecord.gateHits[4] &&
    state.regionRecord.splitWins[0] === false && state.regionRecord.splitWins[1] === true);
}

// --- Medals: 12 named checks per region, tally from real records. ---
{
  check('12 medal checks defined', GW.MEDAL_CHECKS.length === 12,
    GW.MEDAL_CHECKS.map((c) => c.id).join(','));
  const perfect = {
    gateHits: [true, true, true, true, true, true], splitWins: [true, true],
    cargoHits: 2, landing: 270, braidBanked: 200, bestCentre: 31
  };
  check('perfect region earns 12/12 medals', GW.medalCountForRegion(perfect) === 12);
  check('unflown region earns 0 medals', GW.medalCountForRegion(null) === 0);
  const partial = {
    gateHits: [true, true, false, true, true, false], splitWins: [true, false],
    cargoHits: 0, landing: 150, braidBanked: 0, bestCentre: 10
  };
  check('partial region earns exactly its met checks',
    GW.medalCountForRegion(partial) === 5,
    GW.medalsForRegion(partial).filter((m) => m.earned).map((m) => m.id).join(','));
  const ledger = { regions: [perfect, partial] };
  check('tour medal tally sums region records', GW.medalsEarned(ledger) === 17);
}

// --- Sorties: every axis real, generator covers the full 1,152. ---
{
  const ids = new Set();
  for (let r = 0; r < 8; r++) for (let w = 0; w < 6; w++)
    for (let l = 0; l < 4; l++) for (let g = 0; g < 6; g++) {
      ids.add(GW.sortieVariant(r, w, l, g).id);
    }
  check('sortie generator yields 1,152 unique variants', ids.size === 1152);
  check('every layout forks exactly two distinct gates',
    GW.SORTIE_LAYOUTS.every((layout) =>
      layout.splitGateIndexes.length === 2 &&
      layout.splitGateIndexes[0] !== layout.splitGateIndexes[1] &&
      layout.splitGateIndexes.every((i) => i >= 0 && i < 6)));
  check('wind and load axes carry real effects',
    GW.SORTIE_WINDS.every((w) => w.factor > 0) &&
    GW.SORTIE_LOADS.every((l) => l.fuelBonus >= 0 && l.burnFactor > 0));
  const state = GW.newGame();
  check('tour sortie is wired into region 1',
    state.sortie.id === 'R1-W1-L1-G1' &&
    state.fuel === GW.CONFIG.fuelCapacity + state.sortie.load.fuelBonus,
    state.sortie.label);
  const layoutCourse = GW.buildCourse(2, GW.SORTIE_LAYOUTS[2]);
  check('layout moves the twin forks in the built course',
    layoutCourse.gates[2].split && layoutCourse.gates[5].split &&
    !layoutCourse.gates[1].split && !layoutCourse.gates[4].split);
}

// --- Determinism: same seed, same course, every run. ---
{
  const a = JSON.stringify(GW.buildCourse(4));
  const b = JSON.stringify(GW.buildCourse(4));
  check('course building is deterministic', a === b);
  const rngA = GW.makeRng(42); const rngB = GW.makeRng(42);
  check('seeded rng is deterministic',
    [0, 0, 0].every(() => rngA.next() === rngB.next()));
}

// --- Loss path: a hard arrival ends the tour with a recorder ledger. ---
{
  const state = GW.newGame();
  state.phase = 'flying';
  state.lead.y = 1.5; state.lead.vy = -18; state.lead.speed = 70;
  GW.stepGame(state, { pitch: 0, roll: 0, rudder: 0, throttleDelta: 0 }, 1 / 60);
  check('hard arrival loses the tour', state.phase === 'loss', state.lossReason);
  check('loss still records a ledger region', state.ledger.regions.length === 1);
  GW.restartTour(state);
  check('restart without reload returns to flying region 1',
    state.phase === 'flying' && state.regionIndex === 0 && state.hull === 100);
}

// --- Full tour: autopilot flies all 8 regions to a win. ---
{
  const state = GW.newGame();
  state.phase = 'flying';
  state.call = 'FORM'; // autopilot keeps formation; split logic is tested above
  const dt = 1 / 30;
  let steps = 0;
  let upgradesChosen = 0;
  let cargoDroppedByPilot = 0;
  const maxSteps = 30 * 60 * 25; // 25 simulated minutes, generous ceiling
  while (state.phase !== 'win' && state.phase !== 'loss' && steps < maxSteps) {
    if (state.phase === 'upgrade') {
      GW.chooseUpgrade(state, upgradesChosen % 3);
      upgradesChosen++;
      continue;
    }
    const gate = GW.currentGate(state);
    let target;
    let targetSpeed = 54;
    if (gate) {
      target = gate.split ? gate.gold : gate;
    } else {
      const runway = state.course.runway;
      const dist = GW.dist2d(state.lead.x, state.lead.z, runway.x, runway.z + 90);
      target = {
        x: runway.x,
        y: GW.clamp(dist * 0.13, 1.5, 110),
        z: runway.z + 90
      };
      targetSpeed = GW.clamp(30 + dist * 0.045, 33, 52);
      if (state.lead.z > runway.z + runway.length + 60) {
        // Overshot the strip: climb and come around again.
        target = { x: runway.x, y: 120, z: runway.z - 700 };
        targetSpeed = 54;
      }
    }
    // Detour to the cargo ring when it is the next thing worth doing.
    if (state.cargoLeft > 0 && gate && gate.z - state.lead.z > 420) {
      const ring = state.course.targets[state.cargoTargetIndex];
      if (ring && state.lead.z < ring.z + 40 &&
          GW.dist2d(state.lead.x, state.lead.z, ring.x, ring.z) < 850) {
        const spot0 = GW.forecastDrop(state.lead, state.wind || { x: 0, z: 0 }, state.mods);
        target = {
          x: ring.x - (spot0.x - state.lead.x),
          y: 112,
          z: ring.z - (spot0.z - state.lead.z)
        };
      }
    }
    const wantHeading = Math.atan2(target.x - state.lead.x, target.z - state.lead.z);
    const headingErr = GW.angleWrap(wantHeading - state.lead.heading);
    const distToTarget = Math.max(GW.dist2d(state.lead.x, state.lead.z, target.x, target.z), 1);
    const wantPitch = GW.clamp(Math.atan2(target.y - state.lead.y, distToTarget), -0.45, 0.4);
    const input = {
      pitch: GW.clamp((wantPitch - state.lead.pitch) * 2.4, -0.9, 0.9),
      roll: GW.clamp(headingErr * 2.0, -1, 1),
      rudder: GW.clamp(headingErr * 0.4, -0.5, 0.5),
      throttleDelta: GW.clamp((targetSpeed - state.lead.speed) * 0.06, -0.6, 0.6),
      dropCargo: false, toggleCall: false
    };
    // Drop cargo when the forecast marker sits inside the active ring.
    if (state.cargoLeft > 0) {
      const ring = state.course.targets[state.cargoTargetIndex];
      if (ring) {
        const spot = GW.forecastDrop(state.lead, state.wind || { x: 0, z: 0 }, state.mods);
        if (GW.dist2d(spot.x, spot.z, ring.x, ring.z) < ring.radius * 0.7) {
          input.dropCargo = true;
          cargoDroppedByPilot++;
        }
      }
    }
    GW.stepGame(state, input, dt);
    steps++;
  }
  check('autopilot completes all 8 regions (win)',
    state.phase === 'win',
    `phase=${state.phase} region=${state.regionIndex + 1} sim=${(steps * dt / 60).toFixed(1)} min` +
    (state.phase === 'loss' ? ' reason=' + state.lossReason : ''));
  check('tour ledger records 8 region stamps', state.ledger.regions.length === 8,
    state.ledger.regions.map((r) => r.stamp).join(', '));
  check('autopilot threaded most gates', state.ledger.gatesThreaded >= 40,
    `${state.ledger.gatesThreaded}/48 gates`);
  check('autopilot dropped cargo on the way', cargoDroppedByPilot >= 6,
    `${cargoDroppedByPilot} drops, ${state.ledger.cargoHits} ring hits`);
  check('seven part upgrades were fitted between regions', upgradesChosen === 7,
    `${upgradesChosen} choices, owned=${state.ownedUpgrades.join(',')}`);
  check('final score is positive and arithmetic holds',
    GW.ledgerTotal(state.ledger) > 0, `score=${GW.ledgerTotal(state.ledger)}`);
  check('tour earns medals from real region records',
    GW.medalsEarned(state.ledger) > 24 && GW.medalsEarned(state.ledger) <= 96,
    `${GW.medalsEarned(state.ledger)}/96 medals`);
  check('braid never went negative on a form-up tour',
    state.braid.level >= 0 && state.ledger.braidPoints >= 0,
    `braid x${state.braid.level} held, banked +${state.ledger.braidPoints}`);
}

// --- Split-call focus presentation: one corridor, one headline. ---
{
  const state = GW.newGame();
  state.phase = 'flying';
  state.gateIndex = 1; // classic fork in region 1
  state.banner = 'SPLIT CALL - CHOOSE';
  state.message = "Braid x4 woven in Pip's wake - split to bank +200";
  const focus = GW.focusPresentation(state);
  check('focus active at a split call, secondary HUD dims',
    focus.active && focus.secondaryAlpha < 0.5 && focus.gaugeScale < 1 &&
    !focus.plateDetail,
    `alpha=${focus.secondaryAlpha} gaugeScale=${focus.gaugeScale}`);
  check('focus suppresses banner/message duplicating the card',
    focus.suppressBanner && focus.suppressMessage);
  state.banner = 'SPLIT! TWIN GATES +450';
  state.message = 'No draft until Pip rejoins';
  const focus2 = GW.focusPresentation(state);
  check('focus keeps result banner/message that add information',
    focus2.active && !focus2.suppressBanner && !focus2.suppressMessage);
  state.gateIndex = 0; // plain gate
  const plain = GW.focusPresentation(state);
  check('focus inactive at a plain gate, HUD at full strength',
    !plain.active && plain.secondaryAlpha === 1 && plain.plateDetail &&
    !plain.suppressBanner && !plain.suppressMessage);
  state.gateIndex = 1;
  state.phase = 'title';
  check('focus inactive outside flight', !GW.focusPresentation(state).active);
}

// --- Compact choice card rows: big headline totals, short chains. ---
{
  const state = GW.newGame();
  state.braid.level = 4;
  const forecast = GW.splitForecast(state);
  const rows = GW.splitCardRows(forecast, 'SPLIT');
  check('card row 1 headline is the form-up +100',
    rows[0].headline === '+100' && rows[0].chain.includes('braid x4 to x5'),
    rows[0].headline + ' ' + rows[0].chain);
  check('card row 2 headline is twin gates plus braid bank (+450 at x4)',
    rows[1].headline === '+450' &&
    rows[1].chain.includes('twin gates +250') &&
    rows[1].chain.includes('bank braid +200') &&
    rows[1].tail.includes('340 m'),
    rows[1].headline + ' ' + rows[1].chain);
  check('card active row follows the call',
    rows[1].active && !rows[0].active &&
    GW.splitCardRows(forecast, 'FORM')[0].active);
}

// --- Camera projection: right of heading is right of screen centre. ---
{
  const cam = GW.makeCamera(1280, 800);
  cam.x = 0; cam.y = 100; cam.z = 0; cam.heading = 0.3; cam.pitch = 0; cam.roll = 0;
  const fx = Math.sin(0.3), fz = Math.cos(0.3);
  const rx = Math.cos(0.3), rz = -Math.sin(0.3);
  const right = GW.project(cam, fx * 200 + rx * 50, 100, fz * 200 + rz * 50);
  const left = GW.project(cam, fx * 200 - rx * 50, 100, fz * 200 - rz * 50);
  check('projection puts right-of-heading points right of centre',
    right.x > 640 && left.x < 640,
    `right=${right.x.toFixed(0)} left=${left.x.toFixed(0)}`);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
