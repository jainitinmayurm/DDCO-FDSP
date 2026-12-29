import { Cpu, Flame, Info, Volume2, VolumeX } from 'lucide-react';

export type ActiveTab = 'zone' | 'logic';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  muted: boolean;
  onToggleMute: () => void;
  onOpenAbout: () => void;
}

export function Header({
  activeTab,
  onTabChange,
  muted,
  onToggleMute,
  onOpenAbout,
}: HeaderProps) {
  return (
    <header className="border-b border-slate-800/90 bg-[#0c1322]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
        {/* Brand / Title */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/20 to-red-500/15 text-amber-400">
            <Flame className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
                Automatic Fire Detection &amp; Sprinkler Control
              </h1>
              <span className="hidden rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wide text-cyan-300 md:inline-block">
                25BCS303 • DDCO Mini Project
              </span>
            </div>
          </div>
        </div>

        {/* Center/Right Tab Switcher + Controls */}
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <nav
            aria-label="Simulator views"
            className="flex items-center rounded-lg border border-slate-800 bg-slate-950/70 p-0.5"
          >
            <button
              type="button"
              onClick={() => onTabChange('zone')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 ${
                activeTab === 'zone'
                  ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <span>Zone Simulator</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('logic')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 ${
                activeTab === 'logic'
                  ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="h-3.5 w-3.5 text-cyan-400" />
              <span>DDCO Logic &amp; Viva Lab</span>
            </button>
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Enable synthesized alarm & spray audio' : 'Mute audio'}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className={`flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-colors ${
                muted
                  ? 'border-slate-700/80 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span className="hidden lg:inline">{muted ? 'Muted' : 'Audio On'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAbout}
              title="Project Info & Safety Policies"
              className="flex h-7 items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900 px-2 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white"
            >
              <Info className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden md:inline">About</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
