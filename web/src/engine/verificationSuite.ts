import {
  computeMooreOutputs,
  createInitialRegisters,
  evaluateSensors,
  STATE,
  STATE_META,
  stepController,
  type ControllerInputs,
  type ControllerRegisters,
  type StateCode,
} from './fireController';

export interface CombResult {
  bits: string;
  smoke: boolean;
  heat: boolean;
  flame: boolean;
  anyDet: boolean;
  confirm: boolean;
  stateBits: string;
  warningLed: boolean;
  alarm: boolean;
  sprinkler: boolean;
  line: string;
}

export interface DirectedTestResult {
  id: string;
  name: string;
  expStateBits: string;
  actStateBits: string;
  expAlarm: boolean;
  actAlarm: boolean;
  expSprinkler: boolean;
  actSprinkler: boolean;
  passed: boolean;
  line: string;
}

export interface RandomSafetyResult {
  cycles: number;
  violations: number;
  sprinklerWithoutAlarm: number;
  earlySprinkler: number;
  sprinklerActivations: number;
  maxConfirmStreak: number;
  line: string;
}

export interface VerificationSuiteReport {
  combResults: CombResult[];
  directedResults: DirectedTestResult[];
  directedPassed: number;
  directedTotal: number;
  summaryLine: string;
  randomResult: RandomSafetyResult;
  allPassed: boolean;
}

/** Deterministic Mulberry32 PRNG so verification results are reproducible. */
function makeRng(seed = 250303) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Runs the exact verification sequence of tb_fire_controller.v (Listings 10.1 & 10.2). */
export function runVerificationSuite(
  randomCycles = 5000,
  seed = 250303
): VerificationSuiteReport {
  let reg: ControllerRegisters = createInitialRegisters();
  let inp: ControllerInputs = {
    smoke: false,
    heat: false,
    flame: false,
    manualCall: false,
    ack: false,
    reset: false,
  };

  const step = (n: number) => {
    for (let k = 0; k < n; k++) {
      const res = stepController(reg, inp);
      reg = { state: res.state, count: res.count };
    }
  };

  const restart = () => {
    inp = { smoke: false, heat: false, flame: false, manualCall: false, ack: false, reset: true };
    step(1);
    inp.reset = false;
  };

  // 1) All 8 sensor combinations (Listing 10.1)
  const combResults: CombResult[] = [];
  for (let i = 0; i < 8; i++) {
    restart();
    const smoke = Boolean((i >> 2) & 1);
    const heat = Boolean((i >> 1) & 1);
    const flame = Boolean(i & 1);
    inp.smoke = smoke;
    inp.heat = heat;
    inp.flame = flame;
    step(1);

    const sen = evaluateSensors(smoke, heat, flame);
    const out = computeMooreOutputs(reg.state);
    const bits = `${smoke ? 1 : 0}${heat ? 1 : 0}${flame ? 1 : 0}`;
    const stateBits = STATE_META[reg.state].bits;
    const line = `COMB ${bits} any=${sen.anyDet ? 1 : 0} confirm=${sen.confirm ? 1 : 0} state=${stateBits} warn=${out.warningLed ? 1 : 0} alarm=${out.alarm ? 1 : 0}`;

    combResults.push({
      bits,
      smoke,
      heat,
      flame,
      anyDet: sen.anyDet,
      confirm: sen.confirm,
      stateBits,
      warningLed: out.warningLed,
      alarm: out.alarm,
      sprinkler: out.sprinkler,
      line,
    });
  }

  // 2) 17 Directed tests T01–T17 (exact sequence from tb_fire_controller.v)
  const directedResults: DirectedTestResult[] = [];
  const check = (name: string, expState: StateCode, expAlarm: boolean, expSpr: boolean) => {
    const idx = directedResults.length + 1;
    const id = `T${String(idx).padStart(2, '0')}`;
    const out = computeMooreOutputs(reg.state);
    const passed = reg.state === expState && out.alarm === expAlarm && out.sprinkler === expSpr;
    const actStateBits = STATE_META[reg.state].bits;
    const expStateBits = STATE_META[expState].bits;
    const line = `${id} ${passed ? 'PASS' : 'FAIL'} ${name} state=${actStateBits} alarm=${out.alarm ? 1 : 0} sprinkler=${out.sprinkler ? 1 : 0}`;

    directedResults.push({
      id,
      name,
      expStateBits,
      actStateBits,
      expAlarm,
      actAlarm: out.alarm,
      expSprinkler: expSpr,
      actSprinkler: out.sprinkler,
      passed,
      line,
    });
  };

  restart();
  check('reset gives normal', STATE.NORMAL, false, false);

  inp.smoke = true;
  step(6);
  check('single sensor only warns', STATE.WARNING, false, false);

  inp.smoke = false;
  step(1);
  check('warning clears', STATE.NORMAL, false, false);

  inp.smoke = true;
  inp.heat = true;
  step(3);
  check('three edges: no water yet', STATE.ALARM, true, false);

  inp.smoke = false;
  inp.heat = false;
  step(1);
  check('transient is rejected', STATE.NORMAL, false, false);

  inp.smoke = true;
  inp.heat = true;
  step(4);
  check('fourth edge: water on', STATE.SPRINKLE, true, true);

  inp.smoke = false;
  step(2);
  check('one sensor keeps water on', STATE.SPRINKLE, true, true);

  inp.heat = false;
  step(1);
  check('all clear: cooldown', STATE.COOLDOWN, true, true);

  inp.flame = true;
  step(1);
  check('re-ignition during cooldown', STATE.SPRINKLE, true, true);

  inp.flame = false;
  step(5);
  check('cooldown not yet complete', STATE.COOLDOWN, true, true);

  step(1);
  check('water stops, alarm held', STATE.HOLD, true, false);

  inp.smoke = true;
  inp.ack = true;
  step(2);
  check('ack ignored while smoke present', STATE.HOLD, true, false);

  inp.smoke = false;
  step(1);
  check('ack returns to normal', STATE.NORMAL, false, false);

  inp.ack = false;
  inp.manualCall = true;
  step(8);
  check('manual call: alarm, no water', STATE.ALARM, true, false);

  inp.manualCall = false;
  step(1);
  check('manual call released', STATE.NORMAL, false, false);

  inp.heat = true;
  inp.flame = true;
  step(4);
  check('heat and flame: water on', STATE.SPRINKLE, true, true);

  inp.reset = true;
  step(1);
  inp.reset = false;
  check('reset during sprinkling', STATE.NORMAL, false, false);

  // 3) Random safety check (5,000 cycles)
  const rng = makeRng(seed);
  restart();
  let streak = 0;
  let prevSpr = false;
  let sprinklerWithoutAlarm = 0;
  let earlySprinkler = 0;
  let sprinklerActivations = 0;
  let maxConfirmStreak = 0;

  for (let i = 0; i < randomCycles; i++) {
    const r = Math.floor(rng() * 8);
    inp = {
      smoke: Boolean((r >> 2) & 1),
      heat: Boolean((r >> 1) & 1),
      flame: Boolean(r & 1),
      manualCall: Math.floor(rng() * 16) === 0,
      ack: Math.floor(rng() * 4) === 0,
      reset: false,
    };
    const res = stepController(reg, inp);
    reg = { state: res.state, count: res.count };

    streak = res.sensors.confirm ? streak + 1 : 0;
    if (streak > maxConfirmStreak) maxConfirmStreak = streak;

    if (res.outputs.sprinkler && !res.outputs.alarm) sprinklerWithoutAlarm++;
    if (res.outputs.sprinkler && !prevSpr) {
      sprinklerActivations++;
      if (streak < 4) earlySprinkler++;
    }
    prevSpr = res.outputs.sprinkler;
  }

  const violations = sprinklerWithoutAlarm + earlySprinkler;
  const directedPassed = directedResults.filter((t) => t.passed).length;
  const directedTotal = directedResults.length;
  const summaryLine = `SUMMARY ${directedPassed}/${directedTotal} directed tests passed`;
  const randomLine = `RANDOM ${randomCycles} cycles, safety violations = ${violations}`;

  return {
    combResults,
    directedResults,
    directedPassed,
    directedTotal,
    summaryLine,
    randomResult: {
      cycles: randomCycles,
      violations,
      sprinklerWithoutAlarm,
      earlySprinkler,
      sprinklerActivations,
      maxConfirmStreak,
      line: randomLine,
    },
    allPassed: directedPassed === directedTotal && violations === 0,
  };
}
