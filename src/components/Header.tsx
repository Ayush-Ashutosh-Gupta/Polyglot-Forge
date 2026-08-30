import React from 'react';
import { Sparkles, ShieldCheck, Layers, BookOpen, Terminal, CheckCircle2 } from 'lucide-react';
import { POLYGLOT_PRESETS } from '../engine/presets';

interface HeaderProps {
  onOpenTestSuite: () => void;
  onOpenEduGuide: () => void;
  testSuitePassedCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenTestSuite,
  onOpenEduGuide,
  testSuitePassedCount,
}) => {
  const totalPresets = POLYGLOT_PRESETS.length;

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/30">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5 font-sans">
                Polyglot<span className="text-cyan-400">Forge</span>
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-950 text-cyan-300 border border-cyan-700/50 shadow-sm">
                <Sparkles className="h-3 w-3 text-cyan-400 animate-pulse" />
                {totalPresets} Multi-Format Pairs
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono hidden sm:block">
              100% Client-Side Binary Polyglot Synthesizer &amp; Parser Lab
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            onClick={onOpenTestSuite}
            id="btn-open-test-suite"
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-colors shadow-sm hover:border-cyan-500/40"
          >
            {testSuitePassedCount !== undefined && testSuitePassedCount > 0 ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <Terminal className="h-4 w-4 text-cyan-400" />
            )}
            <span>Automated Test Suite</span>
            {testSuitePassedCount !== undefined && (
              <span className="px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 text-[10px] font-mono border border-emerald-800">
                {testSuitePassedCount}/{totalPresets}
              </span>
            )}
          </button>

          <button
            onClick={onOpenEduGuide}
            id="btn-open-edu-guide"
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 transition-colors shadow-sm"
          >
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <span>CS Architecture Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
};
