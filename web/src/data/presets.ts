export interface PresetStep {
  smoke: boolean;
  heat: boolean;
  flame: boolean;
  manualCall: boolean;
  ack: boolean;
  caption: string;
}

export interface DemoPreset {
  id: string;
  title: string;
  shortTitle: string;
  badge: string;
  summary: string;
  steps: PresetStep[];
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'false-alarm',
    title: 'Single-Sensor False Alarm',
    shortTitle: 'False Alarm',
    badge: 'O1',
    summary: 'Proves dust/cooking smoke alone only raises WARNING — never water.',
    steps: [
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 0: Baseline NORMAL (000) — zone clear.' },
      { smoke: true, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 1: Cooking fumes trigger Smoke (S=1). ANY=1, CONFIRM=0 -> WARNING (001).' },
      { smoke: true, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 2: Smoke persists, still alone -> holds WARNING (001).' },
      { smoke: true, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 3: Still 1 sensor — sprinkler valve stays strictly OFF.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 4: Fumes clear (S=0) -> auto-returns to NORMAL (000).' },
    ],
  },
  {
    id: 'transient-spike',
    title: 'Transient Spike Rejection',
    shortTitle: 'Transient Spike',
    badge: 'O4',
    summary: '3 edges of CONFIRM enter ALARM and count to 2, then drop — zero water released.',
    steps: [
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 1: S+H spike (CONFIRM=1) -> enters ALARM (010), count=0/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 2: Spike held -> ALARM (010), count=1/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 3: 3rd edge -> ALARM (010), count=2/3 (boundary: NO water yet!).' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 4: Spike disappears -> count discarded, back to NORMAL (000)!' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 5: Clean state — water was never released.' },
    ],
  },
  {
    id: 'report-22',
    title: '22-Cycle Report Scenario',
    shortTitle: '22-Cycle Report',
    badge: 'Fig.10',
    summary: 'Exact Figures 10.1 & 10.2 timeline: warning -> alarm -> sprinkle -> cooldown -> hold -> ACK.',
    steps: Array.from({ length: 22 }, (_, n) => {
      const smoke = n >= 1 && n <= 8;
      const heat = n >= 3 && n <= 9;
      const flame = n >= 5 && n <= 7;
      const ack = n === 18;
      const notes: Record<number, string> = {
        0: 'Edge 0: All clear — NORMAL (000).',
        1: 'Edge 1: Smoke activates -> WARNING (001).',
        2: 'Edge 2: Smoke only -> WARNING (001).',
        3: 'Edge 3: Heat joins Smoke -> ALARM (010), verification starts (count=0/3).',
        4: 'Edge 4: S+H held -> ALARM (010), count=1/3.',
        5: 'Edge 5: Flame joins (S+H+F) -> ALARM (010), count=2/3.',
        6: 'Edge 6: 4th confirmed edge -> SPRINKLE (011), water valve OPENS.',
        7: 'Edge 7: Full fire S+H+F -> SPRINKLE (011).',
        8: 'Edge 8: Flame clears (S+H remain) -> SPRINKLE (011).',
        9: 'Edge 9: Only Heat remains -> cautious hold keeps SPRINKLE (011).',
        10: 'Edge 10: All sensors clear -> COOLDOWN (100), water stays ON (count=0/5).',
        11: 'Edge 11: Cooldown edge 2 -> COOLDOWN (100), count=1/5.',
        12: 'Edge 12: Cooldown edge 3 -> COOLDOWN (100), count=2/5.',
        13: 'Edge 13: Cooldown edge 4 -> COOLDOWN (100), count=3/5.',
        14: 'Edge 14: Cooldown edge 5 -> COOLDOWN (100), count=4/5.',
        15: 'Edge 15: Cooldown complete -> HOLD (101), water OFF, alarm latched.',
        16: 'Edge 16: Waiting for human acknowledgement in HOLD (101).',
        17: 'Edge 17: Alarm remains latched in HOLD (101).',
        18: 'Edge 18: ACK=1 with all inputs clear -> returns to NORMAL (000)!',
        19: 'Edge 19: Post-recovery NORMAL (000).',
        20: 'Edge 20: Post-recovery NORMAL (000).',
        21: 'Edge 21: End of Figures 10.1 & 10.2 scenario.',
      };
      return { smoke, heat, flame, manualCall: false, ack, caption: notes[n] };
    }),
  },
  {
    id: 'reignition',
    title: 'Re-ignition During Cooldown',
    shortTitle: 'Re-ignition',
    badge: 'O6',
    summary: 'Shows cooldown aborting immediately back to SPRINKLE if a sensor reactivates.',
    steps: [
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 1: S+H -> ALARM (010), count=0/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 2: ALARM (010), count=1/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 3: ALARM (010), count=2/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 4: SPRINKLE (011), water ON.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 5: Sensors clear -> COOLDOWN (100), count=0/5.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 6: Cooldown progressing -> count=1/5.' },
      { smoke: false, heat: false, flame: true, manualCall: false, ack: false, caption: 'Edge 7: Flame flares back up! Aborts cooldown -> SPRINKLE (011), timer cleared.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 8: Flame clears again -> restarts fresh COOLDOWN (100), count=0/5.' },
    ],
  },
  {
    id: 'manual-ack',
    title: 'Manual Call & Premature ACK Safety',
    shortTitle: 'Manual & ACK',
    badge: 'O7/O8',
    summary: 'Manual Call raises ALARM without water; ACK is blocked while Smoke stays active.',
    steps: [
      { smoke: false, heat: false, flame: false, manualCall: true, ack: false, caption: 'Edge 1: Break-glass Manual Call (M=1) -> ALARM (010), sprinkler OFF.' },
      { smoke: false, heat: false, flame: false, manualCall: true, ack: false, caption: 'Edge 2: M held — water never opens from Manual Call alone.' },
      { smoke: false, heat: false, flame: false, manualCall: true, ack: false, caption: 'Edge 3: M held — count stays 0.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 4: Manual Call restored -> returns to NORMAL (000).' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 5: Real fire S+H -> ALARM (010), count=0/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 6: ALARM (010), count=1/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 7: ALARM (010), count=2/3.' },
      { smoke: true, heat: true, flame: false, manualCall: false, ack: false, caption: 'Edge 8: SPRINKLE (011), water ON.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 9: Clear -> COOLDOWN (100), count=0/5.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 10: COOLDOWN count=1/5.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 11: COOLDOWN count=2/5.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 12: COOLDOWN count=3/5.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 13: COOLDOWN count=4/5.' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: false, caption: 'Edge 14: Valve closes -> HOLD (101), alarm latched.' },
      { smoke: true, heat: false, flame: false, manualCall: false, ack: true, caption: 'Edge 15: Premature ACK=1 while Smoke=1 -> IGNORED! Stays in HOLD (101).' },
      { smoke: false, heat: false, flame: false, manualCall: false, ack: true, caption: 'Edge 16: Smoke cleared + ACK=1 -> safely returns to NORMAL (000)!' },
    ],
  },
];
