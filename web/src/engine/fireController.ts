export const VERIFY_N = 3;
export const CLEAR_N = 5;

export type StateCode = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type ValidStateCode = 0 | 1 | 2 | 3 | 4 | 5;

export const STATE = {
  NORMAL: 0 as StateCode,
  WARNING: 1 as StateCode,
  ALARM: 2 as StateCode,
  SPRINKLE: 3 as StateCode,
  COOLDOWN: 4 as StateCode,
  HOLD: 5 as StateCode,
  UNUSED_110: 6 as StateCode,
  UNUSED_111: 7 as StateCode,
} as const;

export const STATE_META: Record<
  StateCode,
  {
    name: string;
    bits: string;
    shortLabel: string;
    description: string;
    accent: 'emerald' | 'amber' | 'red' | 'cyan' | 'purple' | 'slate';
  }
> = {
  0: {
    name: 'NORMAL',
    bits: '000',
    shortLabel: 'NRM',
    description: 'All sensors clear; zone monitored normally.',
    accent: 'emerald',
  },
  1: {
    name: 'WARNING',
    bits: '001',
    shortLabel: 'WRN',
    description: 'Single sensor active; early alert, no alarm or water.',
    accent: 'amber',
  },
  2: {
    name: 'ALARM',
    bits: '010',
    shortLabel: 'ALM',
    description: 'Alarm active; verifying sustained fire before spraying.',
    accent: 'red',
  },
  3: {
    name: 'SPRINKLE',
    bits: '011',
    shortLabel: 'SPR',
    description: 'Fire confirmed for 4 edges; sprinkler valve open.',
    accent: 'cyan',
  },
  4: {
    name: 'COOLDOWN',
    bits: '100',
    shortLabel: 'CLD',
    description: 'Sensors clear; holding water open for 5-edge cooldown.',
    accent: 'cyan',
  },
  5: {
    name: 'HOLD',
    bits: '101',
    shortLabel: 'HLD',
    description: 'Water closed; alarm latched until valid ACK.',
    accent: 'red',
  },
  6: {
    name: 'UNUSED',
    bits: '110',
    shortLabel: 'FLT',
    description: 'Unused state code (fault injection); outputs forced 0.',
    accent: 'purple',
  },
  7: {
    name: 'UNUSED',
    bits: '111',
    shortLabel: 'FLT',
    description: 'Unused state code (fault injection); outputs forced 0.',
    accent: 'purple',
  },
};

export interface SensorInputs {
  smoke: boolean;
  heat: boolean;
  flame: boolean;
}

export interface ControllerInputs extends SensorInputs {
  manualCall: boolean;
  ack: boolean;
  reset?: boolean;
}

export interface SensorSignals {
  sh: boolean;
  sf: boolean;
  hf: boolean;
  anyDet: boolean;
  confirm: boolean;
  activeCount: number;
  activeNames: string[];
}

export interface MooreOutputs {
  q2: boolean;
  q1: boolean;
  q0: boolean;
  normalLed: boolean;
  warningLed: boolean;
  alarm: boolean;
  sprinkler: boolean;
  termSprinkle: boolean; // Q2' Q1 Q0
  termCooldown: boolean; // Q2 Q1' Q0'
}

export interface ControllerRegisters {
  state: StateCode;
  count: number; // 3-bit unsigned counter (0..7)
}

export type TransitionId =
  | 'RESET'
  | 'FAULT_RECOVER'
  | 'NORMAL_STAY'
  | 'NORMAL_TO_WARNING'
  | 'NORMAL_TO_ALARM'
  | 'WARNING_STAY'
  | 'WARNING_TO_NORMAL'
  | 'WARNING_TO_ALARM'
  | 'ALARM_COUNT'
  | 'ALARM_TO_SPRINKLE'
  | 'ALARM_MANUAL_HOLD'
  | 'ALARM_TO_WARNING'
  | 'ALARM_TO_NORMAL'
  | 'SPRINKLE_STAY'
  | 'SPRINKLE_TO_COOLDOWN'
  | 'COOLDOWN_REIGNITE'
  | 'COOLDOWN_COUNT'
  | 'COOLDOWN_TO_HOLD'
  | 'HOLD_REARM'
  | 'HOLD_ACK_CLEAR'
  | 'HOLD_STAY';

export interface NextStateResult {
  nextState: StateCode;
  nextCount: number;
  transitionId: TransitionId;
  reason: string;
}

export interface StepResult {
  prevState: StateCode;
  prevCount: number;
  state: StateCode;
  count: number;
  sensors: SensorSignals;
  outputs: MooreOutputs;
  transitionId: TransitionId;
  reason: string;
  nextHint: string;
  outputsReason: string;
}

export interface WaveformSample {
  cycle: number;
  smoke: boolean;
  heat: boolean;
  flame: boolean;
  manualCall: boolean;
  ack: boolean;
  reset: boolean;
  anyDet: boolean;
  confirm: boolean;
  state: StateCode;
  count: number;
  normalLed: boolean;
  warningLed: boolean;
  alarm: boolean;
  sprinkler: boolean;
  reason: string;
}

/** Mirrors fire_sensor_logic.v bit-for-bit. */
export function evaluateSensors(
  smoke: boolean,
  heat: boolean,
  flame: boolean
): SensorSignals {
  const sh = smoke && heat;
  const sf = smoke && flame;
  const hf = heat && flame;
  const anyDet = smoke || heat || flame;
  const confirm = sh || sf || hf;
  const activeNames: string[] = [];
  if (smoke) activeNames.push('Smoke');
  if (heat) activeNames.push('Heat');
  if (flame) activeNames.push('Flame');
  return {
    sh,
    sf,
    hf,
    anyDet,
    confirm,
    activeCount: activeNames.length,
    activeNames,
  };
}

/**
 * Mirrors the Moore output equations in Section 7.7 / Figure 7.3:
 *   NORMAL    = Q2' Q1' Q0'
 *   WARNING   = Q2' Q1' Q0
 *   ALARM     = Q2' Q1 + Q2 Q1'
 *   SPRINKLER = Q2' Q1 Q0 + Q2 Q1' Q0'
 * Unused codes 110 and 111 force every output to 0.
 */
export function computeMooreOutputs(state: StateCode): MooreOutputs {
  const q2 = Boolean((state >> 2) & 1);
  const q1 = Boolean((state >> 1) & 1);
  const q0 = Boolean(state & 1);

  const normalLed = !q2 && !q1 && !q0;
  const warningLed = !q2 && !q1 && q0;
  const alarm = (!q2 && q1) || (q2 && !q1);
  const termSprinkle = !q2 && q1 && q0;
  const termCooldown = q2 && !q1 && !q0;
  const sprinkler = termSprinkle || termCooldown;

  return {
    q2,
    q1,
    q0,
    normalLed,
    warningLed,
    alarm,
    sprinkler,
    termSprinkle,
    termCooldown,
  };
}

function sensorLabel(sensors: SensorSignals): string {
  if (sensors.activeNames.length === 0) return 'no sensors';
  return sensors.activeNames.join(' + ');
}

function formatBlockedAckList(sensors: SensorSignals, manualCall: boolean): string {
  const items = [...sensors.activeNames];
  if (manualCall) items.push('Manual Call');
  return items.join(', ');
}

/** Mirrors the combinational always @(*) block in fire_controller.v. */
export function computeNextState(
  state: StateCode,
  count: number,
  inputs: ControllerInputs,
  verifyN = VERIFY_N,
  clearN = CLEAR_N
): NextStateResult {
  const sensors = evaluateSensors(inputs.smoke, inputs.heat, inputs.flame);
  const { anyDet, confirm } = sensors;
  const { manualCall, ack, reset } = inputs;

  if (reset) {
    return {
      nextState: STATE.NORMAL,
      nextCount: 0,
      transitionId: 'RESET',
      reason:
        'Synchronous master reset asserted (reset=1): state cleared to NORMAL (000) and timer count reset to 0.',
    };
  }

  let nextState: StateCode = state;
  let nextCount = 0;
  let transitionId: TransitionId = 'NORMAL_STAY';
  let reason = '';

  switch (state) {
    case STATE.NORMAL:
    case STATE.WARNING: {
      const fromWarning = state === STATE.WARNING;
      if (confirm || manualCall) {
        nextState = STATE.ALARM;
        transitionId = fromWarning ? 'WARNING_TO_ALARM' : 'NORMAL_TO_ALARM';
        if (confirm && manualCall) {
          reason = `${sensors.activeCount} sensors active (${sensorLabel(sensors)}) AND Manual Call active: CONFIRM=1, M=1. Entering ALARM (010), timer count=0.`;
        } else if (confirm) {
          reason = `${sensors.activeCount} sensors active (${sensorLabel(sensors)}): CONFIRM=1. Escalating to ALARM (010) and starting verification timer (count=0/${verifyN}).`;
        } else {
          reason =
            'Manual Call (M=1) pressed without multi-sensor confirmation: entering ALARM (010) with sprinkler safely OFF.';
        }
      } else if (anyDet) {
        nextState = STATE.WARNING;
        transitionId = fromWarning ? 'WARNING_STAY' : 'NORMAL_TO_WARNING';
        reason = fromWarning
          ? `Single sensor still active (${sensorLabel(sensors)}): ANY=1, CONFIRM=0. Holding WARNING (001); sprinkler will never start from 1 sensor.`
          : `Single sensor active (${sensorLabel(sensors)}): ANY=1, CONFIRM=0. Moving to WARNING (001) to alert operators without releasing water.`;
      } else {
        nextState = STATE.NORMAL;
        transitionId = fromWarning ? 'WARNING_TO_NORMAL' : 'NORMAL_STAY';
        reason = fromWarning
          ? 'All sensors cleared (ANY=0, M=0): false alert resolved, returning to NORMAL (000).'
          : 'All inputs clear (ANY=0, CONFIRM=0, M=0): remaining in NORMAL (000).';
      }
      break;
    }

    case STATE.ALARM: {
      if (confirm) {
        if (count === verifyN - 1) {
          nextState = STATE.SPRINKLE;
          nextCount = 0;
          transitionId = 'ALARM_TO_SPRINKLE';
          reason = `CONFIRM=1 persisted for 4th consecutive edge (count reached ${count} = VERIFY_N−1). Opening sprinkler valve -> SPRINKLE (011).`;
        } else {
          nextState = STATE.ALARM;
          nextCount = (count + 1) & 0x7;
          transitionId = 'ALARM_COUNT';
          const remaining = verifyN - nextCount;
          reason = `${sensors.activeCount} sensors active (${sensorLabel(sensors)}): CONFIRM=1. Verification count ${nextCount}/${verifyN} — sprinkler opens after ${remaining} more confirmed clock edge${remaining === 1 ? '' : 's'}.`;
        }
      } else if (manualCall) {
        nextState = STATE.ALARM;
        nextCount = 0;
        transitionId = 'ALARM_MANUAL_HOLD';
        reason =
          'Manual Call (M=1) keeps ALARM (010) latched, while verification count resets to 0. Water is NEVER released by Manual Call alone.';
      } else if (anyDet) {
        nextState = STATE.WARNING;
        nextCount = 0;
        transitionId = 'ALARM_TO_WARNING';
        reason = `CONFIRM dropped (${sensorLabel(sensors)} only): transient spike rejected, verification count discarded (0), stepping back to WARNING (001).`;
      } else {
        nextState = STATE.NORMAL;
        nextCount = 0;
        transitionId = 'ALARM_TO_NORMAL';
        reason =
          'All sensors and Manual Call cleared before verification finished: transient rejected, count discarded (0), returning to NORMAL (000).';
      }
      break;
    }

    case STATE.SPRINKLE: {
      if (!anyDet) {
        nextState = STATE.COOLDOWN;
        nextCount = 0;
        transitionId = 'SPRINKLE_TO_COOLDOWN';
        reason = `All sensors cleared (ANY=0): entering COOLDOWN (100) with water STILL ON to guard against re-ignition (count=0/${clearN}).`;
      } else {
        nextState = STATE.SPRINKLE;
        nextCount = 0;
        transitionId = 'SPRINKLE_STAY';
        reason =
          sensors.activeCount === 1
            ? `Cautious hold: 1 sensor (${sensorLabel(sensors)}) is enough to keep water flowing in SPRINKLE (011).`
            : `${sensors.activeCount} sensors active (${sensorLabel(sensors)}): continuing suppression in SPRINKLE (011).`;
      }
      break;
    }

    case STATE.COOLDOWN: {
      if (anyDet) {
        nextState = STATE.SPRINKLE;
        nextCount = 0;
        transitionId = 'COOLDOWN_REIGNITE';
        reason = `Re-ignition detected (${sensorLabel(sensors)} active during cooldown): returning immediately to SPRINKLE (011) and clearing cooldown timer.`;
      } else if (count === clearN - 1) {
        nextState = STATE.HOLD;
        nextCount = 0;
        transitionId = 'COOLDOWN_TO_HOLD';
        reason = `All sensors remained clear through cooldown (count reached ${count} = CLEAR_N−1). Closing sprinkler valve -> HOLD (101); alarm stays latched.`;
      } else {
        nextState = STATE.COOLDOWN;
        nextCount = (count + 1) & 0x7;
        transitionId = 'COOLDOWN_COUNT';
        const remaining = clearN - nextCount;
        reason = `Zone clear (ANY=0): cooldown count ${nextCount}/${clearN}. Water remains ON for ${remaining} more clear edge${remaining === 1 ? '' : 's'}.`;
      }
      break;
    }

    case STATE.HOLD: {
      if (confirm) {
        nextState = STATE.ALARM;
        nextCount = 0;
        transitionId = 'HOLD_REARM';
        reason = `New confirmed fire (${sensorLabel(sensors)}) during HOLD: re-entering ALARM (010) to restart the 4-edge verification sequence.`;
      } else if (ack && !anyDet && !manualCall) {
        nextState = STATE.NORMAL;
        nextCount = 0;
        transitionId = 'HOLD_ACK_CLEAR';
        reason =
          'Valid acknowledgement received (ACK=1, ANY=0, M=0): operator cleared the latched alarm. Returning to NORMAL (000).';
      } else if (ack && (anyDet || manualCall)) {
        nextState = STATE.HOLD;
        nextCount = 0;
        transitionId = 'HOLD_STAY';
        reason = `ACK ignored: ${formatBlockedAckList(sensors, manualCall)} still active. Clear all sensors and Manual Call first.`;
      } else {
        nextState = STATE.HOLD;
        nextCount = 0;
        transitionId = 'HOLD_STAY';
        reason = anyDet
          ? `HOLD (101) latched: single sensor (${sensorLabel(sensors)}) active, alarm stays ON until cleared and ACK=1.`
          : 'HOLD (101) latched: water is OFF, alarm remains ON so an unattended event is not silently forgotten. Press ACK with inputs clear.';
      }
      break;
    }

    default: {
      nextState = STATE.NORMAL;
      nextCount = 0;
      transitionId = 'FAULT_RECOVER';
      reason = `Unused fault code (${STATE_META[state].bits}) caught by default branch: all outputs kept 0, safely recovering to NORMAL (000).`;
      break;
    }
  }

  return { nextState, nextCount, transitionId, reason };
}

export function describeOutputsRationale(state: StateCode): string {
  const out = computeMooreOutputs(state);
  if (state === 6 || state === 7) {
    return `Unused code ${STATE_META[state].bits}: strict Moore decoding forces normal=0, warning=0, alarm=0, sprinkler=0 (no don't-cares).`;
  }
  const active: string[] = [];
  if (out.normalLed) active.push('NORMAL=1');
  if (out.warningLed) active.push('WARNING=1');
  if (out.alarm) active.push('ALARM=1');
  if (out.sprinkler) active.push('SPRINKLER=1');
  const inactive: string[] = [];
  if (!out.alarm) inactive.push('ALARM=0');
  if (!out.sprinkler) inactive.push('SPRINKLER=0');

  return `Moore outputs depend only on present state ${STATE_META[state].name} (${STATE_META[state].bits}): ${active.join(', ')}${inactive.length ? ` • ${inactive.join(', ')}` : ''}.`;
}

export function describeNextTransitionHint(
  state: StateCode,
  count: number,
  inputs: ControllerInputs,
  verifyN = VERIFY_N,
  clearN = CLEAR_N
): string {
  const sensors = evaluateSensors(inputs.smoke, inputs.heat, inputs.flame);
  switch (state) {
    case STATE.NORMAL:
      return 'Toggle 1 sensor for WARNING (001), ≥2 sensors or Manual Call for ALARM (010), then step clock.';
    case STATE.WARNING:
      return 'Add a 2nd sensor (or Manual Call) to escalate to ALARM (010), or clear all sensors to return to NORMAL (000).';
    case STATE.ALARM: {
      if (sensors.confirm) {
        const edgesLeft = verifyN - count;
        return `Hold CONFIRM=1 for ${edgesLeft} more edge${edgesLeft === 1 ? '' : 's'} to open SPRINKLE (011). Drop to ≤1 sensor to abort.`;
      }
      if (inputs.manualCall) {
        return 'Next edge keeps ALARM (010) with count=0. Release Manual Call to return to NORMAL (000) or add ≥2 sensors to verify fire.';
      }
      return 'Next edge leaves ALARM (010) and discards timer count (0).';
    }
    case STATE.SPRINKLE:
      return sensors.anyDet
        ? 'Clear ALL 3 sensors (S=H=F=0) to enter COOLDOWN (100) — even 1 active sensor keeps water ON.'
        : 'Next rising edge moves to COOLDOWN (100) with water still ON.';
    case STATE.COOLDOWN: {
      if (sensors.anyDet) {
        return 'Next edge detects re-ignition and jumps straight back to SPRINKLE (011) with count=0.';
      }
      const edgesLeft = clearN - count;
      return `Keep all sensors clear for ${edgesLeft} more edge${edgesLeft === 1 ? '' : 's'} to close valve -> HOLD (101).`;
    }
    case STATE.HOLD:
      if (sensors.confirm) {
        return 'Next edge sees CONFIRM=1 and re-enters ALARM (010) to start fresh verification.';
      }
      if (inputs.ack && !sensors.anyDet && !inputs.manualCall) {
        return 'Next edge accepts ACK=1 and returns to NORMAL (000).';
      }
      if (inputs.ack && (sensors.anyDet || inputs.manualCall)) {
        return `Clear ${formatBlockedAckList(sensors, inputs.manualCall)} first so ACK can return to NORMAL (000).`;
      }
      return 'Set ACK=1 with all sensors & Manual Call cleared to return to NORMAL (000).';
    default:
      return 'Next rising clock edge automatically recovers from unused fault code to NORMAL (000).';
  }
}

/** Advances the FSM by one rising clock edge (synchronous reset). */
export function stepController(
  reg: ControllerRegisters,
  inputs: ControllerInputs,
  verifyN = VERIFY_N,
  clearN = CLEAR_N
): StepResult {
  const sensors = evaluateSensors(inputs.smoke, inputs.heat, inputs.flame);
  const { nextState, nextCount, transitionId, reason } = computeNextState(
    reg.state,
    reg.count,
    inputs,
    verifyN,
    clearN
  );
  const outputs = computeMooreOutputs(nextState);
  return {
    prevState: reg.state,
    prevCount: reg.count,
    state: nextState,
    count: nextCount,
    sensors,
    outputs,
    transitionId,
    reason,
    outputsReason: describeOutputsRationale(nextState),
    nextHint: describeNextTransitionHint(nextState, nextCount, inputs, verifyN, clearN),
  };
}

/** Injects an unused state code (110 or 111) into the state register for viva fault demos. */
export function injectUnusedState(code: 6 | 7): ControllerRegisters {
  return { state: code, count: 0 };
}

/** Generates the initial clean reset state. */
export function createInitialRegisters(): ControllerRegisters {
  return { state: STATE.NORMAL, count: 0 };
}
