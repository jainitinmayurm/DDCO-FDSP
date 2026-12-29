import { describe, expect, it } from 'vitest';
import {
  computeMooreOutputs,
  createInitialRegisters,
  evaluateSensors,
  injectUnusedState,
  STATE,
  stepController,
  type StateCode,
} from './fireController';
import { runVerificationSuite } from './verificationSuite';

describe('fire_sensor_logic parity (Table 7.1)', () => {
  const expected: Array<[boolean, boolean, boolean, boolean, boolean, StateCode]> = [
    [false, false, false, false, false, STATE.NORMAL],
    [false, false, true, true, false, STATE.WARNING],
    [false, true, false, true, false, STATE.WARNING],
    [false, true, true, true, true, STATE.ALARM],
    [true, false, false, true, false, STATE.WARNING],
    [true, false, true, true, true, STATE.ALARM],
    [true, true, false, true, true, STATE.ALARM],
    [true, true, true, true, true, STATE.ALARM],
  ];

  it('matches all 8 sensor combinations for ANY, CONFIRM, and 1-edge state', () => {
    for (const [s, h, f, expAny, expConfirm, expState] of expected) {
      const sen = evaluateSensors(s, h, f);
      expect(sen.anyDet).toBe(expAny);
      expect(sen.confirm).toBe(expConfirm);

      const res = stepController(createInitialRegisters(), {
        smoke: s,
        heat: h,
        flame: f,
        manualCall: false,
        ack: false,
      });
      expect(res.state).toBe(expState);
    }
  });
});

describe('fire_controller full verification suite (T01-T17 & 5000 random cycles)', () => {
  it('passes all 8 combs, 17/17 directed tests, and 0 safety violations', () => {
    const report = runVerificationSuite(5000, 250303);
    expect(report.combResults).toHaveLength(8);
    expect(report.directedPassed).toBe(17);
    expect(report.directedTotal).toBe(17);
    expect(report.randomResult.violations).toBe(0);
    expect(report.randomResult.sprinklerWithoutAlarm).toBe(0);
    expect(report.randomResult.earlySprinkler).toBe(0);
    expect(report.randomResult.sprinklerActivations).toBeGreaterThan(0);
    expect(report.allPassed).toBe(true);
  });
});

describe('22-cycle demonstration waveform (Figures 10.1, 10.2 & Table 10.1)', () => {
  it('matches the exact state and output sequence for n = 0..21', () => {
    const expectedStates: StateCode[] = [
      STATE.NORMAL,   // n=0
      STATE.WARNING,  // n=1 (smoke on)
      STATE.WARNING,  // n=2
      STATE.ALARM,    // n=3 (heat joins smoke)
      STATE.ALARM,    // n=4 (count=1)
      STATE.ALARM,    // n=5 (flame joins, count=2)
      STATE.SPRINKLE, // n=6 (water on)
      STATE.SPRINKLE, // n=7
      STATE.SPRINKLE, // n=8
      STATE.SPRINKLE, // n=9 (only heat left, water stays on)
      STATE.COOLDOWN, // n=10 (all clear, cooldown 0)
      STATE.COOLDOWN, // n=11 (cooldown 1)
      STATE.COOLDOWN, // n=12 (cooldown 2)
      STATE.COOLDOWN, // n=13 (cooldown 3)
      STATE.COOLDOWN, // n=14 (cooldown 4)
      STATE.HOLD,     // n=15 (water off, alarm held)
      STATE.HOLD,     // n=16
      STATE.HOLD,     // n=17
      STATE.NORMAL,   // n=18 (ACK=1, all clear)
      STATE.NORMAL,   // n=19
      STATE.NORMAL,   // n=20
      STATE.NORMAL,   // n=21
    ];

    let reg = createInitialRegisters();
    for (let n = 0; n < 22; n++) {
      const res = stepController(reg, {
        smoke: n >= 1 && n <= 8,
        heat: n >= 3 && n <= 9,
        flame: n >= 5 && n <= 7,
        manualCall: false,
        ack: n === 18,
      });
      reg = { state: res.state, count: res.count };
      expect(res.state).toBe(expectedStates[n]);
      if (n === 1) expect(res.outputs.warningLed).toBe(true);
      if (n === 3) {
        expect(res.outputs.alarm).toBe(true);
        expect(res.outputs.sprinkler).toBe(false);
      }
      if (n === 6) expect(res.outputs.sprinkler).toBe(true);
      if (n === 10) {
        expect(res.state).toBe(STATE.COOLDOWN);
        expect(res.outputs.sprinkler).toBe(true);
      }
      if (n === 15) {
        expect(res.outputs.sprinkler).toBe(false);
        expect(res.outputs.alarm).toBe(true);
      }
      if (n === 18) {
        expect(res.outputs.normalLed).toBe(true);
        expect(res.outputs.alarm).toBe(false);
      }
    }
  });
});

describe('Unused state code safety & recovery (110 and 111)', () => {
  it('forces all outputs to 0 and recovers to NORMAL on next edge', () => {
    for (const code of [6, 7] as const) {
      const out = computeMooreOutputs(code);
      expect(out.normalLed).toBe(false);
      expect(out.warningLed).toBe(false);
      expect(out.alarm).toBe(false);
      expect(out.sprinkler).toBe(false);

      const res = stepController(injectUnusedState(code), {
        smoke: true,
        heat: true,
        flame: true,
        manualCall: true,
        ack: false,
      });
      expect(res.state).toBe(STATE.NORMAL);
      expect(res.count).toBe(0);
    }
  });
});
