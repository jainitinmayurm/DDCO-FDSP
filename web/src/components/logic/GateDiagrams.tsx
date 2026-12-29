import type { MooreOutputs, SensorSignals, StateCode } from '../../engine/fireController';
import { STATE_META } from '../../engine/fireController';

interface GateDiagramsProps {
  smoke: boolean;
  heat: boolean;
  flame: boolean;
  sensors: SensorSignals;
  state: StateCode;
  outputs: MooreOutputs;
}

const wire = (on: boolean, activeColor = '#10b981') => ({
  stroke: on ? activeColor : '#334155',
  strokeWidth: on ? 2.4 : 1.4,
});

export function GateDiagrams({
  smoke,
  heat,
  flame,
  sensors,
  state,
  outputs,
}: GateDiagramsProps) {
  const { sh, sf, hf, confirm, anyDet } = sensors;
  const { q2, q1, q0, termSprinkle, termCooldown, sprinkler } = outputs;
  const nq2 = !q2;
  const nq1 = !q1;
  const nq0 = !q0;
  const isUnused = state === 6 || state === 7;

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
      {/* Fig. 6.3 — Sensor Logic Circuit */}
      <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-3 lg:col-span-7">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Fig. 6.3 — Sensor Logic Circuit (Live Wires)
            </h2>
            <p className="text-[10px] text-slate-500">
              3 AND gates + 2 OR gates • Toggle S/H/F switches to trace live signal propagation
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="flex items-center gap-1 text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> HIGH=1
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <span className="h-2 w-2 rounded-full bg-slate-600" /> LOW=0
            </span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-[#080d18] p-2">
          <svg viewBox="0 0 560 225" className="h-auto min-w-[440px] w-full select-none">
            {/* Vertical Input Rails */}
            {/* S rail x=52, H rail x=86, F rail x=120 */}
            <text x="52" y="16" textAnchor="middle" fill={smoke ? '#f8fafc' : '#64748b'} fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              S={smoke ? 1 : 0}
            </text>
            <line x1="52" y1="22" x2="52" y2="208" {...wire(smoke, '#f59e0b')} />

            <text x="86" y="16" textAnchor="middle" fill={heat ? '#fdba74' : '#64748b'} fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              H={heat ? 1 : 0}
            </text>
            <line x1="86" y1="22" x2="86" y2="208" {...wire(heat, '#f59e0b')} />

            <text x="120" y="16" textAnchor="middle" fill={flame ? '#fca5a5' : '#64748b'} fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              F={flame ? 1 : 0}
            </text>
            <line x1="120" y1="22" x2="120" y2="208" {...wire(flame, '#f59e0b')} />

            {/* AND Gate 1: S·H (y=36..68) */}
            <line x1="52" y1="44" x2="195" y2="44" {...wire(smoke, '#f59e0b')} />
            <circle cx="52" cy="44" r="3" fill={smoke ? '#f59e0b' : '#475569'} />
            <line x1="86" y1="60" x2="195" y2="60" {...wire(heat, '#f59e0b')} />
            <circle cx="86" cy="60" r="3" fill={heat ? '#f59e0b' : '#475569'} />
            <path d="M195,34 L220,34 A18,18 0 0 1 220,70 L195,70 Z" fill={sh ? '#064e3b' : '#111827'} stroke={sh ? '#10b981' : '#475569'} strokeWidth="1.8" />
            <text x="214" y="55" textAnchor="middle" fill={sh ? '#a7f3d0' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              AND
            </text>
            <text x="275" y="47" fill={sh ? '#6ee7b7' : '#64748b'} fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              S·H = {sh ? 1 : 0}
            </text>
            <polyline points="238,52 325,52 325,84 358,84" fill="none" {...wire(sh, '#10b981')} />

            {/* AND Gate 2: S·F (y=80..112) */}
            <line x1="52" y1="88" x2="195" y2="88" {...wire(smoke, '#f59e0b')} />
            <circle cx="52" cy="88" r="3" fill={smoke ? '#f59e0b' : '#475569'} />
            <line x1="120" y1="104" x2="195" y2="104" {...wire(flame, '#f59e0b')} />
            <circle cx="120" cy="104" r="3" fill={flame ? '#f59e0b' : '#475569'} />
            <path d="M195,78 L220,78 A18,18 0 0 1 220,114 L195,114 Z" fill={sf ? '#064e3b' : '#111827'} stroke={sf ? '#10b981' : '#475569'} strokeWidth="1.8" />
            <text x="214" y="99" textAnchor="middle" fill={sf ? '#a7f3d0' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              AND
            </text>
            <text x="275" y="91" fill={sf ? '#6ee7b7' : '#64748b'} fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              S·F = {sf ? 1 : 0}
            </text>
            <line x1="238" y1="96" x2="360" y2="96" {...wire(sf, '#10b981')} />

            {/* AND Gate 3: H·F (y=124..156) */}
            <line x1="86" y1="132" x2="195" y2="132" {...wire(heat, '#f59e0b')} />
            <circle cx="86" cy="132" r="3" fill={heat ? '#f59e0b' : '#475569'} />
            <line x1="120" y1="148" x2="195" y2="148" {...wire(flame, '#f59e0b')} />
            <circle cx="120" cy="148" r="3" fill={flame ? '#f59e0b' : '#475569'} />
            <path d="M195,122 L220,122 A18,18 0 0 1 220,158 L195,158 Z" fill={hf ? '#064e3b' : '#111827'} stroke={hf ? '#10b981' : '#475569'} strokeWidth="1.8" />
            <text x="214" y="143" textAnchor="middle" fill={hf ? '#a7f3d0' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              AND
            </text>
            <text x="275" y="135" fill={hf ? '#6ee7b7' : '#64748b'} fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              H·F = {hf ? 1 : 0}
            </text>
            <polyline points="238,140 325,140 325,108 358,108" fill="none" {...wire(hf, '#10b981')} />

            {/* 3-input OR Gate: CONFIRM */}
            <path
              d="M352,72 Q368,96 352,120 L376,120 Q402,120 416,96 Q402,72 376,72 Z"
              fill={confirm ? '#7f1d1d' : '#111827'}
              stroke={confirm ? '#ef4444' : '#475569'}
              strokeWidth="1.9"
            />
            <text x="383" y="99" textAnchor="middle" fill={confirm ? '#fecaca' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              OR
            </text>
            <line x1="416" y1="96" x2="458" y2="96" {...wire(confirm, '#ef4444')} />
            <rect x="458" y="81" width="90" height="30" rx="6" fill={confirm ? '#7f1d1d' : '#111827'} stroke={confirm ? '#ef4444' : '#334155'} strokeWidth="1.5" />
            <text x="503" y="95" textAnchor="middle" fill={confirm ? '#fecaca' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              CONFIRM
            </text>
            <text x="503" y="106" textAnchor="middle" fill={confirm ? '#fca5a5' : '#64748b'} fontSize="9" fontFamily="JetBrains Mono, monospace">
              = {confirm ? 1 : 0}
            </text>

            {/* 3-input OR Gate: ANY (bottom) */}
            <line x1="52" y1="176" x2="195" y2="176" {...wire(smoke, '#f59e0b')} />
            <circle cx="52" cy="176" r="3" fill={smoke ? '#f59e0b' : '#475569'} />
            <line x1="86" y1="190" x2="195" y2="190" {...wire(heat, '#f59e0b')} />
            <circle cx="86" cy="190" r="3" fill={heat ? '#f59e0b' : '#475569'} />
            <line x1="120" y1="204" x2="195" y2="204" {...wire(flame, '#f59e0b')} />
            <circle cx="120" cy="204" r="3" fill={flame ? '#f59e0b' : '#475569'} />

            <path
              d="M190,166 Q206,190 190,214 L214,214 Q240,214 254,190 Q240,166 214,166 Z"
              fill={anyDet ? '#78350f' : '#111827'}
              stroke={anyDet ? '#f59e0b' : '#475569'}
              strokeWidth="1.9"
            />
            <text x="221" y="193" textAnchor="middle" fill={anyDet ? '#fde68a' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              OR
            </text>
            <line x1="254" y1="190" x2="458" y2="190" {...wire(anyDet, '#f59e0b')} />
            <rect x="458" y="175" width="90" height="30" rx="6" fill={anyDet ? '#78350f' : '#111827'} stroke={anyDet ? '#f59e0b' : '#334155'} strokeWidth="1.5" />
            <text x="503" y="189" textAnchor="middle" fill={anyDet ? '#fde68a' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              ANY
            </text>
            <text x="503" y="200" textAnchor="middle" fill={anyDet ? '#fcd34d' : '#64748b'} fontSize="9" fontFamily="JetBrains Mono, monospace">
              = {anyDet ? 1 : 0}
            </text>
          </svg>
        </div>
      </section>

      {/* Fig. 7.3 — Sprinkler Output Decoder */}
      <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-3 lg:col-span-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Fig. 7.3 — Sprinkler Output Decoder
            </h2>
            <p className="text-[10px] text-slate-500">
              SPRINKLER = Q2&apos;Q1Q0 + Q2Q1&apos;Q0&apos; (no don&apos;t-cares for 110/111)
            </p>
          </div>
          <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
            Q={STATE_META[state].bits}
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-[#080d18] p-2">
          <svg viewBox="0 0 430 185" className="h-auto min-w-[360px] w-full select-none">
            {/* Upper AND: Q2' Q1 Q0 (SPRINKLE 011) */}
            <text x="12" y="34" fill={nq2 ? '#67e8f9' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">Q2&apos;={nq2 ? 1 : 0}</text>
            <line x1="60" y1="30" x2="118" y2="30" {...wire(nq2, '#06b6d4')} />

            <text x="12" y="52" fill={q1 ? '#67e8f9' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">Q1 ={q1 ? 1 : 0}</text>
            <line x1="60" y1="48" x2="118" y2="48" {...wire(q1, '#06b6d4')} />

            <text x="12" y="70" fill={q0 ? '#67e8f9' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">Q0 ={q0 ? 1 : 0}</text>
            <line x1="60" y1="66" x2="118" y2="66" {...wire(q0, '#06b6d4')} />

            <path d="M118,22 L148,22 A26,26 0 0 1 148,74 L118,74 Z" fill={termSprinkle ? '#164e63' : '#111827'} stroke={termSprinkle ? '#22d3ee' : '#475569'} strokeWidth="1.9" />
            <text x="142" y="47" textAnchor="middle" fill={termSprinkle ? '#a5f3fc' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">AND</text>
            <text x="142" y="59" textAnchor="middle" fill={termSprinkle ? '#67e8f9' : '#64748b'} fontSize="8" fontFamily="JetBrains Mono, monospace">011</text>
            <polyline points="174,48 214,48 214,81 244,81" fill="none" {...wire(termSprinkle, '#22d3ee')} />

            {/* Lower AND: Q2 Q1' Q0' (COOLDOWN 100) */}
            <text x="12" y="122" fill={q2 ? '#67e8f9' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">Q2 ={q2 ? 1 : 0}</text>
            <line x1="60" y1="118" x2="118" y2="118" {...wire(q2, '#06b6d4')} />

            <text x="12" y="140" fill={nq1 ? '#67e8f9' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">Q1&apos;={nq1 ? 1 : 0}</text>
            <line x1="60" y1="136" x2="118" y2="136" {...wire(nq1, '#06b6d4')} />

            <text x="12" y="158" fill={nq0 ? '#67e8f9' : '#64748b'} fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">Q0&apos;={nq0 ? 1 : 0}</text>
            <line x1="60" y1="154" x2="118" y2="154" {...wire(nq0, '#06b6d4')} />

            <path d="M118,110 L148,110 A26,26 0 0 1 148,162 L118,162 Z" fill={termCooldown ? '#164e63' : '#111827'} stroke={termCooldown ? '#22d3ee' : '#475569'} strokeWidth="1.9" />
            <text x="142" y="135" textAnchor="middle" fill={termCooldown ? '#a5f3fc' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">AND</text>
            <text x="142" y="147" textAnchor="middle" fill={termCooldown ? '#67e8f9' : '#64748b'} fontSize="8" fontFamily="JetBrains Mono, monospace">100</text>
            <polyline points="174,136 214,136 214,103 244,103" fill="none" {...wire(termCooldown, '#22d3ee')} />

            {/* Final OR Gate */}
            <path
              d="M236,68 Q252,92 236,116 L260,116 Q286,116 300,92 Q286,68 260,68 Z"
              fill={sprinkler ? '#164e63' : '#111827'}
              stroke={sprinkler ? '#22d3ee' : '#475569'}
              strokeWidth="1.9"
            />
            <text x="267" y="95" textAnchor="middle" fill={sprinkler ? '#a5f3fc' : '#94a3b8'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              OR
            </text>
            <line x1="300" y1="92" x2="328" y2="92" {...wire(sprinkler, '#22d3ee')} />

            <rect x="328" y="74" width="90" height="36" rx="6" fill={sprinkler ? '#164e63' : isUnused ? '#3b0764' : '#111827'} stroke={sprinkler ? '#22d3ee' : isUnused ? '#a855f7' : '#334155'} strokeWidth="1.6" />
            <text x="373" y="90" textAnchor="middle" fill={sprinkler ? '#a5f3fc' : isUnused ? '#e9d5ff' : '#94a3b8'} fontSize="9.2" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              SPRINKLER
            </text>
            <text x="373" y="103" textAnchor="middle" fill={sprinkler ? '#67e8f9' : '#64748b'} fontSize="9" fontFamily="JetBrains Mono, monospace">
              = {sprinkler ? '1 (OPEN)' : '0 (SHUT)'}
            </text>

            {/* Safety callout */}
            <text x="215" y="177" textAnchor="middle" fill={isUnused ? '#d8b4fe' : '#64748b'} fontSize="9" fontFamily="JetBrains Mono, monospace">
              {isUnused
                ? `FAULT ${STATE_META[state].bits}: Both AND terms evaluate to 0 — valve safely LOCKED SHUT.`
                : 'Unused codes 110 & 111 both output 0 on all 4 Moore lines.'}
            </text>
          </svg>
        </div>

        {/* All 4 Moore equations */}
        <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
          <div className={`rounded border px-2 py-1 ${outputs.normalLed ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-slate-800 bg-slate-950/60 text-slate-400'}`}>
            NORMAL = Q2&apos;Q1&apos;Q0&apos; → <strong>{outputs.normalLed ? 1 : 0}</strong>
          </div>
          <div className={`rounded border px-2 py-1 ${outputs.warningLed ? 'border-amber-500/40 bg-amber-500/10 text-amber-300' : 'border-slate-800 bg-slate-950/60 text-slate-400'}`}>
            WARN = Q2&apos;Q1&apos;Q0 → <strong>{outputs.warningLed ? 1 : 0}</strong>
          </div>
          <div className={`rounded border px-2 py-1 ${outputs.alarm ? 'border-red-500/40 bg-red-500/10 text-red-300' : 'border-slate-800 bg-slate-950/60 text-slate-400'}`}>
            ALARM = Q2&apos;Q1+Q2Q1&apos; → <strong>{outputs.alarm ? 1 : 0}</strong>
          </div>
          <div className={`rounded border px-2 py-1 ${outputs.sprinkler ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300' : 'border-slate-800 bg-slate-950/60 text-slate-400'}`}>
            SPR = Q2&apos;Q1Q0+Q2Q1&apos;Q0&apos; → <strong>{outputs.sprinkler ? 1 : 0}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
