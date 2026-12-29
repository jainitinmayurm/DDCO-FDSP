import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { VERILOG_FILES } from '../../data/verilogSources';

const CLI_COMMANDS = `cd verilog
iverilog -o tb fire_sensor_logic.v fire_controller.v tb_fire_controller.v && vvp tb
iverilog -o tw fire_sensor_logic.v fire_controller.v tb_wave.v && vvp tw
gtkwave fire.vcd`;

const VERILOG_KEYWORDS = new Set([
  'module',
  'endmodule',
  'input',
  'output',
  'wire',
  'reg',
  'parameter',
  'localparam',
  'assign',
  'always',
  'begin',
  'end',
  'case',
  'endcase',
  'default',
  'if',
  'else',
  'posedge',
  'negedge',
  'initial',
  'task',
  'endtask',
  'integer',
  'for',
]);

/** Lightweight safe JSX syntax highlighter for IEEE 1364-2005 Verilog. */
function highlightLine(line: string, lineIdx: number) {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens = codePart.split(/(\s+|"[^"]*"|`[a-zA-Z_]+|\$[a-zA-Z_]+|\b[a-zA-Z_][a-zA-Z0-9_]*\b|\b\d+'[bdh][0-9a-fA-F_]+\b)/g);

  return (
    <div key={lineIdx} className="table-row hover:bg-slate-800/40">
      <span className="table-cell select-none pr-3 text-right text-slate-600">
        {lineIdx + 1}
      </span>
      <span className="table-cell whitespace-pre">
        {tokens.map((tok, i) => {
          if (!tok) return null;
          if (VERILOG_KEYWORDS.has(tok)) {
            return (
              <span key={i} className="font-semibold text-cyan-300">
                {tok}
              </span>
            );
          }
          if (tok.startsWith('`') || tok.startsWith('$')) {
            return (
              <span key={i} className="text-amber-300">
                {tok}
              </span>
            );
          }
          if (tok.startsWith('"')) {
            return (
              <span key={i} className="text-emerald-300">
                {tok}
              </span>
            );
          }
          if (/^\d+'[bdh][0-9a-fA-F_]+$/.test(tok)) {
            return (
              <span key={i} className="text-purple-300">
                {tok}
              </span>
            );
          }
          return <span key={i}>{tok}</span>;
        })}
        {commentPart && <span className="italic text-slate-500">{commentPart}</span>}
      </span>
    </div>
  );
}

export function VerilogViewer() {
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  const file = VERILOG_FILES[activeFileIdx];

  const copyText = async (text: string, onDone: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      window.setTimeout(() => onDone(false), 1600);
    } catch {
      onDone(false);
    }
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-[#0f172a] p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
            Verilog HDL Source Viewer (IEEE 1364-2005)
          </h2>
          <p className="text-[10px] text-slate-500">
            Live-imported directly from <code className="font-mono">/verilog/*.v</code> • Read-only
          </p>
        </div>
        <button
          type="button"
          onClick={() => void copyText(file.source, setCopiedCode)}
          className="flex h-7 items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 text-[11px] font-medium text-slate-200 transition-colors hover:bg-slate-800"
        >
          {copiedCode ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-400" />
              <span>Copy {file.filename}</span>
            </>
          )}
        </button>
      </div>

      {/* File Tabs */}
      <div className="mb-2 flex flex-wrap gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-1">
        {VERILOG_FILES.map((f, idx) => (
          <button
            key={f.filename}
            type="button"
            onClick={() => {
              setActiveFileIdx(idx);
              setCopiedCode(false);
            }}
            className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] transition-colors ${
              idx === activeFileIdx
                ? 'bg-slate-800 font-semibold text-cyan-200 ring-1 ring-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title={f.role}
          >
            {f.filename}
          </button>
        ))}
      </div>

      {/* Syntax Highlighted Code Pane */}
      <div className="max-h-72 overflow-auto rounded-lg border border-slate-800 bg-[#05080f] p-3 font-mono text-[11px] leading-relaxed text-slate-200">
        <div className="table w-full">
          {file.source.replace(/\r\n/g, '\n').trimEnd().split('\n').map((line, i) => highlightLine(line, i))}
        </div>
      </div>

      {/* Icarus Verilog CLI Commands */}
      <div className="mt-2.5 rounded-lg border border-slate-800 bg-[#080d18] p-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <Terminal className="h-3.5 w-3.5 text-amber-400" />
            <span>Icarus Verilog Terminal Commands</span>
          </div>
          <button
            type="button"
            onClick={() => void copyText(CLI_COMMANDS, setCopiedCli)}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:bg-slate-800"
          >
            {copiedCli ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy CLI</span>
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto font-mono text-[10.5px] leading-relaxed text-emerald-300/90">
          {CLI_COMMANDS}
        </pre>
      </div>
    </section>
  );
}
