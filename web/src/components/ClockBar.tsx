import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { CLEAR_N, STATE, STATE_META, VERIFY_N, type StateCode } from '../engine/fireController';

export type ClockSpeed = 0.5 | 1 | 2;

interface ClockBarProps {
  cycle: number;
  state: StateCode;
  count: number;
  autoRunning: boolean;
  speed: ClockSpeed;
  onStep: () => void;
  onToggleAuto: () => void;
  onSpeedChange: (speed: ClockSpeed) => void;
  onReset: () => void;
}

const ACCENT_STYLES = {
  emerald: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  amber: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  red: 'border-red-500/45 bg-red-500/15 text-red-300',
  cyan: 'border-cyan-500/45 bg-cyan-500/15 text-cyan-300',
  purple: 'border-purple-500/45 bg-purple-500/15 text-purple-300',
  slate: 'border-slate-600 bg-slate-800 text-slate-200',
} as const;

const DOT_STYLES = {
  emerald: 'bg-emerald-400',
  amber: 'bg-amber-400',
  red: 'bg-red-400 anim-strobe',
  cyan: 'bg-cyan-400',
  purple: 'bg-purple-400 anim-strobe',
  slate: 'bg-slate-400',
} as const;

export function ClockBar({
  cycle,
  state,
  count,
  autoRunning,
  speed,
  onStep,
  onToggleAuto,
  onSpeedChange,
  onReset,
}: ClockBarProps) {
  const meta = STATE_META[state];
  const isVerify = state === STATE.ALARM;
  const isCooldown = state === STATE.COOLDOWN;
  const timerMax = isVerify ? VERIFY_N : isCooldown ? CLEAR_N : 0;
  const timerPct = timerMax > 0 ? Math.min(100, (count / timerMax) * 100) : 0;
  const timerBits = count.toString(2).padStart(3, '0');

  return (
    <div className="border-b border-slate-800/80 bg-[#0b1220]/90">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-5">
        {/* Clock Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onStep}
            className="flex h-7 items-center gap-1.5 rounded-md border border-cyan-500/50 bg-cyan-500/20 px-2.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/30 active:translate-y-px"
          >
            <StepForward className="h-3.5 w-3.5" />
            <span>+1 Clock Edge</span>
          </button>

          <button
            type="button"
            onClick={onToggleAuto}
            className={`flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              autoRunning
                ? 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
            }`}
          >
            {autoRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{autoRunning ? 'Pause' : 'Auto-Clock'}</span>
          </button>

          <div
            className="flex items-center rounded-md border border-slate-800 bg-slate-950/70 p-0.5 font-mono text-[10px]"
            role="group"
            aria-label="Clock speed"
          >
            {([0.5, 1, 2] as ClockSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSpeedChange(spd)}
                className={`rounded px-1.5 py-0.5 transition-colors ${
                  speed === spd
                    ? 'bg-slate-700 font-semibold text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd}Hz
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="flex h-7 items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20"
            title="Synchronous active-high Master Reset"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Master Reset</span>
          </button>
        </div>

        {/* Live Telemetry */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-1.5 font-mono text-xs">
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Edge</span>
            <span className="rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.5 font-semibold text-slate-100">
              #{cycle}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${ACCENT_STYLES[meta.accent]}`}
          >
            <span className={`h-2 w-2 rounded-full ${DOT_STYLES[meta.accent]}`} />
            <span>{meta.name}</span>
            <span className="opacity-75">{meta.bits}</span>
          </div>

          {/* 3-bit Timer Counter Bar */}
          <div className="flex items-center gap-2">
            <div className="text-right font-mono text-[10px] leading-tight">
              <div className="uppercase tracking-wider text-slate-500">
                {isVerify ? 'Verify' : isCooldown ? 'Cooldown' : 'Timer'} ({timerBits})
              </div>
              <div className="font-semibold text-slate-200">
                {isVerify
                  ? `${count}/${VERIFY_N}`
                  : isCooldown
                    ? `${count}/${CLEAR_N}`
                    : `${count} (idle)`}
              </div>
            </div>
            <div className="h-2.5 w-20 overflow-hidden rounded-full border border-slate-700/80 bg-slate-950">
              <div
                className={`h-full transition-all duration-300 ${
                  isVerify
                    ? 'bg-gradient-to-r from-amber-500 to-red-500'
                    : isCooldown
                      ? 'bg-gradient-to-r from-cyan-500 to-sky-400'
                      : 'bg-slate-700'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
