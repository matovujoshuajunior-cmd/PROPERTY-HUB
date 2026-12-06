import { deflateSync } from 'node:zlib';

function crc32(buf) {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  let crc = 0xffffffff;
  for (const b of buf) crc = t[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

export function ogPng() {
  const W = 1200, H = 630;
  const px = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = x / W * 0.6 + y / H * 0.4;
      const i = (y * W + x) * 3;
      px[i] = Math.round(30 + t * 40);
      px[i + 1] = Math.round(27 + t * 140);
      px[i + 2] = Math.round(75 + t * 158);
    }
  }
  const rect = (x0, y0, w, h, c) => {
    for (let y = y0; y < y0 + h && y < H; y++) {
      for (let x = x0; x < x0 + w && x < W; x++) {
        const i = (y * W + x) * 3;
        px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
      }
    }
  };
  const towers = [[60,330,92],[176,250,112],[312,382,80],[416,292,120],[560,352,96],[684,214,132],[840,330,100],[966,392,86],[1076,272,116]];
  towers.forEach((t) => rect(t[0], t[1], t[2], H - t[1], [40, 44, 110]));
  rect(72, 120, 640, 16, [255, 255, 255]);
  rect(72, 164, 520, 16, [255, 255, 255]);
  rect(72, 214, 400, 9, [199, 210, 254]);
  rect(72, 392, 200, 60, [16, 185, 129]);
  rect(292, 392, 200, 60, [245, 158, 11]);
  rect(512, 392, 200, 60, [255, 255, 255]);
  const raw = Buffer.alloc(H * (W * 3 + 1));
  for (let y = 0; y < H; y++) {
    raw[y * (W * 3 + 1)] = 0;
    px.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// END og-image
