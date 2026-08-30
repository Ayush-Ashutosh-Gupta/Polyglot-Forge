// Magic byte definitions and utility functions for binary parsing and validation

export interface MagicSignature {
  name: string;
  extension: string;
  offset: number;
  bytes: number[];
  description: string;
}

export const KNOWN_SIGNATURES: Record<string, MagicSignature> = {
  PNG: {
    name: 'Portable Network Graphics (PNG)',
    extension: '.png',
    offset: 0,
    bytes: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
    description: 'Standard 8-byte PNG header: \x89PNG\\r\\n\\x1a\\n',
  },
  JPEG: {
    name: 'JPEG Image',
    extension: '.jpg',
    offset: 0,
    bytes: [0xFF, 0xD8, 0xFF],
    description: 'Start of Image (SOI) marker: FF D8 FF',
  },
  GIF89A: {
    name: 'Graphics Interchange Format (GIF89a)',
    extension: '.gif',
    offset: 0,
    bytes: [0x47, 0x49, 0x46, 0x38, 0x39, 0x61],
    description: 'GIF89a standard header: ASCII "GIF89a"',
  },
  GIF87A: {
    name: 'Graphics Interchange Format (GIF87a)',
    extension: '.gif',
    offset: 0,
    bytes: [0x47, 0x49, 0x46, 0x38, 0x37, 0x61],
    description: 'GIF87a standard header: ASCII "GIF87a"',
  },
  ZIP: {
    name: 'ZIP Archive',
    extension: '.zip',
    offset: 0,
    bytes: [0x50, 0x4B, 0x03, 0x04],
    description: 'ZIP Local File Header signature: "PK\\x03\\x04"',
  },
  ZIP_EOCD: {
    name: 'ZIP End of Central Directory',
    extension: '.zip',
    offset: -1, // Located at tail
    bytes: [0x50, 0x4B, 0x05, 0x06],
    description: 'ZIP End of Central Directory signature: "PK\\x05\\x06"',
  },
  PDF: {
    name: 'Portable Document Format (PDF)',
    extension: '.pdf',
    offset: 0,
    bytes: [0x25, 0x50, 0x44, 0x46],
    description: 'Standard PDF header: ASCII "%PDF"',
  },
  BMP: {
    name: 'Windows Bitmap (BMP)',
    extension: '.bmp',
    offset: 0,
    bytes: [0x42, 0x4D],
    description: 'Standard BMP header: ASCII "BM"',
  },
  WEBP: {
    name: 'Google WebP Image',
    extension: '.webp',
    offset: 0,
    bytes: [0x52, 0x49, 0x46, 0x46], // Starts with RIFF, bytes 8-11 are WEBP
    description: 'RIFF container with WEBP FourCC',
  },
  WAV: {
    name: 'Waveform Audio (WAV)',
    extension: '.wav',
    offset: 0,
    bytes: [0x52, 0x49, 0x46, 0x46], // RIFF + WAVE at 8
    description: 'RIFF container with WAVE FourCC',
  },
  MP3_ID3: {
    name: 'MP3 Audio with ID3v2',
    extension: '.mp3',
    offset: 0,
    bytes: [0x49, 0x44, 0x33],
    description: 'ID3v2 metadata tag header: "ID3"',
  },
  OGG: {
    name: 'Ogg Vorbis Audio',
    extension: '.ogg',
    offset: 0,
    bytes: [0x4F, 0x67, 0x67, 0x53],
    description: 'Ogg stream sync capture pattern: "OggS"',
  },
  FLAC: {
    name: 'Free Lossless Audio Codec (FLAC)',
    extension: '.flac',
    offset: 0,
    bytes: [0x66, 0x4C, 0x61, 0x43],
    description: 'FLAC stream marker: "fLaC"',
  },
  MP4: {
    name: 'MPEG-4 Part 14 Video (MP4)',
    extension: '.mp4',
    offset: 4,
    bytes: [0x66, 0x74, 0x79, 0x70],
    description: 'ISO Base Media File Format ftyp box signature: "ftyp"',
  },
  TIFF_II: {
    name: 'TIFF Image (Little Endian)',
    extension: '.tiff',
    offset: 0,
    bytes: [0x49, 0x49, 0x2A, 0x00],
    description: 'Intel byte-order TIFF header: "II*\\x00"',
  },
  ICO: {
    name: 'Windows Icon (ICO)',
    extension: '.ico',
    offset: 0,
    bytes: [0x00, 0x00, 0x01, 0x00],
    description: 'Windows Icon directory header: 00 00 01 00',
  },
  TAR: {
    name: 'POSIX tar Archive',
    extension: '.tar',
    offset: 257,
    bytes: [0x75, 0x73, 0x74, 0x61, 0x72],
    description: 'USTAR indicator at offset 257: "ustar"',
  },
};

/** Convert a byte array or buffer slice to uppercase hex string */
export function bytesToHex(bytes: Uint8Array, separator = ' '): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(separator);
}

/** Check if array matches expected bytes starting at offset */
export function matchesSignature(buffer: Uint8Array, signature: number[], offset = 0): boolean {
  if (buffer.length < offset + signature.length) return false;
  for (let i = 0; i < signature.length; i++) {
    if (buffer[offset + i] !== signature[i]) return false;
  }
  return true;
}

/** Find index of byte sequence within a buffer */
export function findByteSequence(buffer: Uint8Array, sequence: number[], startOffset = 0): number {
  const maxIdx = buffer.length - sequence.length;
  for (let i = startOffset; i <= maxIdx; i++) {
    let match = true;
    for (let j = 0; j < sequence.length; j++) {
      if (buffer[i + j] !== sequence[j]) {
        match = false;
        break;
      }
    }
    if (match) return i;
  }
  return -1;
}

/** Find last index of byte sequence within a buffer */
export function findLastByteSequence(buffer: Uint8Array, sequence: number[]): number {
  for (let i = buffer.length - sequence.length; i >= 0; i--) {
    let match = true;
    for (let j = 0; j < sequence.length; j++) {
      if (buffer[i + j] !== sequence[j]) {
        match = false;
        break;
      }
    }
    if (match) return i;
  }
  return -1;
}

/** Compute SHA-256 hash in browser using crypto.subtle */
export async function computeSha256(buffer: ArrayBuffer): Promise<string> {
  try {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return 'unavailable';
  }
}

/** Simple fast MD5-like string fingerprint for client visualization */
export function simpleFastHash(buffer: Uint8Array): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < buffer.length; i++) {
    hash ^= buffer[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
