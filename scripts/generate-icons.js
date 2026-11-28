const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const iconsDir = path.join(process.cwd(), 'public', 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

// 1. Create beautiful SVG icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c85a32"/>
      <stop offset="50%" stop-color="#9f3818"/>
      <stop offset="100%" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
  <!-- Background Rounded Shield -->
  <rect width="512" height="512" rx="110" fill="url(#bgGrad)"/>
  <rect x="16" y="16" width="480" height="480" rx="96" fill="none" stroke="url(#goldGrad)" stroke-width="6" stroke-opacity="0.4"/>
  
  <!-- ASI Temple / Monument Silhouette -->
  <!-- Dome Top -->
  <path d="M256 90 L290 155 L222 155 Z" fill="url(#goldGrad)"/>
  <circle cx="256" cy="80" r="10" fill="#fef3c7"/>
  <rect x="254" y="65" width="4" height="15" fill="#fef3c7"/>
  
  <!-- Temple Roof Tiers -->
  <path d="M180 180 Q256 145 332 180 L350 205 L162 205 Z" fill="#fef3c7"/>
  <path d="M140 225 Q256 195 372 225 L390 250 L122 250 Z" fill="url(#goldGrad)"/>
  
  <!-- Arch & Pillars -->
  <rect x="140" y="260" width="232" height="20" rx="4" fill="#fef3c7"/>
  <rect x="155" y="285" width="24" height="110" rx="6" fill="url(#goldGrad)"/>
  <rect x="205" y="285" width="22" height="110" rx="6" fill="url(#goldGrad)"/>
  <rect x="285" y="285" width="22" height="110" rx="6" fill="url(#goldGrad)"/>
  <rect x="333" y="285" width="24" height="110" rx="6" fill="url(#goldGrad)"/>
  
  <!-- Center Arch -->
  <path d="M232 395 L232 320 Q256 295 280 320 L280 395 Z" fill="#1c1917"/>
  <!-- Foundation Plinth -->
  <rect x="120" y="395" width="272" height="25" rx="6" fill="#fef3c7"/>
  <rect x="100" y="422" width="312" height="18" rx="6" fill="url(#goldGrad)"/>
  
  <!-- Telemetry signal pulses -->
  <path d="M380 120 A 40 40 0 0 1 420 160" fill="none" stroke="#34d399" stroke-width="8" stroke-linecap="round"/>
  <path d="M395 105 A 60 60 0 0 1 445 165" fill="none" stroke="#34d399" stroke-width="8" stroke-linecap="round" stroke-opacity="0.6"/>
</svg>`;

fs.writeFileSync(path.join(iconsDir, 'icon-512.svg'), svgContent, 'utf8');
fs.writeFileSync(path.join(iconsDir, 'icon-192.svg'), svgContent, 'utf8');

// Helper to write valid uncompressed PNG file
function generateBasicPng(width, height, r, g, b) {
  function crc32(buf) {
    let table = [];
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
      table[i] = c;
    }
    let crc = 0 ^ (-1);
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
    }
    return (crc ^ (-1)) >>> 0;
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const chunkData = Buffer.concat([typeBuf, data]);
    crcBuf.writeUInt32BE(crc32(chunkData), 0);
    return Buffer.concat([len, chunkData, crcBuf]);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const ihdrChunk = makeChunk('IHDR', ihdr);

  // Raw bitmap rows
  const rawData = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 3 + 1);
    rawData[rowOffset] = 0; // No filter
    for (let x = 0; x < width; x++) {
      const pOffset = rowOffset + 1 + x * 3;
      const grad = Math.min(1, Math.max(0, (x + y) / (width + height)));
      rawData[pOffset] = Math.round(r * (1 - grad * 0.3));
      rawData[pOffset + 1] = Math.round(g * (1 - grad * 0.3));
      rawData[pOffset + 2] = Math.round(b * (1 - grad * 0.3));
    }
  }

  const deflated = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', deflated);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const png192 = generateBasicPng(192, 192, 200, 90, 50);
const png512 = generateBasicPng(512, 512, 200, 90, 50);

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), png192);
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), png512);

console.log('✅ Icons created successfully in public/icons');
