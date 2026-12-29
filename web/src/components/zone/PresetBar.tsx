import { Pause, Play, Square } from 'lucide-react';
import { DEMO_PRESETS, type DemoPreset } from '../../data/presets';

interface PresetBarProps {
  activePreset: DemoPreset | null;
  presetIndex: number;
  presetPlaying: boolean;
  onStartPreset: (preset: DemoPreset) => void;
  onTogglePause: () => void;
  onStop: () => void;
}

export function PresetBar({
  activePreset,
  presetIndex,
  presetPlaying,
  onStartPreset,
  onTogglePause,
  onStop,
}: PresetBarProps) {
  const currentStep =
    activePreset && presetIndex > 0 ? activePreset.steps[presetIndex - 1] : null;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Guided Presets:
          </span>
          {DEMO_PRESETS.map((preset) => {
            const isSelected = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onStartPreset(preset)}
                title={preset.summary}
                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  isSelected
                    ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-slate-600 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="font-mono text-[9px] text-cyan-400">{preset.badge}</span>
                <span>{preset.shortTitle}</span>
              </button>
            );
          })}
        </div>

        {activePreset && (
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10px] text-slate-400">
              Step {presetIndex}/{activePreset.steps.length}
            </span>
            <button
              type="button"
              onClick={onTogglePause}
              className="flex h-6 items-center gap-1 rounded border border-amber-500/40 bg-amber-500/15 px-2 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              {presetPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{presetPlaying ? 'Pause' : 'Resume'}</span>
            </button>
            <button
              type="button"
              onClick={onStop}
              className="flex h-6 items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 text-[10px] font-semibold text-slate-300 hover:bg-slate-800"
            >
              <Square className="h-2.5 w-2.5" />
              <span>Stop</span>
            </button>
          </div>
        )}
      </div>

      {activePreset && (
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1.5 text-[11px] text-cyan-100">
          <span className="shrink-0 rounded bg-cyan-500/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
            {activePreset.title}
          </span>
          <span className="truncate">
            {currentStep ? currentStep.caption : activePreset.summary}
          </span>
        </div>
      )}
    </section>
  );
}
