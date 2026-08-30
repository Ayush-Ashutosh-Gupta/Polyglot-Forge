import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { PresetGrid } from './components/PresetGrid';
import { ForgeWorkspace } from './components/ForgeWorkspace';
import { ResultsPanel } from './components/ResultsPanel';
import { HexViewer } from './components/HexViewer';
import { LiveTestLab } from './components/LiveTestLab';
import { TestSuiteModal } from './components/TestSuiteModal';
import { EduAccordion } from './components/EduAccordion';
import { POLYGLOT_PRESETS } from './engine/presets';
import { ForgedResult, PolyglotPreset, TestResultItem } from './types';
import { getSampleForType } from './engine/sampleGenerators';
import { executeForge } from './engine/strategies';

export default function App() {
  const [selectedPreset, setSelectedPreset] = useState<PolyglotPreset>(POLYGLOT_PRESETS[0]);
  const [forgedResult, setForgedResult] = useState<ForgedResult | null>(null);
  const [activeResultsTab, setActiveResultsTab] = useState<'test_lab' | 'hex_view'>('test_lab');

  // Test suite modal & cached results
  const [isTestSuiteOpen, setIsTestSuiteOpen] = useState<boolean>(false);
  const [testResults, setTestResults] = useState<TestResultItem[]>([]);

  // Ref for scrolling to results
  const resultsRef = useRef<HTMLDivElement>(null);
  const eduRef = useRef<HTMLDivElement>(null);

  // Auto-forge initial default sample on first mount so user sees live output immediately
  useEffect(() => {
    async function initForge() {
      try {
        const preset = POLYGLOT_PRESETS[0];
        const sampleA = await getSampleForType(
          preset.fileAConfig.sampleType,
          preset.fileAConfig.defaultSampleName
        );
        const sampleB = await getSampleForType(
          preset.fileBConfig.sampleType,
          preset.fileBConfig.defaultSampleName
        );
        const forged = await executeForge(preset, sampleA, sampleB);
        setForgedResult(forged);
      } catch (e) {
        console.error('Initial auto-forge error:', e);
      }
    }
    initForge();
  }, []);

  const handleSelectPreset = (preset: PolyglotPreset) => {
    setSelectedPreset(preset);
  };

  const handleForged = (result: ForgedResult) => {
    setForgedResult(result);
    // Smooth scroll down to results if on smaller screen
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleScrollToEdu = () => {
    eduRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const passedTestsCount = testResults.filter((r) => r.success).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Header */}
      <Header
        onOpenTestSuite={() => setIsTestSuiteOpen(true)}
        onOpenEduGuide={handleScrollToEdu}
        testSuitePassedCount={testResults.length > 0 ? passedTestsCount : undefined}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-8">
        {/* Step 1: Preset Grid & Selector */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                Select Polyglot Combination Category
              </h2>
              <p className="text-xs text-slate-400">
                Choose from {POLYGLOT_PRESETS.length} supported multi-format combinations across Images, Audio/Video, Documents, and Code scripts.
              </p>
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Active: <strong className="text-cyan-400">{selectedPreset.name}</strong>
            </div>
          </div>

          <PresetGrid
            selectedPreset={selectedPreset}
            onSelectPreset={handleSelectPreset}
          />
        </section>

        {/* Step 2: Forge Workspace (Inputs, Editor, and Synthesizer) */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-purple-400" />
            <h2 className="text-sm font-bold tracking-tight text-white">
              Binary Synthesis Workspace
            </h2>
          </div>

          <ForgeWorkspace
            preset={selectedPreset}
            onForged={handleForged}
          />
        </section>

        {/* Step 3: Results & In-Browser Testing Lab / Hex Viewer */}
        {forgedResult && (
          <section ref={resultsRef} className="space-y-4 pt-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <h2 className="text-sm font-bold tracking-tight text-white">
                Inspection &amp; Verification Lab
              </h2>
            </div>

            <ResultsPanel
              forged={forgedResult}
              activeTab={activeResultsTab}
              onTabChange={setActiveResultsTab}
            />

            {/* Dynamic View: Live Test Lab vs Hex Inspector */}
            {activeResultsTab === 'test_lab' ? (
              <LiveTestLab forged={forgedResult} />
            ) : (
              <HexViewer forged={forgedResult} />
            )}
          </section>
        )}

        {/* Educational / Forensic CS Deep Dive */}
        <section ref={eduRef} className="pt-4">
          <EduAccordion />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono">
            PolyglotForge Binary Lab &bull; 100% Client-Side Local Execution
          </p>
          <p className="text-slate-600">
            Powered by Browser ArrayBuffer, DataView, FileReader &amp; HTML5 Canvas APIs
          </p>
        </div>
      </footer>

      {/* Automated Test Suite Modal */}
      <TestSuiteModal
        isOpen={isTestSuiteOpen}
        onClose={() => setIsTestSuiteOpen(false)}
        testResults={testResults}
        onTestsCompleted={(results) => setTestResults(results)}
      />
    </div>
  );
}
