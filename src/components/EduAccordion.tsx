import React, { useState } from 'react';
import { 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Binary, 
  ShieldAlert, 
  Cpu, 
  HelpCircle,
  FileSearch,
  Sparkles
} from 'lucide-react';
import { KNOWN_SIGNATURES } from '../engine/magicBytes';

export const EduAccordion: React.FC = () => {
  const [openSection, setOpenSection] = useState<string | null>('magic_bytes');

  const toggleSection = (id: string) => {
    setOpenSection(openSection === id ? null : id);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl backdrop-blur-sm">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
        <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">
            Computer Science &amp; Binary Forensics Guide
          </h3>
          <p className="text-xs text-slate-400">
            Principles of magic bytes, offset-based indexing, parser asymmetry, and polyglot architecture.
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        {/* Section 1: Magic Bytes Cheat Sheet */}
        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60">
          <button
            onClick={() => toggleSection('magic_bytes')}
            id="accordion-magic-bytes"
            className="w-full px-4 py-3 text-left font-semibold text-xs text-slate-200 hover:text-cyan-300 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Binary className="h-4 w-4 text-cyan-400" />
              <span>1. Magic Bytes &amp; File Signatures Table</span>
            </div>
            {openSection === 'magic_bytes' ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {openSection === 'magic_bytes' && (
            <div className="p-4 border-t border-slate-800 space-y-3 text-xs text-slate-300">
              <p className="leading-relaxed">
                Operating systems and file analyzers identify format types by inspecting the &ldquo;magic bytes&rdquo; (fixed byte sequences at predefined offsets) rather than trusting user-controlled file extensions.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-[11px] border border-slate-800 rounded-lg overflow-hidden">
                  <thead className="bg-slate-900 text-slate-400">
                    <tr>
                      <th className="p-2 border-b border-slate-800">Format</th>
                      <th className="p-2 border-b border-slate-800">Ext</th>
                      <th className="p-2 border-b border-slate-800">Magic Bytes (Hex)</th>
                      <th className="p-2 border-b border-slate-800">Parsing Behavior</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {Object.values(KNOWN_SIGNATURES).map((sig, i) => (
                      <tr key={i} className="hover:bg-slate-900/40">
                        <td className="p-2 font-sans font-medium text-slate-200">{sig.name}</td>
                        <td className="p-2 text-cyan-400 font-bold">{sig.extension}</td>
                        <td className="p-2 text-purple-300">
                          {sig.bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ')}
                        </td>
                        <td className="p-2 font-sans text-slate-400 text-[10px]">{sig.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Parser Asymmetry */}
        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60">
          <button
            onClick={() => toggleSection('parser_asymmetry')}
            id="accordion-parser-asymmetry"
            className="w-full px-4 py-3 text-left font-semibold text-xs text-slate-200 hover:text-cyan-300 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-purple-400" />
              <span>2. Top-Down vs. Bottom-Up Parser Architecture</span>
            </div>
            {openSection === 'parser_asymmetry' ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {openSection === 'parser_asymmetry' && (
            <div className="p-4 border-t border-slate-800 space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                Polyglots thrive because distinct file format specifications adopt completely opposite strategies to read and terminate data:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="font-bold text-cyan-400 font-mono">1. Top-Down Parsers</div>
                  <div className="text-[11px] text-slate-400 font-mono">PNG, BMP, WAV, MP4</div>
                  <p className="text-[11px] text-slate-300 pt-1">
                    Start at offset 0, read chunks sequentially, and terminate immediately when reaching declared chunk limits or explicit terminator markers (such as PNG <code className="text-cyan-300">IEND</code> or JPEG <code className="text-cyan-300">EOI</code>).
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="font-bold text-purple-400 font-mono">2. Bottom-Up Parsers</div>
                  <div className="text-[11px] text-purple-400 font-mono">ZIP, RAR, 7Z, ISO</div>
                  <p className="text-[11px] text-slate-300 pt-1">
                    Seek straight to the tail of the file to discover the <code className="text-purple-300">End of Central Directory (EOCD)</code> structure, completely ignoring any preceding image or binary content.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="font-bold text-emerald-400 font-mono">3. Tolerant Grammars</div>
                  <div className="text-[11px] text-emerald-400 font-mono">HTML, JS, Python, CSS</div>
                  <p className="text-[11px] text-slate-300 pt-1">
                    Lexers that support comments allow encapsulating binary noise or alien syntax within comment wrappers (e.g. <code className="text-emerald-300">&lt;!-- ... --&gt;</code>, <code className="text-emerald-300">/* ... */</code>, <code className="text-emerald-300">&quot;&quot;&quot;</code>).
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Security & Defensive Analysis */}
        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60">
          <button
            onClick={() => toggleSection('security_defense')}
            id="accordion-security-defense"
            className="w-full px-4 py-3 text-left font-semibold text-xs text-slate-200 hover:text-cyan-300 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-400" />
              <span>3. Security Implications &amp; Defensive CDR Sanitization</span>
            </div>
            {openSection === 'security_defense' ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {openSection === 'security_defense' && (
            <div className="p-4 border-t border-slate-800 space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="space-y-2">
                <div className="font-semibold text-slate-200">How Attackers &amp; Researchers Use Polyglots:</div>
                <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                  <li><strong>WAF &amp; Upload Bypass:</strong> Uploading an avatar that passes PNG image validation on the server, but executes as a script or unpacks as a ZIP archive downstream.</li>
                  <li><strong>MIME-Sniffing Exploits:</strong> Forcing browsers with lenient MIME sniffers to interpret images as executable scripts.</li>
                  <li><strong>PoC||GTFO Preservation:</strong> Embedding electronic magazines, source codes, and audio tracks into a single universal PDF file.</li>
                </ul>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="font-semibold text-emerald-400">Defensive Mitigations (Content Disarm &amp; Reconstruction):</div>
                <p className="text-slate-400">
                  Modern security pipelines neutralize polyglots via <strong>Image Re-encoding</strong> (decoding pixels and re-encoding into a brand new canvas, discarding all trailing bytes and non-essential chunks) and <strong>File Slack Entropy Scanning</strong> (detecting high-entropy archive headers following image EOF markers).
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Section 4: Dual Image & Dual Media Polyglots */}
        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60">
          <button
            onClick={() => toggleSection('dual_media')}
            id="accordion-dual-media"
            className="w-full px-4 py-3 text-left font-semibold text-xs text-slate-200 hover:text-cyan-300 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span>4. Dual-Image (PNG+JPG) &amp; Dual-Media (MP4+MP3) Deep Dive</span>
            </div>
            {openSection === 'dual_media' ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {openSection === 'dual_media' && (
            <div className="p-4 border-t border-slate-800 space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="space-y-2">
                <div className="font-semibold text-cyan-400">Why PNG + JPG and MP4 + MP3 Polyglots Work:</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5">
                    <div className="font-bold text-sky-400 font-mono">PNG + JPG (Dual Image)</div>
                    <p className="text-[11px] text-slate-300">
                      PNG parsers inspect the 8-byte magic header <code className="text-sky-300">\x89PNG\r\n\x1a\n</code> and process chunks sequentially until encountering the terminal <code className="text-sky-300">IEND</code> chunk (<code className="text-sky-300">49 45 4E 44 AE 42 60 82</code>). Any trailing bytes after <code className="text-sky-300">IEND</code> are ignored by the PNG specification.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      When opened by JPEG decoders, forensic carvers (such as <em>Binwalk</em>, <em>Foremost</em>, <em>Scalpel</em>), or loaded via boundary offsets, the parser finds the <code className="text-amber-300">\xFF\xD8</code> marker and decodes the secondary JPEG photograph.
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5">
                    <div className="font-bold text-purple-400 font-mono">MP4 + MP3 (Dual Media)</div>
                    <p className="text-[11px] text-slate-300">
                      MP4 is an ISO Base Media container comprised of rigid box chunks (<code className="text-purple-300">ftyp</code>, <code className="text-purple-300">moov</code>, <code className="text-purple-300">mdat</code>) with explicit 32-bit size fields. Video demuxers only read within the bounds of those declared boxes.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      MP3 audio engines and streaming decoders seek directly for MPEG audio frame synchronization headers (<code className="text-emerald-300">0xFF 0xFB</code> / <code className="text-emerald-300">0xFF 0xFA</code>) to start streaming audio playback, ignoring the enclosing or preceding MP4 box headers.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
