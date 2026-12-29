import { ShieldCheck, Users, X } from 'lucide-react';
import { REPORT_META } from '../data/reportMeta';

interface AboutDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function AboutDrawer({ open, onClose }: AboutDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Project Information"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#0d1526] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
              {REPORT_META.courseCode} • {REPORT_META.academicYear}
            </p>
            <h2 className="text-sm font-semibold text-white">{REPORT_META.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project info"
            className="rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-400 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-xs text-slate-300">
          <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5">
            <h3 className="mb-1.5 font-semibold text-slate-100">{REPORT_META.institution}</h3>
            <p className="text-slate-400">{REPORT_META.affiliation}</p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-2.5 text-[11px]">
              <div>
                <span className="block text-slate-500">Course</span>
                <span className="font-mono text-slate-200">{REPORT_META.courseCode}</span>
              </div>
              <div>
                <span className="block text-slate-500">Academic Year</span>
                <span className="font-mono text-slate-200">{REPORT_META.academicYear}</span>
              </div>
              <div className="col-span-2">
                <span className="block text-slate-500">Program</span>
                <span className="text-slate-200">{REPORT_META.semester}</span>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <Users className="h-3.5 w-3.5 text-cyan-400" />
              <span>Team &amp; Faculty Guidance</span>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3.5">
              <p className="mb-2 text-[11px] uppercase tracking-wider text-slate-500">
                Project Team
              </p>
              <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {REPORT_META.team.map((member) => (
                  <li
                    key={member}
                    className="rounded border border-slate-800 bg-slate-950/60 px-2.5 py-1.5 font-medium text-slate-200"
                  >
                    {member}
                  </li>
                ))}
              </ul>
              <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-800/80 pt-3 text-[11px] sm:grid-cols-2">
                <div>
                  <span className="block text-slate-500">Project Guide</span>
                  <span className="font-medium text-amber-300">{REPORT_META.guide}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Head of Department</span>
                  <span className="text-slate-200">{REPORT_META.hod}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-slate-500">Principal</span>
                  <span className="text-slate-200">{REPORT_META.principal}</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Core Safety Policies</span>
            </div>
            <ul className="space-y-1.5">
              {REPORT_META.safetyPolicies.map((policy, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-900/40 px-3 py-2 text-[11px] leading-relaxed"
                >
                  <span className="mt-0.5 font-mono text-[10px] font-bold text-cyan-400">
                    S{idx + 1}
                  </span>
                  <span>{policy}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-200/90">
            <strong className="font-semibold text-amber-300">Note: </strong>
            {REPORT_META.disclaimer}
          </section>
        </div>
      </aside>
    </div>
  );
}
