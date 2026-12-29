import { BellRing, CheckCircle2, Flame, Thermometer, Wind } from 'lucide-react';
import type { SensorSignals } from '../../engine/fireController';

interface InputControlsProps {
  smoke: boolean;
  heat: boolean;
  flame: boolean;
  manualCall: boolean;
  ack: boolean;
  sensors: SensorSignals;
  onToggleSmoke: () => void;
  onToggleHeat: () => void;
  onToggleFlame: () => void;
  onToggleManualCall: () => void;
  onToggleAck: () => void;
  onClearAll: () => void;
}

interface SwitchItemProps {
  label: string;
  code: string;
  active: boolean;
  activeClass: string;
  icon: React.ReactNode;
  note: string;
  onClick: () => void;
}

function ToggleButton({ label, code, active, activeClass, icon, note, onClick }: SwitchItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-all ${
        active
          ? activeClass
          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="shrink-0">{icon}</span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <span>{label}</span>
            <span className="font-mono text-[10px] opacity-75">({code})</span>
          </div>
          <div className="truncate text-[10px] opacity-75">{note}</div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="font-mono text-[11px] font-bold">{active ? '1' : '0'}</span>
        <span
          className={`flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
            active ? 'justify-end bg-white/30' : 'justify-start bg-slate-700'
          }`}
        >
          <span className={`h-3 w-3 rounded-full ${active ? 'bg-white' : 'bg-slate-400'}`} />
        </span>
      </div>
    </button>
  );
}

export function InputControls({
  smoke,
  heat,
  flame,
  manualCall,
  ack,
  sensors,
  onToggleSmoke,
  onToggleHeat,
  onToggleFlame,
  onToggleManualCall,
  onToggleAck,
  onClearAll,
}: InputControlsProps) {
  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-800 bg-[#0f172a] p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          Input Control Panel
        </h2>
        <button
          type="button"
          onClick={onClearAll}
          className="rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-1.5">
        <ToggleButton
          label="Smoke"
          code="S"
          active={smoke}
          activeClass="border-slate-400/60 bg-slate-700/50 text-white shadow-inner"
          icon={<Wind className={`h-4 w-4 ${smoke ? 'text-slate-100' : 'text-slate-500'}`} />}
          note="Airborne particles"
          onClick={onToggleSmoke}
        />
        <ToggleButton
          label="Heat"
          code="H"
          active={heat}
          activeClass="border-amber-500/60 bg-amber-500/20 text-amber-100"
          icon={<Thermometer className={`h-4 w-4 ${heat ? 'text-amber-300' : 'text-slate-500'}`} />}
          note="Over temperature limit"
          onClick={onToggleHeat}
        />
        <ToggleButton
          label="Flame"
          code="F"
          active={flame}
          activeClass="border-red-500/60 bg-red-500/20 text-red-100"
          icon={<Flame className={`h-4 w-4 ${flame ? 'text-red-400' : 'text-slate-500'}`} />}
          note="UV / IR flame radiation"
          onClick={onToggleFlame}
        />
        <div className="my-1 border-t border-slate-800/80" />
        <ToggleButton
          label="Manual Call"
          code="M"
          active={manualCall}
          activeClass="border-rose-500/70 bg-rose-500/25 text-rose-100"
          icon={<BellRing className={`h-4 w-4 ${manualCall ? 'text-rose-300' : 'text-slate-500'}`} />}
          note="Latching alarm (no water)"
          onClick={onToggleManualCall}
        />
        <ToggleButton
          label="All-Clear"
          code="ACK"
          active={ack}
          activeClass="border-emerald-500/60 bg-emerald-500/20 text-emerald-100"
          icon={<CheckCircle2 className={`h-4 w-4 ${ack ? 'text-emerald-300' : 'text-slate-500'}`} />}
          note="Human reset from HOLD"
          onClick={onToggleAck}
        />
      </div>

      {/* Live Combinational Logic Badges */}
      <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-slate-800 pt-2.5">
        <div
          className={`rounded-lg border px-2 py-1.5 font-mono text-center transition-colors ${
            sensors.anyDet
              ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
              : 'border-slate-800 bg-slate-950/60 text-slate-500'
          }`}
        >
          <div className="text-[9px] uppercase tracking-wider opacity-80">ANY = S+H+F</div>
          <div className="text-sm font-bold">{sensors.anyDet ? '1' : '0'}</div>
        </div>
        <div
          className={`rounded-lg border px-2 py-1.5 font-mono text-center transition-colors ${
            sensors.confirm
              ? 'border-red-500/55 bg-red-500/20 text-red-200'
              : 'border-slate-800 bg-slate-950/60 text-slate-500'
          }`}
        >
          <div className="text-[9px] uppercase tracking-wider opacity-80">CONFIRM (≥2)</div>
          <div className="text-sm font-bold">{sensors.confirm ? '1' : '0'}</div>
        </div>
      </div>
    </section>
  );
}
