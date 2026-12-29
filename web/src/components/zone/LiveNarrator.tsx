import { ArrowRightCircle, HelpCircle, ShieldAlert } from 'lucide-react';

interface LiveNarratorProps {
  lastEventReason: string;
  outputsReason: string;
  nextHint: string;
}

export function LiveNarrator({ lastEventReason, outputsReason, nextHint }: LiveNarratorProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0f172a] p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          Live Narrator &amp; Safety Rule
        </h2>
        <span className="font-mono text-[10px] text-slate-500">Moore FSM Explainer</span>
      </div>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
        <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/5 p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
            <ArrowRightCircle className="h-3.5 w-3.5" />
            <span>Last Clock Edge</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-200">{lastEventReason}</p>
        </div>

        <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Why Outputs Hold</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-200">{outputsReason}</p>
        </div>

        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Next Transition</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-200">{nextHint}</p>
        </div>
      </div>
    </section>
  );
}
