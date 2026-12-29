import { useState } from 'react';
import { CheckCircle2, Play, ShieldCheck, Terminal } from 'lucide-react';
import { runVerificationSuite, type VerificationSuiteReport } from '../../engine/verificationSuite';

export function VerificationPanel() {
  const [report, setReport] = useState<VerificationSuiteReport | null>(null);

  const handleRun = () => {
    const res = runVerificationSuite(5000, 250303);
    setReport(res);
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-[#0f172a] p-3">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
            In-Browser Verification Suite (Listings 10.1 &amp; 10.2)
          </h2>
          <p className="text-[10px] text-slate-500">
            Executes 8 combinations, T01–T17 directed tests, and 5,000 random safety cycles on fireController.ts
          </p>
        </div>

        <button
          type="button"
          onClick={handleRun}
          className="flex h-8 items-center gap-1.5 rounded-md border border-emerald-500/50 bg-emerald-500/20 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/30 active:translate-y-px"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Run Full Verification Suite</span>
        </button>
      </div>

      {report ? (
        <div className="space-y-2.5">
          {/* Summary Pills */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <div className="font-mono text-xs">
                <div className="text-[10px] text-emerald-300/80">Directed Tests</div>
                <div className="font-bold text-emerald-200">
                  {report.directedPassed}/{report.directedTotal} PASS
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" />
              <div className="font-mono text-xs">
                <div className="text-[10px] text-cyan-300/80">5,000 Random Cycles</div>
                <div className="font-bold text-cyan-200">
                  {report.randomResult.violations} safety violations
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2">
              <Terminal className="h-4 w-4 shrink-0 text-slate-400" />
              <div className="font-mono text-xs">
                <div className="text-[10px] text-slate-500">Sprinkler Activations</div>
                <div className="font-bold text-slate-200">
                  {report.randomResult.sprinklerActivations} verified starts
                </div>
              </div>
            </div>
          </div>

          {/* Console-style Output matching Listings 10.1 & 10.2 */}
          <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-[10.5px] leading-relaxed text-slate-300">
            <div className="mb-1 text-[10px] font-semibold text-cyan-400">
              // Listing 10.1 — All 8 sensor combinations (one edge after reset)
            </div>
            {report.combResults.map((c) => (
              <div key={c.bits} className="whitespace-pre text-slate-300">
                {c.line}
              </div>
            ))}
            <div className="mb-1 mt-2.5 text-[10px] font-semibold text-cyan-400">
              // Listing 10.2 — Directed tests (T01–T17) &amp; 5,000-cycle random safety check
            </div>
            {report.directedResults.map((t) => (
              <div
                key={t.id}
                className={`whitespace-pre ${t.passed ? 'text-emerald-300' : 'text-red-400'}`}
              >
                {t.line}
              </div>
            ))}
            <div className="mt-2 border-t border-slate-800 pt-1.5 font-bold text-emerald-300">
              {report.summaryLine}
            </div>
            <div className="font-bold text-cyan-300">{report.randomResult.line}</div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-[#080d18] py-8 text-center">
          <Terminal className="mb-2 h-6 w-6 text-slate-500" />
          <p className="text-xs text-slate-400">
            Click <strong className="text-emerald-300">Run Full Verification Suite</strong> to execute all checks live in your browser.
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-500">
            Expected: 8 COMB rows • 17/17 directed tests passed • 0 safety violations over 5,000 cycles
          </p>
        </div>
      )}
    </section>
  );
}
