export const REPORT_META = {
  title: 'Automatic Fire Detection and Sprinkler Control',
  courseCode: '25BCS303',
  courseName: 'Digital Design and Computer Organization',
  semester: 'Third Semester B.E. — CSE (AI & ML)',
  institution: 'AMC Engineering College',
  affiliation: 'Autonomous Institution under VTU Belagavi • Bannerghatta Road, Bengaluru',
  academicYear: '2026–27',
  guide: 'Prof. N Kavita Reddy',
  hod: 'Dr. Nandeeswar S B',
  principal: 'Dr. Yuvaraju B N',
  team: [
    'Jai Nitin Mayur M',
    'Jai Nithesh Mayur M',
    'Bhavish P S',
    'Chiranth L Urs',
    'Harsha K Shetty',
  ],
  disclaimer:
    'Software-only educational simulation for DDCO (25BCS303). No physical sensors, relays, or valves are used. Not a certified life-safety product.',
  safetyPolicies: [
    'A single active sensor triggers WARNING (001) only and can never open the sprinkler from NORMAL.',
    'Water is released only after 2-of-3 majority agreement (CONFIRM=1) persists for 4 consecutive clock edges (initial entry + VERIFY_N=3).',
    'Manual Call (M=1) latches ALARM (010) immediately without releasing water, preventing accidental flooding.',
    'Once spraying starts, even a single active sensor keeps water ON; all 3 sensors must stay clear for CLEAR_N=5 cooldown edges before closing.',
    'After cooldown, HOLD (101) keeps the alarm latched until ACK=1 is pressed with ALL sensors and Manual Call cleared.',
    'Unused state codes (110, 111) force all Moore outputs to 0 and safely recover to NORMAL (000) on the next rising clock edge.',
  ],
} as const;

export const TABLE_7_1 = [
  { s: 0, h: 0, f: 0, any: 0, confirm: 0, state: 'NORMAL', bits: '000' },
  { s: 0, h: 0, f: 1, any: 1, confirm: 0, state: 'WARNING', bits: '001' },
  { s: 0, h: 1, f: 0, any: 1, confirm: 0, state: 'WARNING', bits: '001' },
  { s: 0, h: 1, f: 1, any: 1, confirm: 1, state: 'ALARM', bits: '010' },
  { s: 1, h: 0, f: 0, any: 1, confirm: 0, state: 'WARNING', bits: '001' },
  { s: 1, h: 0, f: 1, any: 1, confirm: 1, state: 'ALARM', bits: '010' },
  { s: 1, h: 1, f: 0, any: 1, confirm: 1, state: 'ALARM', bits: '010' },
  { s: 1, h: 1, f: 1, any: 1, confirm: 1, state: 'ALARM', bits: '010' },
] as const;

export const TABLE_7_2 = [
  { state: 'NORMAL', bits: '000', normal: 1, warning: 0, alarm: 0, sprinkler: 0 },
  { state: 'WARNING', bits: '001', normal: 0, warning: 1, alarm: 0, sprinkler: 0 },
  { state: 'ALARM', bits: '010', normal: 0, warning: 0, alarm: 1, sprinkler: 0 },
  { state: 'SPRINKLE', bits: '011', normal: 0, warning: 0, alarm: 1, sprinkler: 1 },
  { state: 'COOLDOWN', bits: '100', normal: 0, warning: 0, alarm: 1, sprinkler: 1 },
  { state: 'HOLD', bits: '101', normal: 0, warning: 0, alarm: 1, sprinkler: 0 },
  { state: 'UNUSED', bits: '110', normal: 0, warning: 0, alarm: 0, sprinkler: 0 },
  { state: 'UNUSED', bits: '111', normal: 0, warning: 0, alarm: 0, sprinkler: 0 },
] as const;

export const TABLE_10_1 = [
  { edge: 1, event: 'Smoke becomes active', response: 'Warning lamp on' },
  { edge: 3, event: 'Heat joins smoke', response: 'Alarm on, verification starts' },
  { edge: 6, event: 'Agreement has persisted', response: 'Sprinkler on' },
  { edge: 10, event: 'All sensors clear', response: 'Cooldown begins, water on' },
  { edge: 15, event: 'Five clear edges completed', response: 'Sprinkler off, alarm held' },
  { edge: 18, event: 'Acknowledgement given', response: 'Return to normal' },
] as const;
