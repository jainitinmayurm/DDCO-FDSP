import { ShieldAlert, Zap } from 'lucide-react';
import { STATE, STATE_META, type StateCode, type TransitionId } from '../../engine/fireController';

interface FsmDiagramProps {
  state: StateCode;
  count: number;
  lastTransition: TransitionId;
  onInjectFault: (code: 6 | 7) => void;
}

interface NodeDef {
  code: StateCode;
  cx: number;
  cy: number;
  color: string;
  fill: string;
  outputs: string;
}

const NODES: NodeDef[] = [
  { code: STATE.NORMAL, cx: 120, cy: 96, color: '#10b981', fill: '#064e3b', outputs: 'N=1 W=0 A=0 S=0' },
  { code: STATE.WARNING, cx: 380, cy: 70, color: '#f59e0b', fill: '#78350f', outputs: 'N=0 W=1 A=0 S=0' },
  { code: STATE.ALARM, cx: 640, cy: 96, color: '#ef4444', fill: '#7f1d1d', outputs: 'N=0 W=0 A=1 S=0' },
  { code: STATE.SPRINKLE, cx: 640, cy: 256, color: '#06b6d4', fill: '#164e63', outputs: 'N=0 W=0 A=1 S=1' },
  { code: STATE.COOLDOWN, cx: 380, cy: 274, color: '#38bdf8', fill: '#0c4a6e', outputs: 'N=0 W=0 A=1 S=1' },
  { code: STATE.HOLD, cx: 120, cy: 256, color: '#a78bfa', fill: '#4c1d95', outputs: 'N=0 W=0 A=1 S=0' },
];

interface EdgeDef {
  id: TransitionId[];
  d: string;
  lx: number;
  ly: number;
  label: string;
  lw: number;
}

const EDGES: EdgeDef[] = [
  {
    id: ['NORMAL_TO_WARNING'],
    d: 'M165,78 Q250,42 330,61',
    lx: 248,
    ly: 46,
    label: 'ANY',
    lw: 34,
  },
  {
    id: ['WARNING_TO_NORMAL'],
    d: 'M330,83 Q250,103 170,95',
    lx: 252,
    ly: 96,
    label: '¬ANY',
    lw: 38,
  },
  {
    id: ['WARNING_TO_ALARM'],
    d: 'M430,61 Q515,42 595,78',
    lx: 512,
    ly: 46,
    label: 'C + M',
    lw: 44,
  },
  {
    id: ['ALARM_TO_WARNING'],
    d: 'M590,95 Q510,104 430,83',
    lx: 508,
    ly: 96,
    label: 'ANY·¬C·¬M',
    lw: 68,
  },
  {
    id: ['NORMAL_TO_ALARM'],
    d: 'M172,115 Q380,148 588,115',
    lx: 380,
    ly: 132,
    label: 'C + M',
    lw: 44,
  },
  {
    id: ['ALARM_TO_NORMAL'],
    d: 'M588,125 Q380,174 172,125',
    lx: 380,
    ly: 162,
    label: '¬ANY·¬M (abort)',
    lw: 88,
  },
  {
    id: ['ALARM_TO_SPRINKLE'],
    d: 'M640,141 L640,211',
    lx: 696,
    ly: 176,
    label: 'C, count=2',
    lw: 64,
  },
  {
    id: ['SPRINKLE_TO_COOLDOWN'],
    d: 'M590,256 Q510,236 430,260',
    lx: 510,
    ly: 241,
    label: '¬ANY',
    lw: 38,
  },
  {
    id: ['COOLDOWN_REIGNITE'],
    d: 'M430,285 Q512,306 592,272',
    lx: 510,
    ly: 298,
    label: 'ANY (re-ignite)',
    lw: 84,
  },
  {
    id: ['COOLDOWN_TO_HOLD'],
    d: 'M330,274 L172,262',
    lx: 251,
    ly: 274,
    label: 'count=4',
    lw: 48,
  },
  {
    id: ['HOLD_ACK_CLEAR'],
    d: 'M120,211 L120,143',
    lx: 66,
    ly: 177,
    label: 'ACK·¬ANY·¬M',
    lw: 78,
  },
  {
    id: ['HOLD_REARM'],
    d: 'M164,234 L596,120',
    lx: 432,
    ly: 196,
    label: 'C (re-arm)',
    lw: 62,
  },
];

export function FsmDiagram({ state, count, lastTransition, onInjectFault }: FsmDiagramProps) {
  const isUnused = state === 6 || state === 7;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
            Fig. 7.2 — 6-State Moore FSM Diagram
          </h2>
          <p className="text-[10px] text-slate-500">
            C = CONFIRM • M = Manual Call • Synchronous reset → NORMAL (000) from any state
          </p>
        </div>

        {/* Fault-safe unused code injection buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onInjectFault(6)}
            className="flex items-center gap-1 rounded-md border border-purple-500/45 bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200 transition-colors hover:bg-purple-500/25"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Test Unused State (110) Recovery</span>
          </button>
          <button
            type="button"
            onClick={() => onInjectFault(7)}
            className="rounded-md border border-purple-500/35 bg-slate-900 px-2 py-1 font-mono text-[10px] font-medium text-purple-300 transition-colors hover:bg-purple-500/15"
            title="Inject unused code 111"
          >
            Inject 111
          </button>
        </div>
      </div>

      {isUnused && (
        <div className="mb-2 flex items-center gap-2 rounded-lg border border-purple-500/45 bg-purple-500/15 px-3 py-1.5 text-xs text-purple-100">
          <ShieldAlert className="h-4 w-4 shrink-0 text-purple-300" />
          <span>
            <strong>Fault Active ({STATE_META[state].bits}):</strong> All 4 Moore outputs are forced to{' '}
            <code className="font-mono font-bold">0</code> (valve safely closed). Click{' '}
            <strong>+1 Clock Edge</strong> to watch the <code className="font-mono">default</code> branch recover to{' '}
            <strong>NORMAL (000)</strong>.
          </span>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-[#080d18] p-2">
        <svg viewBox="0 0 760 330" className="h-auto min-w-[660px] w-full select-none">
          <defs>
            <marker id="arr-dim" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0,0 7,3.5 0,7" fill="#475569" />
            </marker>
            <marker id="arr-act" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <polygon points="0,0 8,4 0,8" fill="#22d3ee" />
            </marker>
          </defs>

          {/* Transition Edges */}
          {EDGES.map((edge, idx) => {
            const active = edge.id.includes(lastTransition);
            return (
              <g key={idx}>
                <path
                  d={edge.d}
                  fill="none"
                  stroke={active ? '#22d3ee' : '#334155'}
                  strokeWidth={active ? '2.6' : '1.4'}
                  strokeDasharray={active ? '6 4' : undefined}
                  className={active ? 'anim-dash' : undefined}
                  markerEnd={active ? 'url(#arr-act)' : 'url(#arr-dim)'}
                />
                <rect
                  x={edge.lx - edge.lw / 2}
                  y={edge.ly - 8}
                  width={edge.lw}
                  height={16}
                  rx="4"
                  fill={active ? '#083344' : '#080d18'}
                  stroke={active ? '#22d3ee' : '#1e293b'}
                  strokeWidth="1"
                />
                <text
                  x={edge.lx}
                  y={edge.ly + 3.5}
                  textAnchor="middle"
                  fill={active ? '#67e8f9' : '#94a3b8'}
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={active ? '700' : '500'}
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Unused fault recovery indicator badge (bottom-right / top-left corner) */}
          {isUnused && (
            <g>
              <path
                d="M120,24 L120,46"
                fill="none"
                stroke="#c084fc"
                strokeWidth="2.4"
                strokeDasharray="5 3"
                className="anim-dash"
                markerEnd="url(#arr-act)"
              />
              <rect x="44" y="4" width="152" height="22" rx="6" fill="#3b0764" stroke="#c084fc" strokeWidth="1.4" />
              <text x="120" y="18" textAnchor="middle" fill="#f3e8ff" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                FAULT {STATE_META[state].bits} → default: 000
              </text>
            </g>
          )}

          {/* State Nodes */}
          {NODES.map((n) => {
            const meta = STATE_META[n.code];
            const active = state === n.code;
            const showCount =
              active && (n.code === STATE.ALARM || n.code === STATE.COOLDOWN);
            return (
              <g key={n.code}>
                {active && (
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r="50"
                    fill="none"
                    stroke={n.color}
                    strokeWidth="2"
                    opacity="0.45"
                  />
                )}
                <circle
                  cx={n.cx}
                  cy={n.cy}
                  r="43"
                  fill={active ? n.fill : '#0f172a'}
                  stroke={active ? n.color : '#334155'}
                  strokeWidth={active ? '2.8' : '1.6'}
                />
                <text
                  x={n.cx}
                  y={n.cy - 10}
                  textAnchor="middle"
                  fill={active ? '#f8fafc' : '#cbd5e1'}
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {meta.name}
                </text>
                <text
                  x={n.cx}
                  y={n.cy + 5}
                  textAnchor="middle"
                  fill={active ? n.color : '#64748b'}
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {meta.bits}
                </text>
                <text
                  x={n.cx}
                  y={n.cy + 20}
                  textAnchor="middle"
                  fill={active ? '#e2e8f0' : '#475569'}
                  fontSize="7.4"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {n.outputs}
                </text>
                {showCount && (
                  <g>
                    <rect
                      x={n.cx - 26}
                      y={n.cy + 36}
                      width="52"
                      height="15"
                      rx="4"
                      fill="#0f172a"
                      stroke={n.color}
                      strokeWidth="1.2"
                    />
                    <text
                      x={n.cx}
                      y={n.cy + 46.5}
                      textAnchor="middle"
                      fill={n.color}
                      fontSize="8.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                    >
                      cnt={count}/{n.code === STATE.ALARM ? 3 : 5}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
