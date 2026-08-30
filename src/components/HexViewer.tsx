import React, { useState, useMemo } from 'react';
import { Search, FastForward, Rewind, ChevronLeft, ChevronRight, Binary, Info } from 'lucide-react';
import { ForgedResult } from '../types';

interface HexViewerProps {
  forged: ForgedResult;
}

const BYTES_PER_ROW = 16;
const ROWS_PER_PAGE = 32; // 512 bytes per page

export const HexViewer: React.FC<HexViewerProps> = ({ forged }) => {
  const [offset, setOffset] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hoveredByteIndex, setHoveredByteIndex] = useState<number | null>(null);

  const bytes = useMemo(() => new Uint8Array(forged.buffer), [forged.buffer]);
  const totalBytes = bytes.length;
  const maxOffset = Math.max(0, totalBytes - BYTES_PER_ROW * ROWS_PER_PAGE);

  // Jump helpers
  const jumpToStart = () => setOffset(0);
  const jumpToBoundary = () => {
    const target = Math.max(0, forged.boundaryOffset - (BYTES_PER_ROW * 4));
    setOffset(Math.min(maxOffset, target - (target % BYTES_PER_ROW)));
  };
  const jumpToEnd = () => {
    setOffset(maxOffset - (maxOffset % BYTES_PER_ROW));
  };

  const nextPage = () => {
    setOffset((prev) => Math.min(maxOffset, prev + BYTES_PER_ROW * ROWS_PER_PAGE));
  };

  const prevPage = () => {
    setOffset((prev) => Math.max(0, prev - BYTES_PER_ROW * ROWS_PER_PAGE));
  };

  // Slice visible rows
  const visibleBytesCount = Math.min(BYTES_PER_ROW * ROWS_PER_PAGE, totalBytes - offset);
  const visibleBytes = useMemo(() => {
    return bytes.slice(offset, offset + visibleBytesCount);
  }, [bytes, offset, visibleBytesCount]);

  // Group into rows
  const rows = useMemo(() => {
    const rowList: { rowOffset: number; rowBytes: number[]; ascii: string }[] = [];
    for (let r = 0; r < visibleBytes.length; r += BYTES_PER_ROW) {
      const slice: number[] = Array.from(visibleBytes.slice(r, r + BYTES_PER_ROW));
      const rowOffset = offset + r;
      const ascii = slice
        .map((b: number) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
        .join('');
      rowList.push({ rowOffset, rowBytes: slice, ascii });
    }
    return rowList;
  }, [visibleBytes, offset]);

  // Get active region for an offset
  const getRegionForOffset = (byteOffset: number) => {
    return forged.regions.find((r) => byteOffset >= r.start && byteOffset < r.end);
  };

  const hoveredRegion = hoveredByteIndex !== null ? getRegionForOffset(hoveredByteIndex) : null;

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
      {/* Hex Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Binary className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-bold text-slate-200">Binary Offset Navigator</span>
          <span className="text-[11px] font-mono text-slate-500">
            Viewing 0x{offset.toString(16).toUpperCase().padStart(6, '0')} - 0x
            {Math.min(totalBytes, offset + visibleBytesCount)
              .toString(16)
              .toUpperCase()
              .padStart(6, '0')}{' '}
            of {totalBytes.toLocaleString()} bytes
          </span>
        </div>

        {/* Jump shortcuts */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={jumpToStart}
            id="btn-jump-start"
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[11px] font-mono text-cyan-400 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            Start (0x00)
          </button>

          <button
            onClick={jumpToBoundary}
            id="btn-jump-boundary"
            className="px-2.5 py-1 rounded bg-purple-950 hover:bg-purple-900/80 text-[11px] font-mono text-purple-300 border border-purple-800/60 transition-colors"
          >
            Boundary (0x{forged.boundaryOffset.toString(16).toUpperCase()})
          </button>

          <button
            onClick={jumpToEnd}
            id="btn-jump-end"
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[11px] font-mono text-cyan-400 border border-slate-800 hover:border-slate-700 transition-colors"
          >
            Tail (EOF)
          </button>

          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            <button
              onClick={prevPage}
              disabled={offset === 0}
              id="btn-prev-page"
              className="p-1 rounded bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextPage}
              disabled={offset >= maxOffset}
              id="btn-next-page"
              className="p-1 rounded bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hex Stream Display */}
      <div className="font-mono text-xs overflow-x-auto bg-slate-900/90 p-3 rounded-xl border border-slate-800/80 scrollbar-thin max-h-[380px] select-text">
        {/* Column Headers */}
        <div className="flex gap-4 text-slate-500 pb-2 border-b border-slate-800 text-[11px]">
          <div className="w-20 text-slate-600">OFFSET</div>
          <div className="flex gap-2">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className={`w-5 text-center ${i === 8 ? 'ml-2' : ''}`}>
                {i.toString(16).toUpperCase().padStart(2, '0')}
              </div>
            ))}
          </div>
          <div className="w-40 text-slate-600 pl-2 border-l border-slate-800">ASCII DECODE</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-slate-800/30 pt-1">
          {rows.map((row) => (
            <div key={row.rowOffset} className="flex gap-4 py-0.5 hover:bg-slate-800/40 rounded transition-colors">
              {/* Offset col */}
              <div className="w-20 text-slate-500 font-medium">
                0x{row.rowOffset.toString(16).toUpperCase().padStart(6, '0')}
              </div>

              {/* Hex bytes col */}
              <div className="flex gap-2">
                {row.rowBytes.map((byte, i) => {
                  const absoluteOffset = row.rowOffset + i;
                  const region = getRegionForOffset(absoluteOffset);
                  const isHovered = hoveredByteIndex === absoluteOffset;
                  const isBoundary = absoluteOffset === forged.boundaryOffset;

                  return (
                    <div
                      key={i}
                      onMouseEnter={() => setHoveredByteIndex(absoluteOffset)}
                      onMouseLeave={() => setHoveredByteIndex(null)}
                      style={{
                        color: isBoundary ? '#f43f5e' : region ? region.color : '#e2e8f0',
                      }}
                      className={`w-5 text-center cursor-pointer transition-all ${
                        i === 8 ? 'ml-2' : ''
                      } ${
                        isHovered
                          ? 'bg-white text-slate-950 font-bold rounded scale-110'
                          : isBoundary
                          ? 'bg-rose-950 font-bold border border-rose-500 rounded'
                          : ''
                      }`}
                    >
                      {byte.toString(16).toUpperCase().padStart(2, '0')}
                    </div>
                  );
                })}
              </div>

              {/* ASCII text col */}
              <div className="w-40 text-slate-400 pl-2 border-l border-slate-800 tracking-wider">
                {row.ascii}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hover Inspector Tooltip Bar */}
      <div className="h-8 bg-slate-900 px-3 rounded-lg border border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
        {hoveredByteIndex !== null && hoveredRegion ? (
          <div className="flex items-center gap-3">
            <span className="text-cyan-300 font-bold">
              Offset: 0x{hoveredByteIndex.toString(16).toUpperCase().padStart(6, '0')} ({hoveredByteIndex} d)
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-300">
              Byte: 0x{bytes[hoveredByteIndex].toString(16).toUpperCase()} ({bytes[hoveredByteIndex]}) &apos;
              {bytes[hoveredByteIndex] >= 32 && bytes[hoveredByteIndex] <= 126
                ? String.fromCharCode(bytes[hoveredByteIndex])
                : '.'}
              &apos;
            </span>
            <span className="text-slate-500">|</span>
            <span style={{ color: hoveredRegion.color }} className="font-semibold">
              Region: {hoveredRegion.name}
            </span>
          </div>
        ) : (
          <span className="text-slate-500 flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5" />
            Hover over any hex byte above to inspect offset, character representation, and memory region boundary.
          </span>
        )}
      </div>
    </div>
  );
};
