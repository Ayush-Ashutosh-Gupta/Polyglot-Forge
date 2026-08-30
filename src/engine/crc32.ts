// Standard IEEE 802.3 CRC32 implementation for PNG chunks and binary validation

const CRC_TABLE = new Uint32Array(256);

for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) {
      c = 0xedb88320 ^ (c >>> 1);
    } else {
      c = c >>> 1;
    }
  }
  CRC_TABLE[n] = c >>> 0;
}

export function crc32(buffer: Uint8Array, offset = 0, length = buffer.length - offset): number {
  let c = 0xffffffff;
  for (let i = 0; i < length; i++) {
    c = CRC_TABLE[(c ^ buffer[offset + i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}
