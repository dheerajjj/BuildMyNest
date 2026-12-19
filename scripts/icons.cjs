// Dependency-free PNG generation keeps installation icons reproducible.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type), length = Buffer.alloc(4), crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}
function makeIcon(size, maskable) {
  const data = Buffer.alloc((size * 4 + 1) * size);
  const scale = maskable ? .72 : 1;
  const segments = [
    [37, 147, 37, 80], [37, 80, 96, 35], [96, 35, 155, 80], [155, 80, 155, 147],
    [155, 147, 116, 147], [116, 147, 116, 98], [116, 98, 76, 98], [76, 98, 76, 147], [76, 147, 37, 147],
    [29, 76, 96, 24], [96, 24, 163, 76]
  ];
  function near(px, py, [x1, y1, x2, y2]) {
    const t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
    return (px - x1 - t * (x2 - x1)) ** 2 + (py - y1 - t * (y2 - y1)) ** 2 < 22;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const px = (x / size * 192 - 96) / scale + 96, py = (y / size * 192 - 96) / scale + 96;
    const ink = segments.some(s => near(px, py, s));
    const offset = y * (size * 4 + 1) + 1 + x * 4;
    data.set(ink ? [244, 223, 189, 255] : [36, 75, 64, 255], offset);
  }
  const header = Buffer.alloc(13); header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', zlib.deflateSync(data)), chunk('IEND', Buffer.alloc(0))]);
}
for (const [size, maskable] of [[192, false], [512, false], [512, true]]) {
  const name = `icon-${maskable ? 'maskable-' : ''}${size}.png`;
  fs.writeFileSync(path.join(__dirname, '../dist', name), makeIcon(size, maskable));
  console.log('Generated', name);
}
