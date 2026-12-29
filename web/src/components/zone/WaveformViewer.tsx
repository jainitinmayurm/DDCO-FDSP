import { useState } from 'react';
import { STATE_META, type WaveformSample } from '../../engine/fireController';

interface WaveformViewerProps {
  history: WaveformSample[];
}

const BIT_CHANNELS: Array<{
  key: keyof Pick<
    WaveformSample,
    'smoke' | 'heat' | 'flame' | 'manualCall' | 'ack' | 'warningLed' | 'alarm' | 'sprinkler'
  >;
  label: string;
  color: string;
}> = [
  { key: 'smoke', label: 'SMOKE', color: '#cbd5e1' },
  { key: 'heat', label: 'HEAT', color: '#fb923c' },
  { key: 'flame', label: 'FLAME', color: '#f87171' },
  { key: 'manualCall', label: 'MANUAL', color: '#fb7185' },
  { key: 'ack', label: 'ACK', color: '#34d399' },
  { key: 'warningLed', label: 'WARNING', color: '#fbbf24' },
  { key: 'alarm', label: 'ALARM', color: '#ef4444' },
  { key: 'sprinkler', label: 'SPRINKLER', color: '#22d3ee' },
];

const STATE_FILL: Record<number, string> = {
  0: '#064e3b',
  1: '#78350f',
  2: '#7f1d1d',
  3: '#164e63',
  4: '#0c4a6e',
  5: '#4c1d95',
  6: '#581c87',
  7: '#581c87',
};

const STATE_STROKE: Record<number, string> = {
  0: '#10b981',
  1: '#f59e0b',
  2: '#ef4444',
  3: '#06b6d4',
  4: '#38bdf8',
  5: '#a78bfa',
  6: '#c084fc',
  7: '#c084fc',
};

export function WaveformViewer({ history }: WaveformViewerProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const windowSamples = history.slice(-26);
  const cols = Math.max(windowSamples.length, 24);
  const cellW = 36;
  const labelW = 78;
  const totalW = labelW + cols * cellW + 10;

  const rowH = 22;
  const clkY = 20;
  const firstBitY = clkY + rowH + 6;
  const stateRowY = firstBitY + 5 * rowH + 4; // place STATE bus right between inputs and outputs
  const outStartY = stateRowY + 28;
  const totalH = outStartY + 3 * rowH + 14;

  const inspected = hoverIdx !== null && windowSamples[hoverIdx] ? windowSamples[hoverIdx] : null;

  const buildSquarePath = (vals: boolean[], yTop: number, h: number) => {
    if (vals.length === 0) return '';
    const yLow = yTop + h;
    let d = '';
    vals.forEach((v, i) => {
      const x0 = labelW + i * cellW;
      const x1 = x0 + cellW;
      const y = v ? yTop : yLow;
      if (i === 0) {
        d += `M${x0},${y} L${x1},${y}`;
      } else {
        const prevY = vals[i - 1] ? yTop : yLow;
        if (prevY !== y) d += ` L${x0},${y}`;
        d += ` L${x1},${y}`;
      }
    });
    return d;
  };

  const clkPath = (() => {
    let d = '';
    for (let i = 0; i < windowSamples.length; i++) {
      const x0 = labelW + i * cellW;
      const xm = x0 + cellW / 2;
      const x1 = x0 + cellW;
      const yHi = clkY + 2;
      const yLo = clkY + 14;
      d += i === 0 ? `M${x0},${yLo} L${x0},${yHi} L${xm},${yHi} L${xm},${yLo} L${x1},${yLo}` : ` L${x0},${yHi} L${xm},${yHi} L${xm},${yLo} L${x1},${yLo}`;
    }
    return d;
  })();

  const inputChannels = BIT_CHANNELS.slice(0, 5);
  const outputChannels = BIT_CHANNELS.slice(5);

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0a101d] p-2.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            Real-Time Timing Waveform
          </h2>
          <span className="font-mono text-[10px] text-slate-500">
            Last {windowSamples.length} edges (hover to inspect)
          </span>
        </div>

        <div className="min-h-[18px] font-mono text-[10px]">
          {inspected ? (
            <span className="rounded border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-cyan-200">
              Edge #{inspected.cycle}: S={inspected.smoke ? 1 : 0} H={inspected.heat ? 1 : 0} F={inspected.flame ? 1 : 0} M={inspected.manualCall ? 1 : 0} ACK={inspected.ack ? 1 : 0} →{' '}
              <strong>
                {STATE_META[inspected.state].name} ({STATE_META[inspected.state].bits})
              </strong>{' '}
              c={inspected.count}
            </span>
          ) : (
            <span className="text-slate-500">GTKWave-style bus trace (Fig. 10.1 &amp; 10.2)</span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-[#060b14]">
        <svg
          viewBox={`0 0 ${totalW} ${totalH}`}
          className="h-auto min-w-[740px] w-full select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Vertical cycle grid lines */}
          {Array.from({ length: cols + 1 }, (_, i) => (
            <line
              key={i}
              x1={labelW + i * cellW}
              y1={14}
              x2={labelW + i * cellW}
              y2={totalH - 4}
              stroke="#141e33"
              strokeWidth="1"
            />
          ))}

          {/* Top cycle numbers */}
          {windowSamples.map((sample, i) => (
            <text
              key={`c-${sample.cycle}-${i}`}
              x={labelW + i * cellW + cellW / 2}
              y={11}
              textAnchor="middle"
              fill={hoverIdx === i ? '#67e8f9' : '#64748b'}
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
              fontWeight={hoverIdx === i ? '700' : '400'}
            >
              {sample.cycle}
            </text>
          ))}

          {/* Hover highlight column */}
          {hoverIdx !== null && hoverIdx < windowSamples.length && (
            <rect
              x={labelW + hoverIdx * cellW}
              y={14}
              width={cellW}
              height={totalH - 18}
              fill="#22d3ee"
              opacity="0.09"
            />
          )}

          {/* CLK row */}
          <text x={8} y={clkY + 12} fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            CLK
          </text>
          <path d={clkPath} fill="none" stroke="#64748b" strokeWidth="1.4" />

          {/* Input channels */}
          {inputChannels.map((ch, idx) => {
            const yTop = firstBitY + idx * rowH;
            const vals = windowSamples.map((s) => s[ch.key]);
            return (
              <g key={ch.key}>
                <text
                  x={8}
                  y={yTop + 12}
                  fill={ch.color}
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {ch.label}
                </text>
                <path
                  d={buildSquarePath(vals, yTop + 2, 12)}
                  fill="none"
                  stroke={ch.color}
                  strokeWidth="1.7"
                />
              </g>
            );
          })}

          {/* 3-bit STATE Bus */}
          <text
            x={8}
            y={stateRowY + 15}
            fill="#e2e8f0"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
          >
            STATE[2:0]
          </text>
          {windowSamples.map((s, i) => {
            const x = labelW + i * cellW + 1;
            const w = cellW - 2;
            const meta = STATE_META[s.state];
            return (
              <g key={`st-${i}`}>
                <polygon
                  points={`${x},${stateRowY + 11} ${x + 4},${stateRowY + 2} ${x + w - 4},${stateRowY + 2} ${x + w},${stateRowY + 11} ${x + w - 4},${stateRowY + 20} ${x + 4},${stateRowY + 20}`}
                  fill={STATE_FILL[s.state] ?? '#1e293b'}
                  stroke={STATE_STROKE[s.state] ?? '#64748b'}
                  strokeWidth="1.2"
                />
                <text
                  x={labelW + i * cellW + cellW / 2}
                  y={stateRowY + 14}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {meta.bits}
                </text>
              </g>
            );
          })}

          {/* Output channels */}
          {outputChannels.map((ch, idx) => {
            const yTop = outStartY + idx * rowH;
            const vals = windowSamples.map((s) => s[ch.key]);
            return (
              <g key={ch.key}>
                <text
                  x={8}
                  y={yTop + 12}
                  fill={ch.color}
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {ch.label}
                </text>
                <path
                  d={buildSquarePath(vals, yTop + 2, 12)}
                  fill="none"
                  stroke={ch.color}
                  strokeWidth="1.8"
                />
              </g>
            );
          })}

          {/* Invisible interactive hover columns */}
          {windowSamples.map((_, i) => (
            <rect
              key={`hit-${i}`}
              x={labelW + i * cellW}
              y={0}
              width={cellW}
              height={totalH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
              className="cursor-crosshair"
            />
          ))}
        </svg>
      </div>
    </section>
  );
}
