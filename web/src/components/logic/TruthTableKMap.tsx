import { TABLE_7_1 } from '../../data/reportMeta';

interface TruthTableKMapProps {
  smoke: boolean;
  heat: boolean;
  flame: boolean;
  onSelectSensors: (s: boolean, h: boolean, f: boolean) => void;
}

const HF_COLS = [
  { h: 0, f: 0, label: '00' },
  { h: 0, f: 1, label: '01' },
  { h: 1, f: 1, label: '11' },
  { h: 1, f: 0, label: '10' },
];

export function TruthTableKMap({ smoke, heat, flame, onSelectSensors }: TruthTableKMapProps) {
  const sBit = smoke ? 1 : 0;
  const hBit = heat ? 1 : 0;
  const fBit = flame ? 1 : 0;

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
      {/* Table 7.1 */}
      <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-3 lg:col-span-6">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Table 7.1 — Sensor Logic Truth Table
            </h2>
            <p className="text-[10px] text-slate-500">Click any row to apply (S, H, F) directly</p>
          </div>
          <span className="font-mono text-[10px] text-cyan-300">
            Active: ({sBit}, {hBit}, {fBit})
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full border-collapse text-center font-mono text-[11px]">
            <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="border-b border-slate-800 px-2 py-1.5">m</th>
                <th className="border-b border-slate-800 px-2 py-1.5">S</th>
                <th className="border-b border-slate-800 px-2 py-1.5">H</th>
                <th className="border-b border-slate-800 px-2 py-1.5">F</th>
                <th className="border-b border-slate-800 px-2 py-1.5">ANY</th>
                <th className="border-b border-slate-800 px-2 py-1.5">CONFIRM</th>
                <th className="border-b border-slate-800 px-2 py-1.5 text-left">Next State (from 000)</th>
              </tr>
            </thead>
            <tbody>
              {TABLE_7_1.map((row, idx) => {
                const isActive = row.s === sBit && row.h === hBit && row.f === fBit;
                return (
                  <tr
                    key={idx}
                    onClick={() => onSelectSensors(Boolean(row.s), Boolean(row.h), Boolean(row.f))}
                    className={`cursor-pointer border-b border-slate-800/60 transition-colors last:border-b-0 ${
                      isActive
                        ? 'bg-cyan-500/20 text-white ring-1 ring-inset ring-cyan-400/60'
                        : 'bg-[#080d18] text-slate-300 hover:bg-slate-800/70'
                    }`}
                  >
                    <td className="px-2 py-1.5 text-slate-500">m{idx}</td>
                    <td className={`px-2 py-1.5 ${row.s ? 'font-bold text-slate-100' : 'text-slate-500'}`}>{row.s}</td>
                    <td className={`px-2 py-1.5 ${row.h ? 'font-bold text-amber-300' : 'text-slate-500'}`}>{row.h}</td>
                    <td className={`px-2 py-1.5 ${row.f ? 'font-bold text-red-300' : 'text-slate-500'}`}>{row.f}</td>
                    <td className={`px-2 py-1.5 ${row.any ? 'font-bold text-amber-300' : 'text-slate-600'}`}>{row.any}</td>
                    <td className={`px-2 py-1.5 ${row.confirm ? 'font-bold text-red-400' : 'text-slate-600'}`}>{row.confirm}</td>
                    <td className="px-2 py-1.5 text-left">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          row.state === 'ALARM'
                            ? 'bg-red-500/20 text-red-300'
                            : row.state === 'WARNING'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {row.state} ({row.bits})
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Fig. 7.1 — 3-Variable Karnaugh Map */}
      <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-3 lg:col-span-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              Fig. 7.1 — Karnaugh Map for CONFIRM
            </h2>
            <p className="text-[10px] text-slate-500">
              Three prime implicant pairs eliminate 1 variable each
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="flex items-center gap-1 text-rose-300">
              <span className="h-2 w-2 rounded-sm border border-rose-400 bg-rose-500/25" /> H·F
            </span>
            <span className="flex items-center gap-1 text-emerald-300">
              <span className="h-2 w-2 rounded-sm border border-emerald-400 bg-emerald-500/25" /> S·F
            </span>
            <span className="flex items-center gap-1 text-sky-300">
              <span className="h-2 w-2 rounded-sm border border-sky-400 bg-sky-500/25" /> S·H
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-[#080d18] p-2">
          <svg viewBox="0 0 380 176" className="mx-auto h-auto max-w-[380px] w-full select-none">
            {/* Axes Labels */}
            <text x="58" y="34" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              S \ HF
            </text>
            <line x1="20" y1="42" x2="92" y2="42" stroke="#334155" strokeWidth="1.2" />

            {/* Column headers (Gray code: 00, 01, 11, 10) */}
            {HF_COLS.map((c, idx) => (
              <text
                key={c.label}
                x={92 + idx * 66 + 33}
                y="34"
                textAnchor="middle"
                fill={hBit === c.h && fBit === c.f ? '#67e8f9' : '#cbd5e1'}
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {c.label}
              </text>
            ))}

            {/* Row headers */}
            {[0, 1].map((sVal) => (
              <text
                key={sVal}
                x="58"
                y={46 + sVal * 56 + 32}
                textAnchor="middle"
                fill={sBit === sVal ? '#67e8f9' : '#cbd5e1'}
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {sVal}
              </text>
            ))}

            {/* K-Map Grid Cells */}
            {[0, 1].map((sVal) =>
              HF_COLS.map((c, colIdx) => {
                const x = 92 + colIdx * 66;
                const y = 46 + sVal * 56;
                const val = sVal + c.h + c.f >= 2 ? 1 : 0;
                const minterm = (sVal << 2) | (c.h << 1) | c.f;
                const isActive = sBit === sVal && hBit === c.h && fBit === c.f;
                return (
                  <g
                    key={minterm}
                    onClick={() => onSelectSensors(Boolean(sVal), Boolean(c.h), Boolean(c.f))}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width="66"
                      height="56"
                      fill={isActive ? 'rgba(34,211,238,0.22)' : '#0f172a'}
                      stroke={isActive ? '#22d3ee' : '#334155'}
                      strokeWidth={isActive ? '2.4' : '1.2'}
                    />
                    <text
                      x={x + 8}
                      y={y + 14}
                      fill="#475569"
                      fontSize="8.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      m{minterm}
                    </text>
                    <text
                      x={x + 33}
                      y={y + 36}
                      textAnchor="middle"
                      fill={val ? '#f8fafc' : '#475569'}
                      fontSize="20"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                    >
                      {val}
                    </text>
                  </g>
                );
              })
            )}

            {/* Prime Implicant Loop 1: H·F (m3, m7 -> col 2, both rows) */}
            <rect
              x={92 + 2 * 66 + 9}
              y={51}
              width={48}
              height={102}
              rx="14"
              fill={heat && flame ? 'rgba(244,63,94,0.12)' : 'none'}
              stroke="#fb7185"
              strokeWidth={heat && flame ? '2.8' : '2'}
              pointerEvents="none"
            />

            {/* Prime Implicant Loop 2: S·F (m5, m7 -> row 1, cols 1 & 2) */}
            <rect
              x={92 + 1 * 66 + 7}
              y={109}
              width={118}
              height={42}
              rx="14"
              fill={smoke && flame ? 'rgba(16,185,129,0.12)' : 'none'}
              stroke="#34d399"
              strokeWidth={smoke && flame ? '2.8' : '2'}
              pointerEvents="none"
            />

            {/* Prime Implicant Loop 3: S·H (m6, m7 -> row 1, cols 2 & 3) */}
            <rect
              x={92 + 2 * 66 + 7}
              y={114}
              width={118}
              height={32}
              rx="12"
              fill={smoke && heat ? 'rgba(56,189,248,0.14)' : 'none'}
              stroke="#38bdf8"
              strokeWidth={smoke && heat ? '2.8' : '2'}
              pointerEvents="none"
            />
          </svg>
        </div>

        {/* Boolean Equations */}
        <div className="mt-2 space-y-1.5 font-mono text-[10.5px]">
          <div className="rounded border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-slate-300">
            <span className="text-slate-500">Canonical SoP: </span>
            CONFIRM = S&apos;HF + SH&apos;F + SHF&apos; + SHF{' '}
            <span className="text-slate-500">(Σm 3,5,6,7)</span>
          </div>
          <div className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-cyan-100">
            <span className="text-cyan-400">Simplified: </span>
            <strong>
              CONFIRM = <span className="text-sky-300">S·H</span> +{' '}
              <span className="text-emerald-300">S·F</span> +{' '}
              <span className="text-rose-300">H·F</span>
            </strong>
            <span className="mx-2 text-slate-600">|</span>
            <strong>ANY = S + H + F</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
