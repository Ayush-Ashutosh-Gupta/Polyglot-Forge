import React, { useState } from 'react';
import { 
  Download, 
  Copy, 
  Check, 
  FileCheck2, 
  Hash, 
  Layers, 
  Sparkles,
  ExternalLink,
  Code,
  Eye,
  FileCode2
} from 'lucide-react';
import { ForgedResult } from '../types';
import { bytesToHex } from '../engine/magicBytes';

interface ResultsPanelProps {
  forged: ForgedResult;
  activeTab: 'test_lab' | 'hex_view';
  onTabChange: (tab: 'test_lab' | 'hex_view') => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  forged,
  activeTab,
  onTabChange,
}) => {
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  const copySha256 = () => {
    navigator.clipboard.writeText(forged.hashSha256);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const downloadFile = (filename: string, mime: string) => {
    const blob = new Blob([forged.buffer], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-6 shadow-xl backdrop-blur-sm">
      {/* Header with success badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Polyglot Binary Synthesized
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                INTACT
              </span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Total Size: <span className="text-cyan-300 font-bold">{forged.size.toLocaleString()} bytes</span> ({ (forged.size / 1024).toFixed(2) } KB)
            </p>
          </div>
        </div>

        {/* Dual Download Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => downloadFile(forged.filenameA, forged.mimeA)}
            id="btn-download-format-a"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-700/60 hover:bg-cyan-900/70 hover:border-cyan-500 transition-all shadow-sm cursor-pointer"
          >
            <Download className="h-4 w-4 text-cyan-400" />
            <span>Download as {forged.preset.extA}</span>
          </button>

          <button
            onClick={() => downloadFile(forged.filenameB, forged.mimeB)}
            id="btn-download-format-b"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-950 text-purple-300 border border-purple-700/60 hover:bg-purple-900/70 hover:border-purple-500 transition-all shadow-sm cursor-pointer"
          >
            <Download className="h-4 w-4 text-purple-400" />
            <span>Download as {forged.preset.extB}</span>
          </button>
        </div>
      </div>

      {/* Visual Byte Map Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            Memory Byte Allocation Map
          </span>
          <span className="font-mono text-slate-500 text-[11px]">
            Offset 0x000000 ➔ 0x{forged.size.toString(16).toUpperCase().padStart(6, '0')}
          </span>
        </div>

        {/* Proportional Segment Bar */}
        <div className="h-6 w-full rounded-lg bg-slate-950 p-1 flex gap-1 border border-slate-800 overflow-hidden">
          {forged.regions.map((region, idx) => {
            const widthPct = Math.max(
              2,
              ((region.end - region.start) / forged.size) * 100
            );
            return (
              <div
                key={idx}
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: region.color,
                }}
                className="h-full rounded relative group cursor-pointer transition-opacity hover:opacity-90"
                title={`${region.name}: ${region.start.toLocaleString()} - ${region.end.toLocaleString()} bytes (${(
                  region.end - region.start
                ).toLocaleString()} B)`}
              >
                <div className="absolute left-1 top-1/2 -translate-y-1/2 text-[9px] font-mono font-bold text-slate-950 truncate px-1 opacity-90 hidden sm:block">
                  {region.name}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-slate-400">
          {forged.regions.map((region, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: region.color }}
              />
              <span className="text-slate-300">{region.name}</span>
              <span className="text-slate-500">
                ({(region.end - region.start).toLocaleString()} B)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Cryptographic & Forensic Hashes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 text-xs font-mono">
        <div className="space-y-1">
          <div className="text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 text-slate-300">
              <Hash className="h-3.5 w-3.5 text-cyan-400" />
              SHA-256 Digest
            </span>
            <button
              onClick={copySha256}
              id="btn-copy-sha256"
              className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            >
              {copiedHash ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copiedHash ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="text-cyan-300 truncate text-[11px] select-all bg-slate-900 p-1.5 rounded border border-slate-800">
            {forged.hashSha256}
          </p>
        </div>

        <div className="space-y-1">
          <div className="text-slate-400">
            <span className="text-slate-300">Magic Bytes ({forged.preset.extA})</span>
          </div>
          <p className="text-purple-300 truncate text-[11px] select-all bg-slate-900 p-1.5 rounded border border-slate-800">
            {forged.magicBytesA}
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs: Test Lab vs Hex Viewer */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => onTabChange('test_lab')}
          id="tab-test-lab"
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'test_lab'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Eye className="h-4 w-4" />
          <span>In-Browser Live Verification Lab</span>
        </button>

        <button
          onClick={() => onTabChange('hex_view')}
          id="tab-hex-view"
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'hex_view'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <FileCode2 className="h-4 w-4" />
          <span>Interactive Hex &amp; Offset Inspector</span>
        </button>
      </div>
    </div>
  );
};
