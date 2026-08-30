import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  FileCheck, 
  Wand2, 
  AlertCircle, 
  CheckCircle, 
  Code2, 
  RefreshCw, 
  Layers, 
  ArrowRight,
  Info,
  Sliders
} from 'lucide-react';
import { ForgedResult, PolyglotPreset } from '../types';
import { getSampleForType } from '../engine/sampleGenerators';
import { executeForge } from '../engine/strategies';

interface ForgeWorkspaceProps {
  preset: PolyglotPreset;
  onForged: (result: ForgedResult) => void;
}

export const ForgeWorkspace: React.FC<ForgeWorkspaceProps> = ({
  preset,
  onForged,
}) => {
  const [fileABytes, setFileABytes] = useState<Uint8Array | null>(null);
  const [fileAName, setFileAName] = useState<string>('');
  const [fileBBytes, setFileBBytes] = useState<Uint8Array | null>(null);
  const [fileBName, setFileBName] = useState<string>('');
  const [customText, setCustomText] = useState<string>(preset.defaultPayloadText || '');
  const [useCustomText, setUseCustomText] = useState<boolean>(
    Boolean(preset.defaultPayloadText || preset.category === 'code_script' || preset.category === 'deep_chunks')
  );

  const [isForging, setIsForging] = useState<boolean>(false);
  const [progressStage, setProgressStage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRefA = useRef<HTMLInputElement>(null);
  const fileInputRefB = useRef<HTMLInputElement>(null);

  // When preset changes, reset or generate samples
  useEffect(() => {
    setCustomText(preset.defaultPayloadText || '');
    setUseCustomText(
      Boolean(preset.defaultPayloadText || preset.category === 'code_script' || preset.category === 'deep_chunks')
    );
    loadDefaultSamples();
    setErrorMessage(null);
  }, [preset.id]);

  const loadDefaultSamples = async () => {
    try {
      setErrorMessage(null);
      const sampleA = await getSampleForType(
        preset.fileAConfig.sampleType,
        preset.fileAConfig.defaultSampleName
      );
      setFileABytes(sampleA);
      setFileAName(preset.fileAConfig.defaultSampleName);

      if (!useCustomText) {
        const sampleB = await getSampleForType(
          preset.fileBConfig.sampleType,
          preset.fileBConfig.defaultSampleName
        );
        setFileBBytes(sampleB);
        setFileBName(preset.fileBConfig.defaultSampleName);
      }
    } catch (err) {
      console.error('Failed to load default samples:', err);
    }
  };

  const handleFileUploadA = async (file: File) => {
    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage('File exceeds 25MB safety limit for browser memory.');
      return;
    }
    const buffer = await file.arrayBuffer();
    setFileABytes(new Uint8Array(buffer));
    setFileAName(file.name);
    setErrorMessage(null);
  };

  const handleFileUploadB = async (file: File) => {
    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage('File exceeds 25MB safety limit for browser memory.');
      return;
    }
    const buffer = await file.arrayBuffer();
    setFileBBytes(new Uint8Array(buffer));
    setFileBName(file.name);
    setErrorMessage(null);
  };

  const handleForge = async () => {
    if (!fileABytes) {
      setErrorMessage(`Please upload or generate ${preset.fileAConfig.label}`);
      return;
    }

    if (!useCustomText && !fileBBytes) {
      setErrorMessage(`Please upload or generate ${preset.fileBConfig.label}`);
      return;
    }

    try {
      setIsForging(true);
      setErrorMessage(null);

      // Simulation of binary pipeline steps for visual feedback
      setProgressStage('Validating headers & magic byte signatures...');
      await new Promise((r) => setTimeout(r, 120));

      setProgressStage(`Applying ${preset.forgeMethod} algorithm...`);
      await new Promise((r) => setTimeout(r, 150));

      const payloadBytes = useCustomText
        ? new TextEncoder().encode(customText)
        : fileBBytes!;

      const result = await executeForge(
        preset,
        fileABytes,
        payloadBytes,
        useCustomText ? customText : undefined,
        fileAName.replace(/\.[^/.]+$/, ''),
        fileBName.replace(/\.[^/.]+$/, '')
      );

      setProgressStage('Calculating SHA-256 integrity hashes & layout offsets...');
      await new Promise((r) => setTimeout(r, 100));

      onForged(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(`Forge operation failed: ${msg}`);
    } finally {
      setIsForging(false);
      setProgressStage('');
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-6 shadow-xl backdrop-blur-sm">
      {/* Selected Preset Details Banner */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-900/40 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-300 font-bold border border-cyan-800/60">
              {preset.extA}
            </span>
            <span className="text-slate-500 font-bold">+</span>
            <span className="font-mono text-xs px-2.5 py-1 rounded bg-purple-950 text-purple-300 font-bold border border-purple-800/60">
              {preset.extB}
            </span>
            <h3 className="text-base font-bold text-white ml-1">{preset.name}</h3>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Strategy:</span>
            <span className="font-mono text-cyan-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {preset.strategy}
            </span>
          </div>
        </div>

        {/* Mechanism & Dual-Parser Logic */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-800/60">
          <div className="space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
            <div className="font-semibold text-cyan-400 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              How {preset.formatA} Parsers Read This
            </div>
            <p className="text-slate-300 leading-relaxed">{preset.parserAExplanation}</p>
          </div>

          <div className="space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
            <div className="font-semibold text-purple-400 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
              How {preset.formatB} Parsers Read This
            </div>
            <p className="text-slate-300 leading-relaxed">{preset.parserBExplanation}</p>
          </div>
        </div>

        {/* Technical mechanism note */}
        <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-cyan-950/20 p-2 rounded border border-cyan-900/30">
          <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-200">Under the Hood:</strong> {preset.technicalMechanism}
          </span>
        </div>
      </div>

      {/* Inputs Configuration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Slot A: Base Carrier */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              {preset.fileAConfig.label}
            </label>
            <button
              onClick={loadDefaultSamples}
              id="btn-reload-sample-a"
              className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              Reset Sample
            </button>
          </div>

          {/* Dropzone A */}
          <div
            onClick={() => fileInputRefA.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.[0]) {
                handleFileUploadA(e.dataTransfer.files[0]);
              }
            }}
            id="dropzone-file-a"
            className="border-2 border-dashed border-slate-700 hover:border-cyan-500/70 bg-slate-950/60 rounded-xl p-4 text-center cursor-pointer transition-all hover:bg-slate-900/60 flex flex-col items-center justify-center min-h-[120px] group"
          >
            <input
              type="file"
              ref={fileInputRefA}
              accept={preset.fileAConfig.accept}
              onChange={(e) => {
                if (e.target.files?.[0]) handleFileUploadA(e.target.files[0]);
              }}
              className="hidden"
            />
            {fileABytes ? (
              <div className="flex flex-col items-center gap-1.5 text-cyan-400">
                <FileCheck className="h-6 w-6 text-cyan-400" />
                <span className="text-xs font-mono font-medium text-slate-200">
                  {fileAName || preset.fileAConfig.defaultSampleName}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {(fileABytes.length / 1024).toFixed(2)} KB loaded
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-400 group-hover:text-slate-300">
                <Upload className="h-6 w-6 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                <span className="text-xs font-medium">Click or Drag &amp; Drop {preset.extA}</span>
                <span className="text-[10px] text-slate-500">{preset.fileAConfig.description}</span>
              </div>
            )}
          </div>
        </div>

        {/* Slot B: Payload File or Code Editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-purple-400" />
              {preset.fileBConfig.label}
            </label>

            {/* Switch between file upload and direct text/code payload */}
            <button
              onClick={() => setUseCustomText(!useCustomText)}
              id="btn-toggle-payload-mode"
              className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
            >
              <Code2 className="h-3 w-3" />
              {useCustomText ? 'Switch to File Upload' : 'Edit Script / Text'}
            </button>
          </div>

          {useCustomText ? (
            <div className="space-y-1">
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                id="textarea-custom-payload"
                placeholder="Enter custom payload string or executable code..."
                rows={4}
                className="w-full bg-slate-950/80 border border-purple-900/60 rounded-xl p-3 font-mono text-xs text-purple-200 placeholder:text-slate-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 resize-none"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>Direct text / script payload</span>
                <span>{new TextEncoder().encode(customText).length} bytes</span>
              </div>
            </div>
          ) : (
            /* Dropzone B */
            <div
              onClick={() => fileInputRefB.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) {
                  handleFileUploadB(e.dataTransfer.files[0]);
                }
              }}
              id="dropzone-file-b"
              className="border-2 border-dashed border-slate-700 hover:border-purple-500/70 bg-slate-950/60 rounded-xl p-4 text-center cursor-pointer transition-all hover:bg-slate-900/60 flex flex-col items-center justify-center min-h-[120px] group"
            >
              <input
                type="file"
                ref={fileInputRefB}
                accept={preset.fileBConfig.accept}
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileUploadB(e.target.files[0]);
                }}
                className="hidden"
              />
              {fileBBytes ? (
                <div className="flex flex-col items-center gap-1.5 text-purple-400">
                  <FileCheck className="h-6 w-6 text-purple-400" />
                  <span className="text-xs font-mono font-medium text-slate-200">
                    {fileBName || preset.fileBConfig.defaultSampleName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {(fileBBytes.length / 1024).toFixed(2)} KB loaded
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1 text-slate-400 group-hover:text-slate-300">
                  <Upload className="h-6 w-6 text-slate-500 group-hover:text-purple-400 transition-colors" />
                  <span className="text-xs font-medium">Click or Drag &amp; Drop {preset.extB}</span>
                  <span className="text-[10px] text-slate-500">{preset.fileBConfig.description}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Error notification */}
      {errorMessage && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-950/50 border border-rose-800 text-rose-300 text-xs">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Action Panel */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-800">
        <div className="text-xs text-slate-400">
          Ready to synthesize <strong className="text-slate-200">{preset.extA} + {preset.extB}</strong> polyglot.
        </div>

        <button
          onClick={handleForge}
          disabled={isForging || !fileABytes}
          id="btn-forge-polyglot"
          className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isForging ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin text-slate-950" />
              <span>{progressStage || 'Forging Polyglot...'}</span>
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4 text-slate-950" />
              <span>Forge Polyglot File</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
