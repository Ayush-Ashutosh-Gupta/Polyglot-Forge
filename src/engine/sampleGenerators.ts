import JSZip from 'jszip';

/** Generate a valid PNG image using HTML5 Canvas */
export async function generateSamplePng(text = 'PolyglotForge PNG'): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 320, 180);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#0284c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 180);

  // Border & decoration
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 304, 164);

  // Text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Polyglot Base Image', 160, 80);

  ctx.fillStyle = '#bae6fd';
  ctx.font = '14px monospace';
  ctx.fillText(text, 160, 115);

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/png')
  );
  return new Uint8Array(await blob.arrayBuffer());
}

/** Generate a valid JPEG image */
export async function generateSampleJpeg(text = 'PolyglotForge JPG'): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 320, 180);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(1, '#7c3aed');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 180);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JPEG Base Canvas', 160, 80);

  ctx.fillStyle = '#ddd6fe';
  ctx.font = '14px monospace';
  ctx.fillText(text, 160, 115);

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/jpeg', 0.9)
  );
  return new Uint8Array(await blob.arrayBuffer());
}

/** Generate a valid WebP image */
export async function generateSampleWebp(text = 'PolyglotForge WebP'): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 180;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 320, 180);
  grad.addColorStop(0, '#064e3b');
  grad.addColorStop(1, '#059669');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 180);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WebP RIFF Image', 160, 80);

  ctx.fillStyle = '#a7f3d0';
  ctx.font = '14px monospace';
  ctx.fillText(text, 160, 115);

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/webp', 0.9)
  );
  return new Uint8Array(await blob.arrayBuffer());
}

/** Generate a valid Windows BMP image */
export function generateSampleBmp(width = 64, height = 64): Uint8Array {
  const rowSize = Math.floor((24 * width + 31) / 32) * 4;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;

  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);

  // BMP Header
  view.setUint8(0, 0x42); // 'B'
  view.setUint8(1, 0x4d); // 'M'
  view.setUint32(2, fileSize, true);
  view.setUint32(6, 0, true);
  view.setUint32(10, 54, true); // offset to pixel array

  // DIB Header (BITMAPINFOHEADER)
  view.setUint32(14, 40, true); // size of header
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // bits per pixel
  view.setUint32(30, 0, true); // compression (BI_RGB)
  view.setUint32(34, pixelArraySize, true);
  view.setInt32(38, 2835, true); // ppm x (72 DPI)
  view.setInt32(42, 2835, true); // ppm y
  view.setUint32(46, 0, true);
  view.setUint32(50, 0, true);

  const bytes = new Uint8Array(buffer);
  let offset = 54;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const b = Math.floor((x / width) * 255);
      const g = Math.floor((y / height) * 255);
      const r = 200;
      bytes[offset++] = b;
      bytes[offset++] = g;
      bytes[offset++] = r;
    }
    // Pad row to multiple of 4 bytes
    while ((offset - 54) % 4 !== 0) {
      bytes[offset++] = 0;
    }
  }

  return bytes;
}

/** Generate a valid GIF89a 1x1 or mini graphic */
export function generateSampleGif(): Uint8Array {
  // Minimal valid 16x16 GIF89a binary
  return new Uint8Array([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61, // GIF89a
    0x10, 0x00, 0x10, 0x00,             // 16x16
    0x80, 0x00, 0x00,                   // GCT flag, 2 colors
    0x00, 0x00, 0x00,                   // Color 0: Black
    0x00, 0xd2, 0xff,                   // Color 1: Cyan
    0x21, 0xf9, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, // Graphics Control Extension
    0x2c, 0x00, 0x00, 0x00, 0x00, 0x10, 0x00, 0x10, 0x00, 0x00, // Image Descriptor
    0x02, 0x15, 0x84, 0x8f, 0xa9, 0xcb, 0xed, 0x0f, 0x63, 0x9c,
    0xb4, 0xda, 0x8b, 0xb3, 0xde, 0xbc, 0xfb, 0x0f, 0x86, 0xe2,
    0x48, 0x96, 0xe6, 0x00,             // Raster data
    0x3b                                // GIF Trailer (';')
  ]);
}

/** Generate a valid WAV audio file with a pleasant sine wave beep */
export function generateSampleWav(durationSeconds = 1, frequency = 440): Uint8Array {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * durationSeconds);
  const dataSize = numSamples * 2; // 16-bit mono
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF Chunk
  view.setUint32(0, 0x52494646, false); // "RIFF"
  view.setUint32(4, 36 + dataSize, true); // ChunkSize
  view.setUint32(8, 0x57415645, false); // "WAVE"

  // fmt sub-chunk
  view.setUint32(12, 0x666d7420, false); // "fmt "
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 = PCM)
  view.setUint16(22, 1, true); // NumChannels (1 = Mono)
  view.setUint32(24, sampleRate, true); // SampleRate
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample

  // data sub-chunk
  view.setUint32(36, 0x64617461, false); // "data"
  view.setUint32(40, dataSize, true);

  // Synthesize sine wave with gentle fade out
  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.max(0, 1 - t / durationSeconds);
    const sample = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.5;
    const intSample = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
    view.setInt16(offset, intSample, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

/** Generate a valid ZIP archive containing hidden files */
export async function generateSampleZip(
  files: Record<string, string> = {
    'readme.txt': 'Welcome to PolyglotForge!\nThis archive was embedded inside a polyglot file.\nExtract and inspect anywhere!',
    'payload_secret.json': '{\n  "status": "extracted",\n  "polyglot": true,\n  "secret_message": "Polyglot files conceal payloads seamlessly in plain sight!"\n}',
    'script.js': 'console.log("Extracted payload executed successfully!");'
  }
): Promise<Uint8Array> {
  const zip = new JSZip();
  for (const [name, content] of Object.entries(files)) {
    zip.file(name, content);
  }
  const blob = await zip.generateAsync({ type: 'uint8array' });
  return blob;
}

/** Generate a valid minimal PDF file */
export function generateSamplePdf(title = 'PolyglotForge Document'): Uint8Array {
  const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 135 >>
stream
BT
/F1 24 Tf
100 700 Td
(${title}) Tj
/F1 12 Tf
0 -30 Td
(This is a valid PDF carrier document.) Tj
0 -20 Td
(When opened as PDF, this text renders normally.) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000234 00000 n 
0000000420 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
499
%%EOF
`;
  return new TextEncoder().encode(pdfContent);
}

/** Generate a valid SVG file */
export function generateSampleSvg(text = 'PolyglotForge Vector'): Uint8Array {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="400" height="200">
  <defs>
    <linearGradient id="polyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7" />
      <stop offset="100%" stop-color="#7c3aed" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" rx="16" fill="url(#polyGrad)" />
  <rect x="10" y="10" width="380" height="180" rx="12" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="8 4" />
  <text x="200" y="90" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="bold" text-anchor="middle">SVG Vector Graphics</text>
  <text x="200" y="130" fill="#bae6fd" font-family="monospace" font-size="14" text-anchor="middle">${text}</text>
</svg>`;
  return new TextEncoder().encode(svg);
}

/** Generate a valid MP3 frame stream with ID3v2 header */
export function generateSampleMp3(): Uint8Array {
  // Construct minimal ID3v2 + silent MPEG 1 Layer III frames
  const header = new Uint8Array([
    0x49, 0x44, 0x33, // "ID3"
    0x03, 0x00,       // v2.3
    0x00,             // flags
    0x00, 0x00, 0x00, 0x20 // tag size (synchsafe integer 32 bytes)
  ]);
  // Fill 32 bytes of dummy ID3 padding
  const id3Body = new Uint8Array(32);
  // MPEG Frame Header (Sync word FF FB: MPEG1, Layer 3, 128kbps, 44.1kHz)
  const mp3Frame = new Uint8Array(417);
  mp3Frame[0] = 0xff;
  mp3Frame[1] = 0xfb;
  mp3Frame[2] = 0x90;
  mp3Frame[3] = 0x64;

  const result = new Uint8Array(header.length + id3Body.length + mp3Frame.length * 2);
  result.set(header, 0);
  result.set(id3Body, header.length);
  result.set(mp3Frame, header.length + id3Body.length);
  result.set(mp3Frame, header.length + id3Body.length + mp3Frame.length);
  return result;
}

/** Generate a minimal valid MP4 ISO BMFF container */
export function generateSampleMp4(): Uint8Array {
  // Minimal MP4 container with ftyp, moov, and mdat boxes
  const ftyp = new Uint8Array([
    0x00, 0x00, 0x00, 0x18, // size: 24
    0x66, 0x74, 0x79, 0x70, // 'ftyp'
    0x69, 0x73, 0x6f, 0x6d, // major_brand: 'isom'
    0x00, 0x00, 0x02, 0x00, // minor_version
    0x69, 0x73, 0x6f, 0x6d, // 'isom'
    0x6d, 0x70, 0x34, 0x31  // 'mp41'
  ]);
  const moov = new Uint8Array([
    0x00, 0x00, 0x00, 0x10, // size: 16
    0x6d, 0x6f, 0x6f, 0x76, // 'moov'
    0x00, 0x00, 0x00, 0x08, // mvhd sub-box size
    0x6d, 0x76, 0x68, 0x64  // 'mvhd'
  ]);
  const mdat = new Uint8Array([
    0x00, 0x00, 0x00, 0x10, // size: 16
    0x6d, 0x64, 0x61, 0x74, // 'mdat'
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
  ]);

  const result = new Uint8Array(ftyp.length + moov.length + mdat.length);
  result.set(ftyp, 0);
  result.set(moov, ftyp.length);
  result.set(mdat, ftyp.length + moov.length);
  return result;
}

/** Generate a minimal valid Ogg Vorbis stream */
export function generateSampleOgg(): Uint8Array {
  return new Uint8Array([
    0x4f, 0x67, 0x67, 0x53, // "OggS"
    0x00,                   // structure version
    0x02,                   // header type (BOS)
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, // granule pos
    0x01, 0x00, 0x00, 0x00, // bitstream serial
    0x00, 0x00, 0x00, 0x00, // page seq num
    0x78, 0x9a, 0xbc, 0xde, // checksum
    0x01,                   // 1 page segment
    0x1e,                   // segment table
    ...Array(30).fill(0x01)
  ]);
}

/** Generate a minimal valid FLAC stream */
export function generateSampleFlac(): Uint8Array {
  return new Uint8Array([
    0x66, 0x4c, 0x61, 0x43, // "fLaC"
    0x80,                   // last metadata block flag + STREAMINFO
    0x00, 0x00, 0x22,       // length 34 bytes
    ...Array(34).fill(0)    // STREAMINFO block
  ]);
}

/** Generate a minimal valid TIFF image */
export function generateSampleTiff(): Uint8Array {
  return new Uint8Array([
    0x49, 0x49, 0x2a, 0x00, // "II*" (Little Endian)
    0x08, 0x00, 0x00, 0x00, // offset to first IFD (8)
    0x01, 0x00,             // 1 directory entry
    0x00, 0x01, 0x03, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00  // next IFD offset (0)
  ]);
}

/** Generate a minimal valid ICO file */
export function generateSampleIco(): Uint8Array {
  return new Uint8Array([
    0x00, 0x00,             // Reserved (0)
    0x01, 0x00,             // Type (1 = ICO)
    0x01, 0x00,             // Count (1 image)
    0x10, 0x10, 0x00, 0x00, // 16x16, 0 colors
    0x01, 0x00, 0x20, 0x00, // 1 plane, 32 bpp
    0x28, 0x00, 0x00, 0x00, // size of resource (40 bytes header)
    0x16, 0x00, 0x00, 0x00, // offset of image data (22)
    // Minimal DIB header
    0x28, 0x00, 0x00, 0x00, 0x10, 0x00, 0x00, 0x00, 0x20, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x20, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
  ]);
}

/** Generate a valid TAR archive */
export function generateSampleTar(
  filename = 'secret_payload.txt',
  content = 'This TAR archive was recovered from a polyglot container!\nVerified 100% intact.'
): Uint8Array {
  const buffer = new Uint8Array(1024);
  const encoder = new TextEncoder();
  const nameBytes = encoder.encode(filename);
  buffer.set(nameBytes, 0);

  const contentBytes = encoder.encode(content);
  // Mode: 0000644
  buffer.set(encoder.encode('0000644\0'), 100);
  // UID/GID
  buffer.set(encoder.encode('0000000\0'), 108);
  buffer.set(encoder.encode('0000000\0'), 116);
  // Size in octal (padded to 11 chars + space/null)
  const sizeOctal = contentBytes.length.toString(8).padStart(11, '0') + ' ';
  buffer.set(encoder.encode(sizeOctal), 124);
  // Mtime
  buffer.set(encoder.encode('14427420454 '), 136);
  // Typeflag '0' (regular file)
  buffer[156] = 0x30;
  // USTAR indicator
  buffer.set(encoder.encode('ustar  \0'), 257);

  // Compute checksum
  buffer.set(encoder.encode('        '), 148); // 8 spaces
  let checksum = 0;
  for (let i = 0; i < 512; i++) {
    checksum += buffer[i];
  }
  const checksumOctal = checksum.toString(8).padStart(6, '0') + '\0 ';
  buffer.set(encoder.encode(checksumOctal), 148);

  // Place content at block offset 512
  buffer.set(contentBytes, 512);
  return buffer;
}

/** Master sample file generator dispatcher */
export async function getSampleForType(sampleType: string, label?: string): Promise<Uint8Array> {
  const text = label || 'PolyglotForge Generated';
  switch (sampleType) {
    case 'image_png':
      return await generateSamplePng(text);
    case 'image_jpeg':
      return await generateSampleJpeg(text);
    case 'image_webp':
      return await generateSampleWebp(text);
    case 'image_bmp':
      return generateSampleBmp(64, 64);
    case 'image_gif':
      return generateSampleGif();
    case 'image_svg':
      return generateSampleSvg(text);
    case 'image_tiff':
      return generateSampleTiff();
    case 'image_ico':
      return generateSampleIco();
    case 'audio_wav':
      return generateSampleWav(1.2, 523.25); // C5 tone
    case 'audio_mp3':
      return generateSampleMp3();
    case 'audio_ogg':
      return generateSampleOgg();
    case 'audio_flac':
      return generateSampleFlac();
    case 'video_mp4':
      return generateSampleMp4();
    case 'doc_pdf':
      return generateSamplePdf(text);
    case 'doc_html':
      return new TextEncoder().encode(
        `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Polyglot Document</title>\n  <style>body{font-family:sans-serif;background:#0f172a;color:#f8fafc;padding:2rem;text-align:center;} .card{background:#1e293b;padding:2rem;border-radius:12px;display:inline-block;border:1px solid #38bdf8;}</style>\n</head>\n<body>\n  <div class="card">\n    <h1>🌐 Interactive Polyglot Webpage</h1>\n    <p>This file is a valid HTML5 application and binary polyglot carrier.</p>\n    <p>Timestamp: <strong>${new Date().toLocaleTimeString()}</strong></p>\n  </div>\n</body>\n</html>`
      );
    case 'doc_markdown':
      return new TextEncoder().encode(
        `# 🛡️ Polyglot Research Document\n\nThis is a structured Markdown document designed to maintain valid dual-syntax grammar.\n\n- Feature 1: Human-readable documentation\n- Feature 2: Valid executable polyglot code\n\n\`\`\`javascript\nconsole.log("Executed from markdown!");\n\`\`\`\n`
      );
    case 'doc_csv':
      return new TextEncoder().encode(
        `id,name,role,access_level\n1,Alice,Security Researcher,Admin\n2,Bob,Forensic Analyst,Elevated\n3,Eve,Payload Tester,User\n`
      );
    case 'doc_xml':
      return new TextEncoder().encode(
        `<?xml version="1.0" encoding="UTF-8"?>\n<polyglot status="active">\n  <metadata id="101">\n    <format>XML / HTML Hybrid</format>\n    <author>PolyglotForge</author>\n  </metadata>\n</polyglot>`
      );
    case 'doc_json':
      return new TextEncoder().encode(
        JSON.stringify({
          polyglot: true,
          engine: "PolyglotForge",
          timestamp: Date.now(),
          signatures: ["JSON", "JavaScript"],
          payload: "Active dual format"
        }, null, 2)
      );
    case 'code_js':
      return new TextEncoder().encode(
        `/* PolyglotForge JS Payload */\nconsole.log("[PolyglotForge] JavaScript execution verified!");\nwindow.polyglotLoaded = true;\nif (typeof alert !== 'undefined') { console.info("Polyglot script active in environment."); }\n`
      );
    case 'code_python':
      return new TextEncoder().encode(
        `# PolyglotForge Python Script\nimport sys\nprint("[PolyglotForge] Python execution verified! Python version:", sys.version.split()[0])\n`
      );
    case 'code_bash':
      return new TextEncoder().encode(
        `#!/bin/bash\n# PolyglotForge Shell Payload\necho "[PolyglotForge] Shell execution verified on $(uname -s)"\n`
      );
    case 'code_css':
      return new TextEncoder().encode(
        `/* PolyglotForge CSS Stylesheet */\nbody { background-color: #0b1329; color: #38bdf8; font-family: monospace; }\n.polyglot-tag { border: 1px solid cyan; padding: 4px; }\n`
      );
    case 'code_c':
      return new TextEncoder().encode(
        `// PolyglotForge C Source\n#include <stdio.h>\nint main(void) {\n    printf("[PolyglotForge] Compiled C Polyglot Executed!\\n");\n    return 0;\n}\n`
      );
    case 'code_sql':
      return new TextEncoder().encode(
        `-- PolyglotForge SQL Query\nSELECT 'Polyglot execution verified' AS status, 2026 AS year;\n`
      );
    case 'code_bat':
      return new TextEncoder().encode(
        `@echo off\nrem PolyglotForge Batch Script\necho [PolyglotForge] Batch executed.\npause\n`
      );
    case 'archive_zip':
      return await generateSampleZip();
    case 'archive_tar':
      return generateSampleTar();
    case 'custom_text':
    default:
      return new TextEncoder().encode(`/* Polyglot Payload */\nconsole.log("Polyglot payload loaded!");\n`);
  }
}
