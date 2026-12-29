import type { MooreOutputs, StateCode } from '../../engine/fireController';
import { STATE_META } from '../../engine/fireController';

interface ZoneCanvasProps {
  smoke: boolean;
  heat: boolean;
  flame: boolean;
  manualCall: boolean;
  onToggleManualCall: () => void;
  state: StateCode;
  outputs: MooreOutputs;
}

const DROP_X = [285, 304, 322, 338, 355, 372, 389, 406, 424, 442];

export function ZoneCanvas({
  smoke,
  heat,
  flame,
  manualCall,
  onToggleManualCall,
  state,
  outputs,
}: ZoneCanvasProps) {
  const meta = STATE_META[state];
  const isSpraying = outputs.sprinkler;
  const isAlarm = outputs.alarm;
  const isWarn = outputs.warningLed;
  const isNormal = outputs.normalLed;
  const isFault = state === 6 || state === 7;

  return (
    <div className="panel-grid relative overflow-hidden rounded-xl border border-slate-800 bg-[#0c1424] p-2">
      <div className="mb-1 flex items-center justify-between px-2 pt-0.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400/80" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
            Protected Zone — Lab Room Cutaway
          </span>
        </div>
        <span className="font-mono text-[10px] text-slate-500">
          State:{' '}
          <strong className={isFault ? 'text-purple-300' : isSpraying ? 'text-cyan-300' : isAlarm ? 'text-red-300' : isWarn ? 'text-amber-300' : 'text-emerald-300'}>
            {meta.name} ({meta.bits})
          </strong>
        </span>
      </div>

      <svg
        viewBox="0 0 760 288"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Animated protected zone cutaway showing smoke, heat, flame detectors, sprinkler head, wall annunciator panel, and break-glass manual call point"
      >
        <defs>
          <linearGradient id="wallBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#121c30" />
            <stop offset="100%" stopColor="#0a101d" />
          </linearGradient>
          <radialGradient id="heatGlow" cx="50%" cy="65%" r="60%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#ef4444" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sprayCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.03" />
          </linearGradient>
          <linearGradient id="alarmFlash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>
          <filter id="glowSoft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Room Enclosure */}
        <rect x="18" y="24" width="540" height="236" rx="8" fill="url(#wallBg)" stroke="#25334a" strokeWidth="2" />
        {/* Floor slab */}
        <rect x="18" y="236" width="540" height="24" rx="2" fill="#172033" stroke="#25334a" strokeWidth="1" />
        <line x1="18" y1="236" x2="558" y2="236" stroke="#334155" strokeWidth="1.5" />

        {/* Subtle Ceiling Water Supply Pipe */}
        <rect x="18" y="42" width="356" height="8" rx="2" fill={isSpraying ? '#0891b2' : '#334155'} />
        <line x1="22" y1="45" x2="370" y2="45" stroke={isSpraying ? '#67e8f9' : '#475569'} strokeWidth="1.5" strokeDasharray={isSpraying ? '10 6' : undefined} className={isSpraying ? 'anim-dash' : undefined} />

        {/* Alarm red wash */}
        {isAlarm && <rect x="19" y="25" width="538" height="211" rx="7" fill="url(#alarmFlash)" className="anim-strobe" />}

        {/* Heat ambient glow */}
        {heat && <ellipse cx="364" cy="182" rx="190" ry="88" fill="url(#heatGlow)" />}

        {/* Lab Equipment Silhouettes (workbench + server rack) */}
        <g opacity="0.85">
          {/* Workbench */}
          <rect x="46" y="196" width="136" height="8" rx="2" fill="#27344a" />
          <rect x="58" y="204" width="8" height="32" fill="#1e293b" />
          <rect x="162" y="204" width="8" height="32" fill="#1e293b" />
          {/* Monitor on desk */}
          <rect x="78" y="166" width="46" height="24" rx="2" fill="#0f172a" stroke="#3b4d68" strokeWidth="1.5" />
          <rect x="97" y="190" width="8" height="6" fill="#3b4d68" />
          <rect x="83" y="171" width="36" height="14" fill="#0ea5e9" opacity="0.18" />
          {/* Storage Rack */}
          <rect x="470" y="128" width="66" height="108" rx="4" fill="#162033" stroke="#2c3c55" strokeWidth="1.5" />
          {[142, 162, 182, 202].map((ry) => (
            <g key={ry}>
              <rect x="478" y={ry} width="50" height="12" rx="2" fill="#0f172a" stroke="#25334a" strokeWidth="1" />
              <circle cx="486" cy={ry + 6} r="2" fill={isAlarm ? '#ef4444' : '#10b981'} />
              <line x1="494" y1={ry + 6} x2="522" y2={ry + 6} stroke="#334155" strokeWidth="1.5" />
            </g>
          ))}
        </g>

        {/* Wall Thermometer Gauge (for Heat sensor H) */}
        <g transform="translate(36, 98)">
          <rect x="0" y="0" width="22" height="72" rx="11" fill="#0b1220" stroke={heat ? '#f97316' : '#334155'} strokeWidth="1.5" />
          <rect x="7" y={heat ? 14 : 44} width="8" height={heat ? 46 : 16} rx="4" fill={heat ? '#f97316' : '#38bdf8'} />
          <circle cx="11" cy="60" r="7" fill={heat ? '#ef4444' : '#0284c7'} />
          <text x="11" y="84" textAnchor="middle" fill={heat ? '#fdba74' : '#64748b'} fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            {heat ? '82°C' : '24°C'}
          </text>
        </g>

        {/* Drifting Smoke Haze (when S=1) */}
        {smoke && (
          <g>
            <ellipse cx="170" cy="96" rx="68" ry="26" fill="#94a3b8" className="anim-smoke" />
            <ellipse cx="265" cy="118" rx="76" ry="22" fill="#cbd5e1" opacity="0.35" className="anim-smoke-slow" />
            <ellipse cx="355" cy="98" rx="62" ry="20" fill="#94a3b8" opacity="0.4" className="anim-smoke" />
            <ellipse cx="235" cy="148" rx="58" ry="18" fill="#64748b" opacity="0.3" className="anim-smoke-slow" />
          </g>
        )}

        {/* Water Spray Cone & Droplets (when sprinkler=1) */}
        {isSpraying && (
          <g>
            <polygon points="364,74 266,236 462,236" fill="url(#sprayCone)" />
            {DROP_X.map((dx, i) => (
              <line
                key={dx}
                x1={364 + (dx - 364) * 0.25}
                y1="78"
                x2={dx}
                y2="92"
                stroke="#67e8f9"
                strokeWidth="2"
                strokeLinecap="round"
                className="anim-drop"
                style={{ animationDelay: `${(i * 0.11).toFixed(2)}s` }}
              />
            ))}
            {/* Floor puddle reflection */}
            <ellipse cx="364" cy="236" rx="84" ry="4" fill="#22d3ee" opacity="0.35" />
          </g>
        )}

        {/* Animated Flame (when F=1) */}
        {flame && (
          <g transform="translate(364, 234)">
            <g className="anim-flame">
              <path
                d="M0,-68 C16,-44 30,-28 24,-6 C20,4 10,2 0,2 C-10,2 -20,4 -24,-6 C-30,-28 -16,-44 0,-68 Z"
                fill="#ef4444"
                filter="url(#glowSoft)"
              />
              <path
                d="M0,-48 C10,-32 18,-20 14,-4 C11,2 6,1 0,1 C-6,1 -11,2 -14,-4 C-18,-20 -10,-32 0,-48 Z"
                fill="#f59e0b"
              />
              <path
                d="M0,-28 C5,-19 8,-11 6,-2 C4,1 2,1 0,1 C-2,1 -4,1 -6,-2 C-8,-11 -5,-19 0,-28 Z"
                fill="#fef08a"
              />
            </g>
          </g>
        )}

        {/* Ceiling Sensors & Sprinkler Head */}
        {/* 1. Smoke Detector (S) */}
        <g transform="translate(150, 26)">
          <rect x="-26" y="0" width="52" height="14" rx="4" fill="#1e293b" stroke={smoke ? '#cbd5e1' : '#334155'} strokeWidth="1.5" />
          <path d="M-18,14 h36 l-6,8 h-24 z" fill={smoke ? '#475569' : '#0f172a'} stroke={smoke ? '#e2e8f0' : '#334155'} strokeWidth="1.2" />
          <circle cx="0" cy="18" r="3" fill={smoke ? '#f8fafc' : '#334155'} filter={smoke ? 'url(#glowSoft)' : undefined} />
          <text x="0" y="34" textAnchor="middle" fill={smoke ? '#f1f5f9' : '#64748b'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
            SMOKE {smoke ? '[1]' : '[0]'}
          </text>
        </g>

        {/* 2. Heat Detector (H) */}
        <g transform="translate(262, 26)">
          <rect x="-26" y="0" width="52" height="14" rx="4" fill="#1e293b" stroke={heat ? '#fb923c' : '#334155'} strokeWidth="1.5" />
          <path d="M-16,14 h32 l-5,8 h-22 z" fill={heat ? '#7c2d12' : '#0f172a'} stroke={heat ? '#f97316' : '#334155'} strokeWidth="1.2" />
          <circle cx="0" cy="18" r="3" fill={heat ? '#fb923c' : '#334155'} filter={heat ? 'url(#glowSoft)' : undefined} />
          <text x="0" y="34" textAnchor="middle" fill={heat ? '#fdba74' : '#64748b'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
            HEAT {heat ? '[1]' : '[0]'}
          </text>
        </g>

        {/* 3. Central Sprinkler Head */}
        <g transform="translate(364, 50)">
          <rect x="-7" y="0" width="14" height="14" fill={isSpraying ? '#0891b2' : '#475569'} />
          <polygon points="-16,18 16,18 11,24 -11,24" fill={isSpraying ? '#22d3ee' : '#334155'} stroke={isSpraying ? '#a5f3fc' : '#475569'} strokeWidth="1" />
          <text x="0" y="-12" textAnchor="middle" fill={isSpraying ? '#67e8f9' : '#64748b'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            SPRINKLER {isSpraying ? 'OPEN' : 'SHUT'}
          </text>
        </g>

        {/* 4. Flame Detector (F) */}
        <g transform="translate(468, 26)">
          <rect x="-26" y="0" width="52" height="14" rx="4" fill="#1e293b" stroke={flame ? '#f87171' : '#334155'} strokeWidth="1.5" />
          <path d="M-16,14 h32 l-5,8 h-22 z" fill={flame ? '#7f1d1d' : '#0f172a'} stroke={flame ? '#ef4444' : '#334155'} strokeWidth="1.2" />
          <circle cx="0" cy="18" r="3" fill={flame ? '#ef4444' : '#334155'} filter={flame ? 'url(#glowSoft)' : undefined} />
          <text x="0" y="34" textAnchor="middle" fill={flame ? '#fca5a5' : '#64748b'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
            FLAME {flame ? '[1]' : '[0]'}
          </text>
        </g>

        {/* Right Side: Wall Annunciator Panel & Clickable Break-Glass Manual Call */}
        <g transform="translate(576, 24)">
          {/* Annunciator Panel */}
          <rect x="0" y="0" width="166" height="144" rx="8" fill="#0f172a" stroke="#2c3c55" strokeWidth="1.8" />
          <text x="83" y="18" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" letterSpacing="1">
            ANNUNCIATOR PANEL
          </text>
          <line x1="12" y1="26" x2="154" y2="26" stroke="#1e293b" strokeWidth="1" />

          {/* Lamps */}
          {[
            { label: 'NORMAL', y: 46, on: isNormal, onColor: '#10b981', textOn: '#6ee7b7' },
            { label: 'WARNING', y: 74, on: isWarn, onColor: '#f59e0b', textOn: '#fcd34d' },
            { label: 'ALARM HOOTER', y: 102, on: isAlarm, onColor: '#ef4444', textOn: '#fca5a5', strobe: true },
            { label: 'SPRINKLER VALVE', y: 128, on: isSpraying, onColor: '#06b6d4', textOn: '#67e8f9' },
          ].map((lamp) => (
            <g key={lamp.label}>
              <circle
                cx="26"
                cy={lamp.y - 3}
                r="6.5"
                fill={lamp.on ? lamp.onColor : '#1e293b'}
                stroke={lamp.on ? lamp.textOn : '#334155'}
                strokeWidth="1.2"
                filter={lamp.on ? 'url(#glowSoft)' : undefined}
                className={lamp.on && lamp.strobe ? 'anim-strobe' : undefined}
              />
              <text
                x="41"
                y={lamp.y}
                fill={lamp.on ? lamp.textOn : '#64748b'}
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fontWeight={lamp.on ? '700' : '500'}
              >
                {lamp.label}
              </text>
            </g>
          ))}

          {/* Clickable Break-Glass Manual Call Unit */}
          <g
            transform="translate(0, 158)"
            onClick={onToggleManualCall}
            role="button"
            tabIndex={0}
            aria-pressed={manualCall}
            aria-label="Toggle Break-Glass Manual Call Switch"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleManualCall();
              }
            }}
            className="cursor-pointer"
          >
            <rect
              x="0"
              y="0"
              width="166"
              height="78"
              rx="8"
              fill={manualCall ? '#450a0a' : '#2a0f14'}
              stroke={manualCall ? '#f87171' : '#7f1d1d'}
              strokeWidth={manualCall ? '2.2' : '1.5'}
            />
            <text x="83" y="17" textAnchor="middle" fill={manualCall ? '#fecaca' : '#fca5a5'} fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              MANUAL CALL (M)
            </text>
            <rect x="48" y="25" width="70" height="34" rx="4" fill={manualCall ? '#dc2626' : '#991b1b'} stroke="#fca5a5" strokeWidth="1" />
            <circle cx="83" cy="42" r="9" fill={manualCall ? '#fef08a' : '#1e293b'} stroke="#fecaca" strokeWidth="1.2" />
            <text x="83" y="71" textAnchor="middle" fill={manualCall ? '#fde047' : '#cbd5e1'} fontSize="8.5" fontFamily="JetBrains Mono, monospace">
              {manualCall ? 'LATCHED — CLICK RESET' : 'CLICK TO PULL ALARM'}
            </text>
          </g>
        </g>

        {/* Bottom Legend inside SVG */}
        <text x="20" y="278" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          MOORE OUTPUTS: NORMAL={outputs.normalLed ? 1 : 0}  WARN={outputs.warningLed ? 1 : 0}  ALARM={outputs.alarm ? 1 : 0}  SPRINKLER={outputs.sprinkler ? 1 : 0}  |  STATE BITS Q2Q1Q0={meta.bits}
        </text>
      </svg>
    </div>
  );
}
