import React, { useState } from 'react';
import { 
  Terminal, 
  Play, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  X, 
  ShieldCheck, 
  Timer,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TestResultItem } from '../types';
import { POLYGLOT_PRESETS } from '../engine/presets';
import { runAutomatedTests } from '../engine/testSuite';

interface TestSuiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  testResults: TestResultItem[];
  onTestsCompleted: (results: TestResultItem[]) => void;
}

export const TestSuiteModal: React.FC<TestSuiteModalProps> = ({
  isOpen,
  onClose,
  testResults,
  onTestsCompleted,
}) => {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ completed: number; total: number } | null>(null);
  const [liveResults, setLiveResults] = useState<TestResultItem[]>(testResults);

  if (!isOpen) return null;

  const totalPresets = POLYGLOT_PRESETS.length;
  const passedCount = liveResults.filter((r) => r.success).length;
  const failedCount = liveResults.filter((r) => !r.success).length;
  const totalDuration = liveResults.reduce((acc, curr) => acc + curr.durationMs, 0);

  const startTests = async () => {
    setIsRunning(true);
    setLiveResults([]);
    setProgress({ completed: 0, total: totalPresets });

    const currentList: TestResultItem[] = [];
    const results = await runAutomatedTests((completed, total, item) => {
      currentList.push(item);
      setLiveResults([...currentList]);
      setProgress({ completed, total });
    });

    setIsRunning(false);
    onTestsCompleted(results);

    // If 100% passed, trigger celebratory confetti
    if (results.length > 0 && results.every((r) => r.success)) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Automated Verification Test Suite
                <span className="text-xs font-mono font-normal text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                  {totalPresets} Test Cases
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Executes binary synthesis, magic byte checksum validation, and bidirectional parsing tests in-browser.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stats & Progress Bar */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/30 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Passed: {passedCount}</span>
              </div>
              <div className="flex items-center gap-1.5 text-rose-400">
                <XCircle className="h-4 w-4" />
                <span>Failed: {failedCount}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <Timer className="h-4 w-4 text-slate-500" />
                <span>Total Time: {totalDuration}ms</span>
              </div>
            </div>

            <button
              onClick={startTests}
              disabled={isRunning}
              id="btn-run-all-tests"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center gap-1.5 shadow-md shadow-cyan-500/20 disabled:opacity-50 cursor-pointer self-start sm:self-auto"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Running Tests ({progress?.completed}/{progress?.total})...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{liveResults.length > 0 ? 'Re-run All Tests' : 'Start Verification Suite'}</span>
                </>
              )}
            </button>
          </div>

          {/* Progress bar */}
          {isRunning && progress && (
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-cyan-400 h-full transition-all duration-150"
                style={{ width: `${(progress.completed / progress.total) * 100}%` }}
              />
            </div>
          )}
        </div>

        {/* Test Result List */}
        <div className="p-6 overflow-y-auto space-y-2 flex-1 scrollbar-thin">
          {liveResults.length === 0 && !isRunning && (
            <div className="py-12 text-center text-slate-500 space-y-3">
              <ShieldCheck className="h-10 w-10 mx-auto text-slate-600" />
              <p className="text-sm">Click &quot;Start Verification Suite&quot; to test all {totalPresets} polyglot binary synthesis strategies.</p>
            </div>
          )}

          {liveResults.map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-xl border flex items-start justify-between gap-3 text-xs font-mono transition-all ${
                item.success
                  ? 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  : 'bg-rose-950/30 border-rose-800/60'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {item.success ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold text-slate-200">{item.name}</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">{item.message}</div>
                  {item.details && (
                    <div className="text-slate-500 text-[10px] mt-0.5">{item.details}</div>
                  )}
                </div>
              </div>

              <div className="text-[10px] text-slate-500 shrink-0 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                {item.durationMs}ms
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
