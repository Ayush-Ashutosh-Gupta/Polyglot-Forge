import { ByteRegion, ForgedResult, PolyglotPreset } from '../types';
import { crc32 } from './crc32';
import { bytesToHex, computeSha256, findByteSequence, findLastByteSequence, simpleFastHash } from './magicBytes';

/** Helper to concatenate two or more Uint8Arrays */
export function concatByteArrays(arrays: Uint8Array[]): Uint8Array {
  const totalLength = arrays.reduce((acc, curr) => acc + curr.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }
  return result;
}

/** Strategy A: Trailing-Data Concatenation */
export async function forgeTrailingConcat(
  preset: PolyglotPreset,
  baseBytes: Uint8Array,
  payloadBytes: Uint8Array,
  filenameBase = 'forged_base',
  filenamePayload = 'forged_payload'
): Promise<ForgedResult> {
  const mergedBytes = concatByteArrays([baseBytes, payloadBytes]);
  const buffer = mergedBytes.buffer;
  const hashSha256 = await computeSha256(buffer);
  const hashMd5 = simpleFastHash(mergedBytes);

  const regions: ByteRegion[] = [
    {
      name: `${preset.formatA} Host Header & Body`,
      start: 0,
      end: baseBytes.length,
      color: '#38bdf8', // sky
      description: `Primary ${preset.formatA} data stream (${baseBytes.length.toLocaleString()} bytes). Parsers terminate at EOF marker.`,
    },
    {
      name: `${preset.formatB} Appended Payload`,
      start: baseBytes.length,
      end: mergedBytes.length,
      color: '#a855f7', // purple
      description: `Hidden ${preset.formatB} stream (${payloadBytes.length.toLocaleString()} bytes). Parsers read from boundary offset or scan backwards from end.`,
    },
  ];

  // Specific format checks
  const magicA = bytesToHex(mergedBytes.slice(0, Math.min(8, mergedBytes.length)));
  const magicB = bytesToHex(
    mergedBytes.slice(baseBytes.length, Math.min(baseBytes.length + 8, mergedBytes.length))
  );

  return {
    preset,
    buffer,
    blob: new Blob([buffer]),
    size: mergedBytes.length,
    filenameA: `${filenameBase}${preset.extA}`,
    filenameB: `${filenamePayload}${preset.extB}`,
    mimeA: preset.fileAConfig.mimeType,
    mimeB: preset.fileBConfig.mimeType,
    hashSha256,
    hashMd5,
    magicBytesA: magicA,
    magicBytesB: magicB,
    regions,
    boundaryOffset: baseBytes.length,
    forgedTimestamp: Date.now(),
  };
}

/** Strategy B: GIF89a + JavaScript Polyglot */
export async function forgeGifJs(
  preset: PolyglotPreset,
  _baseBytes: Uint8Array,
  payloadCode: string | Uint8Array,
  filenameBase = 'polyglot_graphic',
  filenamePayload = 'polyglot_script'
): Promise<ForgedResult> {
  const scriptText =
    typeof payloadCode === 'string'
      ? payloadCode
      : new TextDecoder().decode(payloadCode);

  // GIF89a width set to 0x2F2A ('/*')
  // Header: 'GIF89a' (6 bytes), Width = 0x2F 0x2A (/*), Height = 0x01 0x00 (1)
  // GCT Flag: 0x80 (1 color entry), Background: 0x00, Aspect: 0x00
  // Color table: 0x00, 0x00, 0x00, 0xFF, 0xFF, 0xFF
  // Image Descriptor: 0x2C, 0,0, 0,0, 0x2F, 0x2A, 0x01, 0x00, 0x00
  // LZW Min Code Size: 0x02, Image data: 0x02, 0x4C, 0x01, 0x00
  // Comment Extension: 0x21, 0xFE, (length), ... '*/ = 1;' ..., 0x00
  // Trailer: 0x3B (';')

  const encoder = new TextEncoder();
  const scriptBytes = encoder.encode(
    `\n/* Polyglot JS Payload */\n${scriptText}\n;/* End Payload */`
  );

  const gifHeader = new Uint8Array([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61, // 'GIF89a'
    0x2f, 0x2a,                         // Width: 0x2A2F = 10799 px ('/*')
    0x01, 0x00,                         // Height: 1 px
    0x80, 0x00, 0x00,                   // GCT flag, 2 colors
    0x00, 0x00, 0x00,                   // Color 0: Black
    0x00, 0xd2, 0xff,                   // Color 1: Cyan
    0x2c, 0x00, 0x00, 0x00, 0x00,       // Image Descriptor
    0x2f, 0x2a, 0x01, 0x00, 0x00,       // 0x2a2f x 1 px
    0x02, 0x02, 0x44, 0x01, 0x00,       // Minimal LZW raster data
    0x3b                                // GIF trailer ';'
  ]);

  const bridgeComment = encoder.encode('*/=1;\n');
  const mergedBytes = concatByteArrays([gifHeader, bridgeComment, scriptBytes]);
  const buffer = mergedBytes.buffer;
  const hashSha256 = await computeSha256(buffer);
  const hashMd5 = simpleFastHash(mergedBytes);

  const regions: ByteRegion[] = [
    {
      name: 'GIF89a Header & JavaScript Variable Declarator',
      start: 0,
      end: 8,
      color: '#06b6d4', // cyan
      description: 'First 6 bytes are GIF89a magic, followed by width bytes 0x2F 0x2A ("/*") opening JS multi-line comment.',
    },
    {
      name: 'GIF Raster & Color Table Body',
      start: 8,
      end: gifHeader.length,
      color: '#3b82f6', // blue
      description: 'Valid GIF color tables, graphic control, and raster data blocks parsed seamlessly by image renderers.',
    },
    {
      name: 'Comment Bridge & JavaScript Payload',
      start: gifHeader.length,
      end: mergedBytes.length,
      color: '#ec4899', // pink
      description: 'Bridge closes the JS comment (*/=1;) and executes clean JavaScript code.',
    },
  ];

  return {
    preset,
    buffer,
    blob: new Blob([buffer]),
    size: mergedBytes.length,
    filenameA: `${filenameBase}${preset.extA}`,
    filenameB: `${filenamePayload}${preset.extB}`,
    mimeA: preset.fileAConfig.mimeType,
    mimeB: preset.fileBConfig.mimeType,
    hashSha256,
    hashMd5,
    magicBytesA: bytesToHex(mergedBytes.slice(0, 6)),
    magicBytesB: 'ASCII JS Code',
    regions,
    boundaryOffset: gifHeader.length,
    forgedTimestamp: Date.now(),
  };
}

/** Strategy C: Syntax/Comment Overlap (Text/Code Polyglots) */
export async function forgeSyntaxOverlap(
  preset: PolyglotPreset,
  textA: string,
  textB: string,
  filenameBase = 'polyglot',
  filenamePayload = 'polyglot'
): Promise<ForgedResult> {
  let combinedCode = '';
  const regions: ByteRegion[] = [];

  switch (preset.id) {
    case 'js_python': {
      // Dual JavaScript and Python polyglot
      const part1 = `/*\n"""\n*/\n// JavaScript Execution Block\n${textA.trim()}\n/*\n"""\n# Python Execution Block\n${textB.trim()}\n# */\n`;
      combinedCode = part1;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'JavaScript / Python Dual Wrapper Header',
          start: 0,
          end: 12,
          color: '#eab308', // yellow
          description: 'Docstring and comment overlap trick: JS sees /* ... */ while Python sees triple quotes """',
        },
        {
          name: 'JavaScript Execution Scope',
          start: 12,
          end: Math.floor(len / 2),
          color: '#3b82f6',
          description: 'Valid JavaScript engine code block',
        },
        {
          name: 'Python Execution Scope',
          start: Math.floor(len / 2),
          end: len,
          color: '#10b981',
          description: 'Valid Python 3 interpreter code block',
        }
      );
      break;
    }

    case 'js_bash': {
      // Shell + Node.js polyglot
      combinedCode = `// 2>/dev/null; node "$0" "$@"; exit $?\n/**\n * Node.js execution starts below when interpreted by Node\n * Shell executes the first line and terminates immediately\n */\nconsole.log("[PolyglotForge] Shell & Node.js Polyglot Active!");\n${textA.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'Shell Interpreter Dispatcher Line',
          start: 0,
          end: 42,
          color: '#10b981',
          description: 'Bash runs // as command failure ignored via 2>/dev/null, then spawns node on itself',
        },
        {
          name: 'Node.js JavaScript Body',
          start: 42,
          end: len,
          color: '#3b82f6',
          description: 'JS engine treats line 1 as a single-line comment and executes the rest',
        }
      );
      break;
    }

    case 'html_js': {
      // Dual standalone JS and HTML web application
      combinedCode = `<!--\n/* -->\n<!DOCTYPE html>\n<html>\n<head><title>HTML/JS Polyglot</title></head>\n<body>\n  <h2>🌐 HTML/JS Polyglot Execution</h2>\n  <div id="app">Active HTML Container</div>\n  <script>\n    console.log("Executed inside HTML script tag");\n  </script>\n</body>\n</html>\n<!-- */\n\n// Standalone JavaScript Engine Code\nconsole.log("[PolyglotForge] Standalone JS Execution Verified!");\n${textB.trim()}\n/* -->`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'HTML/JS Comment Interlock Header',
          start: 0,
          end: 15,
          color: '#ec4899',
          description: 'HTML parser opens comment <!-- while JS engine opens block comment /*',
        },
        {
          name: 'HTML5 DOM Tree Body',
          start: 15,
          end: Math.floor(len * 0.65),
          color: '#f97316',
          description: 'Rendered when loaded by web browsers',
        },
        {
          name: 'JavaScript Standalone Runtime Body',
          start: Math.floor(len * 0.65),
          end: len,
          color: '#3b82f6',
          description: 'Evaluated when executed in Node.js or <script src="...">',
        }
      );
      break;
    }

    case 'svg_html': {
      // SVG vector graphic that also functions as an interactive HTML document
      combinedCode = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="400" height="250" viewBox="0 0 400 250">
  <foreignObject width="100%" height="100%">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:sans-serif; background:#0f172a; color:#38bdf8; padding:20px; border-radius:12px; height:100%; box-sizing:border-box;">
      <h3 style="margin-top:0; color:#f8fafc;">✨ SVG &amp; HTML Polyglot Container</h3>
      <p style="color:#94a3b8; font-size:14px;">This file renders as an SVG vector in image viewers and an interactive DOM in web browsers.</p>
      <div style="background:#1e293b; padding:10px; border-radius:8px; font-family:monospace; font-size:12px; border:1px solid #334155;">
        ${textA.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
      </div>
    </div>
  </foreignObject>
  <circle cx="360" cy="40" r="16" fill="#38bdf8" opacity="0.8"/>
</svg>`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'SVG XML Vector Header & Canvas Boundary',
          start: 0,
          end: 110,
          color: '#a855f7',
          description: 'Valid SVG namespace and viewport definitions',
        },
        {
          name: 'XHTML ForeignObject DOM Container',
          start: 110,
          end: len - 60,
          color: '#06b6d4',
          description: 'Interactive HTML5 subtree rendered natively inside SVG context',
        },
        {
          name: 'SVG Graphic Primitives & Closing Tags',
          start: len - 60,
          end: len,
          color: '#a855f7',
          description: 'Vector shapes and XML closing tag',
        }
      );
      break;
    }

    case 'c_js': {
      // C and JavaScript Polyglot
      combinedCode = `#if 0\n/*\n#endif\n#include <stdio.h>\nint main(void) {\n    printf("[PolyglotForge] C compiler executed source code!\\n");\n    return 0;\n}\n#if 0\n*/\n#endif\nconsole.log("[PolyglotForge] JavaScript engine executed source code!");\n${textA.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'C Preprocessor Directive (#if 0)',
          start: 0,
          end: 18,
          color: '#6366f1',
          description: 'C preprocessor ignores block, while JS reads /* block comment',
        },
        {
          name: 'C Language Source Block (main)',
          start: 18,
          end: Math.floor(len * 0.55),
          color: '#3b82f6',
          description: 'Compiles cleanly with standard gcc/clang',
        },
        {
          name: 'JavaScript Logic Block',
          start: Math.floor(len * 0.55),
          end: len,
          color: '#eab308',
          description: 'Executes cleanly in Node.js or browser',
        }
      );
      break;
    }

    case 'sql_js': {
      // SQL and JavaScript Polyglot
      combinedCode = `-- /*\nSELECT 'SQL Query Executed' AS status;\n-- */\n/*\nSELECT 'ignored';\n*/\nconsole.log("[PolyglotForge] JavaScript executed from SQL polyglot!");\n${textA.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'SQL Single-Line Comment / JS Block Comment Bridge',
          start: 0,
          end: 6,
          color: '#10b981',
          description: 'SQL ignores -- /* while JS starts /* block comment',
        },
        {
          name: 'SQL Execution Scope',
          start: 6,
          end: Math.floor(len * 0.45),
          color: '#06b6d4',
          description: 'Valid relational database SQL query',
        },
        {
          name: 'JavaScript Execution Scope',
          start: Math.floor(len * 0.45),
          end: len,
          color: '#eab308',
          description: 'Evaluated as valid JavaScript script',
        }
      );
      break;
    }

    case 'bat_js': {
      // Windows BAT + JS/WScript polyglot
      combinedCode = `0</* : ::\n@echo off\necho [PolyglotForge] Batch executed.\ngoto :EOF\n*/0;\nconsole.log("[PolyglotForge] JavaScript executed from batch polyglot!");\n${textA.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'Batch Redirect / JS Comparison Interlock',
          start: 0,
          end: 12,
          color: '#f43f5e',
          description: 'Cmd.exe processes 0</* as input redirection while JS evaluates 0 < /* ... */ 0',
        },
        {
          name: 'Windows CMD Batch Body',
          start: 12,
          end: Math.floor(len * 0.5),
          color: '#f97316',
          description: 'Commands executed by cmd.exe',
        },
        {
          name: 'JavaScript Script Body',
          start: Math.floor(len * 0.5),
          end: len,
          color: '#3b82f6',
          description: 'Executed when run via cscript / node / browser',
        }
      );
      break;
    }

    case 'python_bash': {
      // Python 3 and POSIX Bash Shell Polyglot
      combinedCode = `#!/bin/sh\n# """\nwhich python3 >/dev/null 2>&1 && exec python3 "$0" "$@" || exec python "$0" "$@"\n"""\nimport sys\nprint("[PolyglotForge] Python 3 execution verified! Sys version:", sys.version.split()[0])\n${textA.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'Shell Dispatcher & Docstring Bridge',
          start: 0,
          end: 85,
          color: '#10b981',
          description: 'Shell executes exec python on itself, while Python treats line 2-4 as a docstring comment',
        },
        {
          name: 'Python 3 Code Body',
          start: 85,
          end: len,
          color: '#38bdf8',
          description: 'Interpreted as clean Python 3 script',
        }
      );
      break;
    }

    case 'c_python': {
      // C Source and Python 3 Polyglot
      combinedCode = `#if 0\n"""\n#endif\n#include <stdio.h>\nint main(void) {\n    printf("[PolyglotForge] C Compiler output verified!\\n");\n    return 0;\n}\n#if 0\n"""\n#endif\nimport sys\nprint("[PolyglotForge] Python interpreter output verified!")\n${textB.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'C Preprocessor / Python Docstring Interlock',
          start: 0,
          end: 18,
          color: '#6366f1',
          description: '#if 0 hides Python docstring from gcc/clang while Python parses docstrings',
        },
        {
          name: 'C Language Source Code',
          start: 18,
          end: Math.floor(len * 0.55),
          color: '#3b82f6',
          description: 'Compiles cleanly with standard C compiler',
        },
        {
          name: 'Python 3 Interpreter Body',
          start: Math.floor(len * 0.55),
          end: len,
          color: '#10b981',
          description: 'Executed when run via python3 polyglot.c',
        }
      );
      break;
    }

    case 'sql_python': {
      // SQL Query and Python Script Polyglot
      combinedCode = `-- """\nSELECT 'SQL Query Output Verified' AS query_result;\n-- """\n"""\n# Python interpreter block\nimport sys\nprint("[PolyglotForge] Python script active inside SQL polyglot!")\n"""\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'SQL Comment / Python Docstring Header',
          start: 0,
          end: 6,
          color: '#06b6d4',
          description: 'SQL ignores -- lines while Python opens multi-line docstring',
        },
        {
          name: 'SQL Query Statements',
          start: 6,
          end: Math.floor(len * 0.5),
          color: '#38bdf8',
          description: 'Valid relational SQL statements executed by database engines',
        },
        {
          name: 'Python Script Execution Body',
          start: Math.floor(len * 0.5),
          end: len,
          color: '#eab308',
          description: 'Evaluated by Python 3 interpreter',
        }
      );
      break;
    }

    case 'css_html': {
      // CSS Stylesheet and HTML Webpage Polyglot
      combinedCode = `@charset "UTF-8";\n/* -->\n<!DOCTYPE html>\n<html>\n<head>\n  <title>CSS + HTML Polyglot</title>\n  <style>\n*/\nbody { background: #0f172a; color: #38bdf8; font-family: system-ui; padding: 24px; }\nh1 { color: #f8fafc; font-size: 20px; }\n.card { border: 1px solid #38bdf8; border-radius: 8px; padding: 16px; margin-top: 12px; }\n/* </style>\n</head>\n<body>\n  <div class="card">\n    <h1>🌐 CSS &amp; HTML Dual Polyglot</h1>\n    <p>Interpreted as an external CSS stylesheet by &lt;link rel="stylesheet"&gt; and as an HTML document by web browsers.</p>\n  </div>\n</body>\n</html>\n<!-- */`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'CSS Charset & HTML Comment Interlock',
          start: 0,
          end: 25,
          color: '#a855f7',
          description: '@charset header valid in CSS; HTML parser treats /* as text inside comment',
        },
        {
          name: 'CSS Ruleset Block',
          start: 25,
          end: Math.floor(len * 0.6),
          color: '#06b6d4',
          description: 'Valid CSS declarations applied when linked as a stylesheet',
        },
        {
          name: 'HTML5 DOM Tree Body',
          start: Math.floor(len * 0.6),
          end: len,
          color: '#f97316',
          description: 'Visual webpage rendered when loaded directly in browser',
        }
      );
      break;
    }

    case 'csv_js': {
      // CSV Table and Executable JavaScript Polyglot
      combinedCode = `//,name,role,level\n/*\n1,Alice,Security,Admin\n2,Bob,Analyst,User\n*/\nconst tableData = [\n  { id: 1, name: "Alice", role: "Security", level: "Admin" },\n  { id: 2, name: "Bob", role: "Analyst", level: "User" }\n];\nconsole.log("[PolyglotForge] JavaScript parsed CSV data array:", tableData);\n${textB.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'CSV Header / JS Line Comment Bridge',
          start: 0,
          end: 18,
          color: '#10b981',
          description: 'CSV column headers starting with // ignored as comment in JS',
        },
        {
          name: 'CSV Data Rows (JS Comment Block)',
          start: 18,
          end: Math.floor(len * 0.4),
          color: '#06b6d4',
          description: 'Tabular CSV rows parsed by spreadsheet applications',
        },
        {
          name: 'JavaScript Data Structure & Logic',
          start: Math.floor(len * 0.4),
          end: len,
          color: '#eab308',
          description: 'Executable JavaScript evaluating identical data records',
        }
      );
      break;
    }

    case 'xml_js': {
      // XML Document and Executable JavaScript Polyglot
      combinedCode = `<!--\n/* -->\n<?xml version="1.0" encoding="UTF-8"?>\n<dataset id="polyglot">\n  <record>Sample Record</record>\n</dataset>\n<!-- */\n\n// JavaScript Execution Block\nconsole.log("[PolyglotForge] JavaScript executed from XML polyglot!");\n${textB.trim()}\n/* -->`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'XML / JS Comment Interlock Header',
          start: 0,
          end: 15,
          color: '#ec4899',
          description: '<!-- starts XML comment while /* starts JS block comment',
        },
        {
          name: 'XML Tree Structure',
          start: 15,
          end: Math.floor(len * 0.55),
          color: '#f97316',
          description: 'Well-formed XML tree parsed by DOMParser and XML processors',
        },
        {
          name: 'JavaScript Runtime Code',
          start: Math.floor(len * 0.55),
          end: len,
          color: '#3b82f6',
          description: 'Executable JavaScript payload run in browser or Node.js',
        }
      );
      break;
    }

    case 'markdown_html': {
      // Markdown Document and HTML5 Polyglot
      combinedCode = `# 📄 Markdown &amp; HTML Polyglot Document\n\nThis document renders markdown formatting in markdown engines and interactive DOM structures in HTML renderers.\n\n<div class="polyglot-alert" style="background:#1e293b;border:1px solid #38bdf8;padding:16px;border-radius:8px;color:#f8fafc;margin:16px 0;">\n  <h3 style="margin-top:0;color:#38bdf8;">🌐 Interactive DOM Container</h3>\n  <p style="margin-bottom:0;color:#94a3b8;">This block is parsed both as an HTML element and valid Markdown raw HTML block.</p>\n</div>\n\n- [x] Valid Markdown Syntax\n- [x] Valid HTML5 Tree\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'Markdown Heading & Typography',
          start: 0,
          end: 120,
          color: '#38bdf8',
          description: 'Parsed as rich text in GitHub/CommonMark renderers',
        },
        {
          name: 'Embedded HTML5 DOM Block',
          start: 120,
          end: len,
          color: '#10b981',
          description: 'Native HTML tags parsed in web browsers and CommonMark raw HTML passthrough',
        }
      );
      break;
    }

    case 'json_html': {
      // JSON Data and HTML Webpage Polyglot
      combinedCode = `<!--\n{\n  "status": "valid_json",\n  "polyglot": true,\n  "data": "HTML Data Island Payload"\n}\n<!-- -->\n<!DOCTYPE html>\n<html>\n<head><title>JSON/HTML Polyglot</title></head>\n<body style="font-family:monospace;background:#0f172a;color:#38bdf8;padding:24px;">\n  <h2>📦 JSON &amp; HTML Polyglot Container</h2>\n  <p>Rendered in web browsers; JSON parser extracts schema from top comment.</p>\n  <script id="embedded-json" type="application/json">\n    {\n      "app": "PolyglotForge",\n      "version": "2.0.0",\n      "valid": true\n    }\n  </script>\n</body>\n</html>\n<!-- -->`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: 'JSON Data Structure (Inside HTML Comment)',
          start: 0,
          end: 90,
          color: '#eab308',
          description: 'Top-level JSON record ignored by browser parser',
        },
        {
          name: 'HTML5 Webpage DOM Tree',
          start: 90,
          end: len,
          color: '#f97316',
          description: 'Valid HTML5 application structure rendered by browser engines',
        }
      );
      break;
    }

    default: {
      // General comment wrapping
      combinedCode = `/* Polyglot Wrapper Strategy */\n// Section A (${preset.formatA}):\n${textA.trim()}\n\n/* ================================ */\n// Section B (${preset.formatB}):\n${textB.trim()}\n`;
      const len = new TextEncoder().encode(combinedCode).length;
      regions.push(
        {
          name: `${preset.formatA} Scope`,
          start: 0,
          end: Math.floor(len / 2),
          color: '#38bdf8',
          description: `Primary ${preset.formatA} grammar rules`,
        },
        {
          name: `${preset.formatB} Scope`,
          start: Math.floor(len / 2),
          end: len,
          color: '#a855f7',
          description: `Secondary ${preset.formatB} grammar rules`,
        }
      );
    }
  }

  const encodedBytes = new TextEncoder().encode(combinedCode);
  const buffer = encodedBytes.buffer;
  const hashSha256 = await computeSha256(buffer);
  const hashMd5 = simpleFastHash(encodedBytes);

  return {
    preset,
    buffer,
    blob: new Blob([buffer], { type: 'text/plain;charset=utf-8' }),
    size: encodedBytes.length,
    filenameA: `${filenameBase}${preset.extA}`,
    filenameB: `${filenamePayload}${preset.extB}`,
    mimeA: preset.fileAConfig.mimeType,
    mimeB: preset.fileBConfig.mimeType,
    hashSha256,
    hashMd5,
    magicBytesA: 'ASCII Text Grammar',
    magicBytesB: 'ASCII Text Grammar',
    regions,
    boundaryOffset: Math.floor(encodedBytes.length / 2),
    forgedTimestamp: Date.now(),
  };
}

/** Strategy D: PNG tEXt / iTXt Chunk Injection */
export async function forgePngChunkInjection(
  preset: PolyglotPreset,
  basePngBytes: Uint8Array,
  payloadText: string,
  filenameBase = 'forged_image',
  filenamePayload = 'forged_script'
): Promise<ForgedResult> {
  // Find PNG IEND chunk
  const iendSignature = [0x49, 0x45, 0x4e, 0x44]; // 'IEND'
  const iendIdx = findByteSequence(basePngBytes, iendSignature);

  if (iendIdx === -1) {
    // Fallback to trailing concat if not standard PNG
    return forgeTrailingConcat(
      preset,
      basePngBytes,
      new TextEncoder().encode(payloadText),
      filenameBase,
      filenamePayload
    );
  }

  // PNG chunk format: [4 bytes Length] [4 bytes Type: 'tEXt'] [Keyword + \0 + Text] [4 bytes CRC32]
  const keyword = 'Comment';
  const keywordBytes = new TextEncoder().encode(keyword);
  const textBytes = new TextEncoder().encode(payloadText);
  const chunkData = new Uint8Array(keywordBytes.length + 1 + textBytes.length);
  chunkData.set(keywordBytes, 0);
  chunkData[keywordBytes.length] = 0x00; // Null separator
  chunkData.set(textBytes, keywordBytes.length + 1);

  const chunkType = new Uint8Array([0x74, 0x45, 0x58, 0x74]); // 'tEXt'
  const crcPayload = new Uint8Array(chunkType.length + chunkData.length);
  crcPayload.set(chunkType, 0);
  crcPayload.set(chunkData, chunkType.length);
  const computedCrc = crc32(crcPayload);

  // Build full chunk
  const fullChunk = new Uint8Array(4 + 4 + chunkData.length + 4);
  const view = new DataView(fullChunk.buffer);
  view.setUint32(0, chunkData.length, false); // Big endian length
  fullChunk.set(chunkType, 4);
  fullChunk.set(chunkData, 8);
  view.setUint32(8 + chunkData.length, computedCrc, false); // Big endian CRC

  // Insert before IEND length (4 bytes before 'IEND')
  const insertOffset = iendIdx - 4;
  const partBefore = basePngBytes.slice(0, insertOffset);
  const partAfter = basePngBytes.slice(insertOffset);

  const mergedBytes = concatByteArrays([partBefore, fullChunk, partAfter]);
  const buffer = mergedBytes.buffer;
  const hashSha256 = await computeSha256(buffer);
  const hashMd5 = simpleFastHash(mergedBytes);

  const regions: ByteRegion[] = [
    {
      name: 'PNG Header & Image Data Chunks (IHDR, IDAT)',
      start: 0,
      end: insertOffset,
      color: '#38bdf8',
      description: 'Standard PNG bitstream chunks containing graphic pixels',
    },
    {
      name: 'Injected Ancillary tEXt Chunk (Payload)',
      start: insertOffset,
      end: insertOffset + fullChunk.length,
      color: '#ec4899',
      description: `Embedded tEXt chunk with valid CRC-32 (0x${computedCrc.toString(16).toUpperCase()}) carrying ${textBytes.length} bytes of payload`,
    },
    {
      name: 'PNG IEND Terminator Chunk',
      start: insertOffset + fullChunk.length,
      end: mergedBytes.length,
      color: '#10b981',
      description: 'Official PNG end of image chunk marker',
    },
  ];

  return {
    preset,
    buffer,
    blob: new Blob([buffer], { type: 'image/png' }),
    size: mergedBytes.length,
    filenameA: `${filenameBase}${preset.extA}`,
    filenameB: `${filenamePayload}${preset.extB}`,
    mimeA: preset.fileAConfig.mimeType,
    mimeB: preset.fileBConfig.mimeType,
    hashSha256,
    hashMd5,
    magicBytesA: bytesToHex(mergedBytes.slice(0, 8)),
    magicBytesB: 'tEXt Chunk Injection',
    regions,
    boundaryOffset: insertOffset,
    forgedTimestamp: Date.now(),
  };
}

/** Strategy E: JPEG COM (Comment) Marker Injection */
export async function forgeJpegComInjection(
  preset: PolyglotPreset,
  baseJpegBytes: Uint8Array,
  payloadText: string,
  filenameBase = 'forged_jpeg',
  filenamePayload = 'forged_script'
): Promise<ForgedResult> {
  // Check SOI (FF D8)
  if (baseJpegBytes[0] !== 0xff || baseJpegBytes[1] !== 0xd8) {
    return forgeTrailingConcat(
      preset,
      baseJpegBytes,
      new TextEncoder().encode(payloadText),
      filenameBase,
      filenamePayload
    );
  }

  // Insert COM marker (FF FE) right after SOI (offset 2)
  const textBytes = new TextEncoder().encode(payloadText);
  const markerLength = 2 + textBytes.length; // Length field includes the 2 bytes of the length itself
  const comMarker = new Uint8Array(2 + 2 + textBytes.length);
  comMarker[0] = 0xff;
  comMarker[1] = 0xfe; // COM marker
  comMarker[2] = (markerLength >> 8) & 0xff;
  comMarker[3] = markerLength & 0xff;
  comMarker.set(textBytes, 4);

  const partBefore = baseJpegBytes.slice(0, 2); // SOI FF D8
  const partAfter = baseJpegBytes.slice(2);

  const mergedBytes = concatByteArrays([partBefore, comMarker, partAfter]);
  const buffer = mergedBytes.buffer;
  const hashSha256 = await computeSha256(buffer);
  const hashMd5 = simpleFastHash(mergedBytes);

  const regions: ByteRegion[] = [
    {
      name: 'JPEG Start of Image (SOI) 0xFFD8',
      start: 0,
      end: 2,
      color: '#38bdf8',
      description: 'Standard JPEG file signature',
    },
    {
      name: 'Injected JPEG COM Marker 0xFFFE',
      start: 2,
      end: 2 + comMarker.length,
      color: '#a855f7',
      description: `Comment marker 0xFFFE containing ${textBytes.length} bytes of payload metadata`,
    },
    {
      name: 'JPEG Image Frames & End of Image (EOI)',
      start: 2 + comMarker.length,
      end: mergedBytes.length,
      color: '#38bdf8',
      description: 'Huffman tables, quantization, and scan data parsed by image decoders',
    },
  ];

  return {
    preset,
    buffer,
    blob: new Blob([buffer], { type: 'image/jpeg' }),
    size: mergedBytes.length,
    filenameA: `${filenameBase}${preset.extA}`,
    filenameB: `${filenamePayload}${preset.extB}`,
    mimeA: preset.fileAConfig.mimeType,
    mimeB: preset.fileBConfig.mimeType,
    hashSha256,
    hashMd5,
    magicBytesA: bytesToHex(mergedBytes.slice(0, 4)),
    magicBytesB: 'JPEG COM Marker 0xFFFE',
    regions,
    boundaryOffset: 2,
    forgedTimestamp: Date.now(),
  };
}

/** Master Forge Dispatcher */
export async function executeForge(
  preset: PolyglotPreset,
  fileABytes: Uint8Array,
  fileBBytes: Uint8Array,
  customTextPayload?: string,
  filenameBase?: string,
  filenamePayload?: string
): Promise<ForgedResult> {
  const baseName = filenameBase || `polyglot_${preset.id}`;
  const payloadName = filenamePayload || `polyglot_${preset.id}`;

  if (preset.id === 'gif_js') {
    return forgeGifJs(
      preset,
      fileABytes,
      customTextPayload || fileBBytes,
      baseName,
      payloadName
    );
  }

  if (preset.id === 'png_js_text') {
    const text = customTextPayload || new TextDecoder().decode(fileBBytes);
    return forgePngChunkInjection(preset, fileABytes, text, baseName, payloadName);
  }

  if (preset.id === 'jpg_js_com') {
    const text = customTextPayload || new TextDecoder().decode(fileBBytes);
    return forgeJpegComInjection(preset, fileABytes, text, baseName, payloadName);
  }

  if (preset.strategy === 'syntax_comment_overlap') {
    const textA = new TextDecoder().decode(fileABytes);
    const textB = customTextPayload || new TextDecoder().decode(fileBBytes);
    return forgeSyntaxOverlap(preset, textA, textB, baseName, payloadName);
  }

  // Trailing concatenation / Header injection
  return forgeTrailingConcat(preset, fileABytes, fileBBytes, baseName, payloadName);
}
