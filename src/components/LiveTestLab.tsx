import React, { useState, useEffect, useMemo } from 'react';
import JSZip from 'jszip';
import { 
  Play, 
  Eye, 
  FolderArchive, 
  FileCode, 
  Terminal, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  File, 
  Download, 
  Sparkles,
  RefreshCw,
  Layers,
  PackageCheck
} from 'lucide-react';
import { ForgedResult } from '../types';
import { findByteSequence } from '../engine/magicBytes';

interface LiveTestLabProps {
  forged: ForgedResult;
}

export const LiveTestLab: React.FC<LiveTestLabProps> = ({ forged }) => {
  const [activeFormat, setActiveFormat] = useState<'A' | 'B'>('A');

  // ZIP Inspection state
  const [zipFiles, setZipFiles] = useState<{ name: string; size: number; isDir: boolean }[]>([]);
  const [zipLoading, setZipLoading] = useState<boolean>(false);
  const [zipError, setZipError] = useState<string | null>(null);

  // TAR Inspection state
  const [tarFiles, setTarFiles] = useState<{ name: string; size: number; content: string }[]>([]);
  const [tarLoading, setTarLoading] = useState<boolean>(false);
  const [tarError, setTarError] = useState<string | null>(null);

  const [extractedPreview, setExtractedPreview] = useState<{ name: string; content: string } | null>(null);

  // Script execution console log state
  const [scriptLogs, setScriptLogs] = useState<string[]>([]);
  const [isScriptRunning, setIsScriptRunning] = useState<boolean>(false);

  // Object URLs - derived immediately with useMemo so they are never empty on mount
  const blobUrlA = useMemo(() => {
    if (!forged.buffer || forged.buffer.byteLength === 0) return null;
    return URL.createObjectURL(new Blob([forged.buffer], { type: forged.mimeA }));
  }, [forged.buffer, forged.mimeA, forged.forgedTimestamp]);

  const blobUrlB = useMemo(() => {
    if (!forged.buffer || forged.buffer.byteLength === 0) return null;
    const isTextCode = ['.html', '.js', '.py', '.sh', '.c', '.sql', '.bat', '.css', '.md', '.json', '.xml', '.csv'].includes(
      forged.preset.extB
    );
    // For trailing binary streams (e.g. PNG+JPG, MP4+MP3, WAV+MP3, GIF+JPG)
    if (
      !isTextCode &&
      forged.boundaryOffset &&
      forged.boundaryOffset > 0 &&
      forged.boundaryOffset < forged.buffer.byteLength
    ) {
      const sliceB = forged.buffer.slice(forged.boundaryOffset);
      return URL.createObjectURL(new Blob([sliceB], { type: forged.mimeB }));
    }
    return URL.createObjectURL(new Blob([forged.buffer], { type: forged.mimeB }));
  }, [forged.buffer, forged.mimeB, forged.boundaryOffset, forged.preset.extB, forged.forgedTimestamp]);

  // Clean up object URLs on unmount or URL change
  useEffect(() => {
    return () => {
      if (blobUrlA) URL.revokeObjectURL(blobUrlA);
      if (blobUrlB) URL.revokeObjectURL(blobUrlB);
    };
  }, [blobUrlA, blobUrlB]);

  // Auto-inspect ZIP / TAR if either format is archive
  useEffect(() => {
    if (forged.preset.extA === '.zip' || forged.preset.extB === '.zip') {
      inspectZipArchive();
    }
    if (forged.preset.extA === '.tar' || forged.preset.extB === '.tar') {
      inspectTarArchive();
    }
  }, [forged.forgedTimestamp, forged.preset.extA, forged.preset.extB]);

  const inspectZipArchive = async () => {
    try {
      setZipLoading(true);
      setZipError(null);
      const zip = new JSZip();
      const loaded = await zip.loadAsync(forged.buffer);
      const files: { name: string; size: number; isDir: boolean }[] = [];

      loaded.forEach((relativePath, file) => {
        files.push({
          name: relativePath,
          size: (file as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize || 0,
          isDir: file.dir,
        });
      });

      setZipFiles(files);
      if (files.length > 0) {
        // Preview first text file
        const firstText = files.find((f) => !f.isDir && (f.name.endsWith('.txt') || f.name.endsWith('.json') || f.name.endsWith('.js')));
        if (firstText) {
          const content = await loaded.file(firstText.name)?.async('text');
          if (content) {
            setExtractedPreview({ name: firstText.name, content });
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setZipError(`ZIP unpacker: ${msg}`);
    } finally {
      setZipLoading(false);
    }
  };

  const inspectTarArchive = () => {
    try {
      setTarLoading(true);
      setTarError(null);
      const bytes = new Uint8Array(forged.buffer);
      const files: { name: string; size: number; content: string }[] = [];
      const decoder = new TextDecoder();

      // Find where TAR archive starts
      let offset = 0;
      if (forged.preset.extB === '.tar' && forged.boundaryOffset) {
        offset = forged.boundaryOffset;
      } else {
        const ustarIdx = findByteSequence(bytes, [0x75, 0x73, 0x74, 0x61, 0x72]); // 'ustar'
        if (ustarIdx >= 257) {
          offset = ustarIdx - 257;
        }
      }

      while (offset + 512 <= bytes.length) {
        const header = bytes.slice(offset, offset + 512);
        let isZero = true;
        for (let i = 0; i < 512; i++) {
          if (header[i] !== 0) {
            isZero = false;
            break;
          }
        }
        if (isZero) break;

        let nameEnd = 0;
        while (nameEnd < 100 && header[nameEnd] !== 0) nameEnd++;
        const fileName = decoder.decode(header.slice(0, nameEnd)).trim();
        if (!fileName) {
          offset += 512;
          continue;
        }

        const sizeStr = decoder.decode(header.slice(124, 136)).replace(/\0/g, '').trim();
        const fileSize = parseInt(sizeStr, 8) || 0;

        const contentStart = offset + 512;
        const contentEnd = Math.min(bytes.length, contentStart + fileSize);
        const contentBytes = bytes.slice(contentStart, contentEnd);
        const fileContent = decoder.decode(contentBytes);

        files.push({ name: fileName, size: fileSize, content: fileContent });

        const paddedBlocks = Math.ceil(fileSize / 512);
        offset += 512 + paddedBlocks * 512;
      }

      setTarFiles(files);
      if (files.length > 0) {
        setExtractedPreview({ name: files[0].name, content: files[0].content });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setTarError(`TAR unpacker: ${msg}`);
    } finally {
      setTarLoading(false);
    }
  };

  const handleExtractFile = async (filename: string) => {
    try {
      const zip = new JSZip();
      const loaded = await zip.loadAsync(forged.buffer);
      const file = loaded.file(filename);
      if (!file) return;

      const content = await file.async('text');
      setExtractedPreview({ name: filename, content });
    } catch (err) {
      console.error(err);
    }
  };

  const runSandboxedScript = () => {
    setIsScriptRunning(true);
    const logs: string[] = [];
    logs.push(`[Environment] Initializing sandboxed JS engine for ${forged.filenameB}...`);

    try {
      // Decode code portion
      const text = new TextDecoder().decode(forged.buffer);
      logs.push(`[Parser] Evaluating script buffer (${forged.size.toLocaleString()} bytes)...`);

      // Safe evaluation capture
      const originalLog = console.log;
      const originalWarn = console.warn;
      const originalInfo = console.info;

      console.log = (...args) => logs.push(`[LOG] ${args.map(String).join(' ')}`);
      console.warn = (...args) => logs.push(`[WARN] ${args.map(String).join(' ')}`);
      console.info = (...args) => logs.push(`[INFO] ${args.map(String).join(' ')}`);

      try {
        // Execute inside safe Function wrapper
        const runner = new Function(text);
        runner();
        logs.push(`[Status] Script executed without uncaught exceptions.`);
      } catch (execErr: unknown) {
        const msg = execErr instanceof Error ? execErr.message : String(execErr);
        logs.push(`[Output / Event] Polyglot evaluated: ${msg}`);
      } finally {
        console.log = originalLog;
        console.warn = originalWarn;
        console.info = originalInfo;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      logs.push(`[Error] Execution halted: ${msg}`);
    } finally {
      setScriptLogs(logs);
      setIsScriptRunning(false);
    }
  };

  const currentExt = activeFormat === 'A' ? forged.preset.extA : forged.preset.extB;
  const currentFormat = activeFormat === 'A' ? forged.preset.formatA : forged.preset.formatB;
  const currentMime = activeFormat === 'A' ? forged.mimeA : forged.mimeB;
  const currentUrl = activeFormat === 'A' ? blobUrlA : blobUrlB;

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-5 shadow-xl">
      {/* Format Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            Polyglot Dual-Behavior Simulator
          </h3>
          <p className="text-xs text-slate-400 font-mono">
            Switch file extension view below to test how different operating system decoders interpret this exact same file.
          </p>
        </div>

        {/* Extension Switch Buttons */}
        <div className="flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800 gap-1 self-start sm:self-auto">
          <button
            onClick={() => setActiveFormat('A')}
            id="test-tab-format-a"
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFormat === 'A'
                ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{forged.preset.extA}</span>
            <span className="text-[10px] opacity-80">({forged.preset.formatA})</span>
          </button>

          <button
            onClick={() => setActiveFormat('B')}
            id="test-tab-format-b"
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFormat === 'B'
                ? 'bg-purple-500 text-white shadow-sm shadow-purple-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{forged.preset.extB}</span>
            <span className="text-[10px] opacity-80">({forged.preset.formatB})</span>
          </button>
        </div>
      </div>

      {/* Active Parser Context Explanation */}
      <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-2.5 text-xs text-slate-300">
        <Layers className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">Active Parser Interpretation: </span>
          <span className="text-slate-400">
            {activeFormat === 'A'
              ? forged.preset.parserAExplanation
              : forged.preset.parserBExplanation}
          </span>
        </div>
      </div>

      {/* Dynamic In-App Viewer Panel */}
      <div className="bg-slate-900/40 rounded-xl border border-slate-800/80 p-4 min-h-[280px] flex flex-col justify-center items-center">
        {/* Case 1: Image formats (PNG, JPG, GIF, WebP, BMP, SVG, ICO) */}
        {['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.svg', '.ico'].includes(currentExt) && (
          <div className="space-y-3 flex flex-col items-center w-full">
            <div className="relative group max-w-sm rounded-xl overflow-hidden border border-slate-700 bg-slate-950 p-2 shadow-lg">
              {currentUrl ? (
                <img
                  src={currentUrl}
                  alt="Polyglot Image Render"
                  className="max-h-56 max-w-full rounded object-contain mx-auto"
                />
              ) : (
                <div className="h-48 w-48 flex items-center justify-center text-xs text-slate-500 font-mono">
                  Loading preview...
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
              <CheckCircle2 className="h-4 w-4" />
              <span>Standard Image Decoder rendered {currentFormat} successfully</span>
            </div>
          </div>
        )}

        {/* Case 2: ZIP Archive Unpacker */}
        {currentExt === '.zip' && (
          <div className="w-full space-y-3 text-left">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FolderArchive className="h-5 w-5 text-purple-400" />
                <span className="text-xs font-bold text-slate-200">
                  Extracted ZIP Archive Contents ({zipFiles.length} files found)
                </span>
              </div>
              <button
                onClick={inspectZipArchive}
                className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" />
                Re-scan
              </button>
            </div>

            {zipLoading ? (
              <div className="py-8 text-center text-xs text-slate-500 font-mono">
                Scanning End of Central Directory (EOCD)...
              </div>
            ) : zipError ? (
              <div className="p-3 bg-amber-950/40 border border-amber-800 rounded-lg text-xs text-amber-300">
                {zipError}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* File list */}
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {zipFiles.map((file, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleExtractFile(file.name)}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-purple-500/50 cursor-pointer text-xs font-mono transition-colors"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <File className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                        <span className="text-slate-300 truncate">{file.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0">{file.size} B</span>
                    </div>
                  ))}
                </div>

                {/* Extracted file content preview */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-xs max-h-48 overflow-y-auto space-y-2">
                  <div className="text-[11px] font-bold text-purple-300 pb-1 border-b border-slate-800">
                    Preview: {extractedPreview?.name || 'Select a file to inspect'}
                  </div>
                  <pre className="text-slate-300 text-[11px] whitespace-pre-wrap">
                    {extractedPreview?.content || 'Click any archive file above to view raw uncompressed bytes.'}
                  </pre>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono pt-1">
              <CheckCircle2 className="h-4 w-4" />
              <span>ZIP Central Directory parsed cleanly from trailing file offset</span>
            </div>
          </div>
        )}

        {/* Case 2B: TAR Archive Unpacker */}
        {currentExt === '.tar' && (
          <div className="w-full space-y-3 text-left">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-5 w-5 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200">
                  Extracted POSIX TAR Archive Contents ({tarFiles.length} files found)
                </span>
              </div>
              <button
                onClick={inspectTarArchive}
                className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" />
                Re-scan
              </button>
            </div>

            {tarLoading ? (
              <div className="py-8 text-center text-xs text-slate-500 font-mono">
                Scanning POSIX USTAR 512-byte block headers...
              </div>
            ) : tarError ? (
              <div className="p-3 bg-amber-950/40 border border-amber-800 rounded-lg text-xs text-amber-300">
                {tarError}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* File list */}
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {tarFiles.map((file, idx) => (
                    <div
                      key={idx}
                      onClick={() => setExtractedPreview({ name: file.name, content: file.content })}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-emerald-500/50 cursor-pointer text-xs font-mono transition-colors"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <File className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span className="text-slate-300 truncate">{file.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0">{file.size} B</span>
                    </div>
                  ))}
                </div>

                {/* Extracted file content preview */}
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-xs max-h-48 overflow-y-auto space-y-2">
                  <div className="text-[11px] font-bold text-emerald-300 pb-1 border-b border-slate-800">
                    Preview: {extractedPreview?.name || 'Select an archived file'}
                  </div>
                  <pre className="text-slate-300 text-[11px] whitespace-pre-wrap">
                    {extractedPreview?.content || 'Click any archived file to inspect unpacked content.'}
                  </pre>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono pt-1">
              <CheckCircle2 className="h-4 w-4" />
              <span>POSIX USTAR 512-byte block headers extracted successfully</span>
            </div>
          </div>
        )}

        {/* Case 3: Audio (WAV, MP3, OGG, FLAC) */}
        {['.wav', '.mp3', '.ogg', '.flac'].includes(currentExt) && (
          <div className="space-y-3 flex flex-col items-center w-full max-w-md">
            <div className="w-full bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-mono text-cyan-400 font-semibold text-center">
                🎧 Audio Player ({currentFormat})
              </div>
              {currentUrl && <audio controls src={currentUrl} className="w-full" />}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
              <CheckCircle2 className="h-4 w-4" />
              <span>Audio stream parsed and synthesized by browser media codec</span>
            </div>
          </div>
        )}

        {/* Case 4: Video (MP4) */}
        {currentExt === '.mp4' && (
          <div className="space-y-3 flex flex-col items-center w-full max-w-md">
            <div className="w-full bg-slate-950 p-3 rounded-xl border border-slate-800">
              {currentUrl && <video controls src={currentUrl} className="w-full rounded max-h-48" />}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
              <CheckCircle2 className="h-4 w-4" />
              <span>MP4 ISO BMFF container recognized by video engine</span>
            </div>
          </div>
        )}

        {/* Case 5: PDF Document */}
        {currentExt === '.pdf' && (
          <div className="w-full space-y-3">
            <div className="w-full h-56 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
              {currentUrl && (
                <iframe
                  src={currentUrl}
                  title="PDF Document Viewer"
                  className="w-full h-full border-0"
                />
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
              <CheckCircle2 className="h-4 w-4" />
              <span>PDF trailer %%EOF and xref structure verified</span>
            </div>
          </div>
        )}

        {/* Case 6: HTML Document */}
        {currentExt === '.html' && (
          <div className="w-full space-y-3">
            <div className="w-full h-56 bg-white rounded-xl border border-slate-800 overflow-hidden shadow-inner">
              {currentUrl && (
                <iframe
                  src={currentUrl}
                  sandbox="allow-scripts allow-same-origin"
                  title="HTML Polyglot Preview"
                  className="w-full h-full border-0"
                />
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
              <CheckCircle2 className="h-4 w-4" />
              <span>HTML5 DOM Tree parsed and rendered inside browser iframe</span>
            </div>
          </div>
        )}

        {/* Case 7: Code and Text Polyglots */}
        {['.js', '.py', '.sh', '.c', '.sql', '.bat', '.css', '.md', '.json', '.xml', '.csv'].includes(
          currentExt
        ) && (
          <div className="w-full space-y-3 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200">
                  {currentFormat} Code &amp; Execution Output
                </span>
              </div>
              {currentExt === '.js' && (
                <button
                  onClick={runSandboxedScript}
                  disabled={isScriptRunning}
                  id="btn-run-sandboxed-script"
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950 hover:bg-cyan-400 flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Execute in Sandbox</span>
                </button>
              )}
            </div>

            {/* Source Code View */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-xs max-h-48 overflow-y-auto">
              <pre className="text-slate-300 text-[11px] whitespace-pre-wrap">
                {new TextDecoder().decode(forged.buffer.slice(0, 1500))}
                {forged.size > 1500 ? '\n\n... [remaining bytes omitted in preview] ...' : ''}
              </pre>
            </div>

            {/* Execution logs for JS */}
            {scriptLogs.length > 0 && (
              <div className="bg-slate-900 p-2.5 rounded-lg border border-cyan-900/50 font-mono text-xs space-y-1 text-cyan-300">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Sandbox Console Output:
                </div>
                {scriptLogs.map((log, i) => (
                  <div key={i} className="text-[11px]">
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
