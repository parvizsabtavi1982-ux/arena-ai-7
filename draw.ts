// Canvas2D painted textures for the shopping-cart short: flat 2D 1930s characters + in-world props.
import * as THREE from 'three';
export const INK = '#241726';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};
const fillInk = (g: CanvasRenderingContext2D, col: string, lw = 7) => { g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };

export type Who = 'goldman' | 'woman' | 'man' | 'grandma' | 'youngman' | 'youngwoman' | 'shopper' | 'shopper2' | 'kid';
type Look = {skin: string; top: string; bottom: string; hair: string; dress?: boolean; hat?: string; hatKind?: 'fedora' | 'cloche' | 'cap'; glasses?: boolean; bun?: boolean; bigArms?: boolean; tie?: string; scale?: number};
export const LOOKS: Record<Who, Look> = {
  goldman: {skin: '#f2c6a0', top: '#3d4a66', bottom: '#2c3449', hair: '#3a2a22', hat: '#5a4636', hatKind: 'fedora', glasses: true, tie: '#d0532f'},
  woman: {skin: '#f0c09a', top: '#d0532f', bottom: '#d0532f', hair: '#7a3b22', dress: true, hat: '#2f6f73', hatKind: 'cloche'},
  man: {skin: '#e6b08a', top: '#e9dcc0', bottom: '#4a4a58', hair: '#2a1f1a', bigArms: true, hat: '#4a4a58', hatKind: 'cap'},
  grandma: {skin: '#f2ccb0', top: '#8f6aa8', bottom: '#8f6aa8', hair: '#d9d6de', dress: true, bun: true, glasses: true, scale: 0.92},
  youngman: {skin: '#d9a07a', top: '#f2b234', bottom: '#384a6b', hair: '#2a1f1a', tie: '#2f6f73'},
  youngwoman: {skin: '#f5cfae', top: '#3f9a8c', bottom: '#3f9a8c', hair: '#e0a040', dress: true},
  shopper: {skin: '#f0c09a', top: '#5b7fb5', bottom: '#5b7fb5', hair: '#4a2a1e', dress: true, hat: '#d0532f', hatKind: 'cloche'},
  shopper2: {skin: '#c98d68', top: '#a8443a', bottom: '#3a3a48', hair: '#1e1612', hat: '#3a3a48', hatKind: 'fedora'},
  kid: {skin: '#f2c6a0', top: '#f2b234', bottom: '#4a6a9a', hair: '#7a4a2a', scale: 0.62},
};
export type Pose = {mouth?: boolean; smile?: 'big' | 'flat' | 'fake' | 'frown' | 'smirk'; basket?: 'heavy' | 'none'; arms?: 'down' | 'push' | 'cross' | 'up' | 'point'; sweat?: boolean; wink?: boolean; eyes?: 'side' | 'front' | 'closed'};

/** 256x512 canvas, feet at bottom centre. Character ~1.7 m when mapped to a 0.85 x 1.7 plane. */
export function drawPerson(who: Who, p: Pose = {}) {
  const c = cv(256, 512), g = c.getContext('2d')!, L = LOOKS[who];
  g.lineJoin = 'round'; g.lineCap = 'round';
  const cx = 128, s = L.scale ?? 1;
  g.translate(cx, 512); g.scale(s, s); g.translate(-cx, -512);
  // legs + shoes
  for (const dx of [-22, 22]) { rr(g, cx + dx - 13, 360, 26, 130, 8); fillInk(g, L.dress ? L.skin : L.bottom); rr(g, cx + dx - 18 + (dx > 0 ? 6 : -6), 480, 36, 20, 9); fillInk(g, INK, 4); }
  // body
  g.beginPath();
  if (L.dress) { g.moveTo(cx - 44, 205); g.lineTo(cx + 44, 205); g.lineTo(cx + 66, 400); g.quadraticCurveTo(cx, 414, cx - 66, 400); g.closePath(); }
  else { rr(g, cx - 48, 200, 96, 175, 26); }
  fillInk(g, L.top);
  if (!L.dress) { g.beginPath(); g.moveTo(cx, 205); g.lineTo(cx, 370); g.lineWidth = 4; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke(); }
  if (L.tie) { g.beginPath(); g.moveTo(cx - 9, 208); g.lineTo(cx + 9, 208); g.lineTo(cx + 6, 290); g.lineTo(cx, 302); g.lineTo(cx - 6, 290); g.closePath(); fillInk(g, L.tie, 4); }
  if (L.dress) { g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(cx - 40 + (i * 37) % 84, 230 + ((i * 53) % 160), 5, 0, 7); g.fill(); } }
  // arms
  const arm = (side: number, ang: number, len = 150) => {
    g.save(); g.translate(cx + side * 46, 214); g.rotate(ang * side);
    const w = L.bigArms ? 40 : 26; rr(g, -w / 2, 0, w, len, w / 2); fillInk(g, L.dress ? L.skin : L.top);
    g.beginPath(); g.arc(0, len, w * 0.48, 0, 7); fillInk(g, L.skin, 5); g.restore();
  };
  const a = p.arms ?? 'down';
  if (a === 'push') { arm(-1, -1.25, 120); arm(1, -1.25, 120); }
  else if (a === 'cross') { arm(-1, -0.9, 100); arm(1, -0.9, 100); }
  else if (a === 'up') { arm(-1, 2.6, 140); arm(1, 2.6, 140); }
  else if (a === 'point') { arm(-1, 0.15); arm(1, -1.6, 140); }
  else { arm(-1, 0.18); arm(1, p.basket === 'heavy' ? 0.02 : 0.18, p.basket === 'heavy' ? 175 : 150); }
  if (p.basket === 'heavy') { // wicker basket hanging low on the right hand
    const bx = cx + 58, by = 392; rr(g, bx - 34, by, 68, 52, 8); fillInk(g, '#c8914a', 5);
    g.strokeStyle = 'rgba(36,23,38,.5)'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(bx - 34 + i * 13.6, by); g.lineTo(bx - 34 + i * 13.6, by + 52); g.stroke(); }
    g.beginPath(); g.arc(bx, by, 30, Math.PI, 0); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    for (const [dx, col] of [[-20, '#e8483a'], [2, '#f2b234'], [20, '#5aa05a']] as [number, string][]) { g.beginPath(); g.arc(bx + dx, by - 4, 13, 0, 7); fillInk(g, col, 4); }
  }
  // neck + head
  rr(g, cx - 13, 176, 26, 34, 6); fillInk(g, L.skin, 5);
  g.beginPath(); g.ellipse(cx, 130, 56, 62, 0, 0, 7); fillInk(g, L.skin);
  // hair
  g.beginPath(); g.ellipse(cx, 92, 58, 34, 0, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(cx + 58, 112); g.quadraticCurveTo(cx, 84, cx - 58, 112); g.closePath(); fillInk(g, L.hair, 5);
  if (L.bun) { g.beginPath(); g.arc(cx, 58, 24, 0, 7); fillInk(g, L.hair, 5); }
  if (L.dress && !L.bun && !L.hat) { g.beginPath(); g.ellipse(cx - 52, 140, 16, 34, 0.2, 0, 7); fillInk(g, L.hair, 5); g.beginPath(); g.ellipse(cx + 52, 140, 16, 34, -0.2, 0, 7); fillInk(g, L.hair, 5); }
  // face
  const ex = p.eyes === 'side' ? 10 : 0;
  for (const d of [-20, 20]) {
    if (p.eyes === 'closed' || (p.wink && d > 0)) { g.beginPath(); g.moveTo(cx + d - 9, 126); g.quadraticCurveTo(cx + d, 133, cx + d + 9, 126); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
    else { g.beginPath(); g.ellipse(cx + d + ex, 126, 6.5, 9, 0, 0, 7); g.fillStyle = INK; g.fill(); }
  }
  if (L.glasses) for (const d of [-20, 20]) { g.beginPath(); g.arc(cx + d, 126, 15, 0, 7); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = 'rgba(230,110,90,.35)'; for (const d of [-32, 32]) { g.beginPath(); g.ellipse(cx + d, 150, 11, 7, 0, 0, 7); g.fill(); }
  g.lineWidth = 5; g.strokeStyle = INK;
  if (p.mouth) { g.beginPath(); g.ellipse(cx, 160, 13, 11, 0, 0, 7); g.fillStyle = '#6a1e24'; g.fill(); g.stroke(); }
  else {
    const sm = p.smile ?? 'flat'; g.beginPath();
    if (sm === 'big') { g.moveTo(cx - 22, 154); g.quadraticCurveTo(cx, 182, cx + 22, 154); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.stroke(); }
    else if (sm === 'fake') { g.moveTo(cx - 28, 156); g.quadraticCurveTo(cx, 172, cx + 28, 156); g.lineTo(cx - 28, 156); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(cx + i * 10, 157); g.lineTo(cx + i * 10, 166); } g.lineWidth = 2.5; g.stroke(); }
    else if (sm === 'frown') { g.moveTo(cx - 16, 166); g.quadraticCurveTo(cx, 154, cx + 16, 166); g.stroke(); }
    else if (sm === 'smirk') { g.moveTo(cx - 14, 160); g.quadraticCurveTo(cx + 6, 166, cx + 20, 152); g.stroke(); }
    else { g.moveTo(cx - 14, 160); g.lineTo(cx + 14, 160); g.stroke(); }
  }
  if (p.sweat) { g.beginPath(); g.moveTo(cx + 62, 92); g.quadraticCurveTo(cx + 76, 112, cx + 62, 118); g.quadraticCurveTo(cx + 50, 112, cx + 62, 92); fillInk(g, '#9fd8f0', 4); }
  // hats
  if (L.hat) {
    if (L.hatKind === 'fedora') { rr(g, cx - 78, 76, 156, 16, 8); fillInk(g, L.hat, 5); rr(g, cx - 46, 34, 92, 50, 16); fillInk(g, L.hat, 5); g.fillStyle = INK; g.fillRect(cx - 46, 68, 92, 10); }
    else if (L.hatKind === 'cloche') { g.beginPath(); g.ellipse(cx, 96, 64, 46, 0, Math.PI, 0); g.lineTo(cx + 70, 104); g.lineTo(cx - 70, 104); g.closePath(); fillInk(g, L.hat, 5); g.beginPath(); g.arc(cx + 34, 70, 10, 0, 7); fillInk(g, '#f2e3c0', 4); }
    else { g.beginPath(); g.ellipse(cx, 88, 58, 30, 0, Math.PI, 0); g.closePath(); fillInk(g, L.hat, 5); rr(g, cx - 4, 82, 74, 14, 7); fillInk(g, L.hat, 5); }
  }
  return tex(c);
}

/** in-world sign: text on a painted board */
export function drawSign(lines: string[], o: {w?: number; h?: number; bg?: string; fg?: string; font?: string; border?: string} = {}) {
  const w = o.w ?? 1024, h = o.h ?? 512, c = cv(w, h), g = c.getContext('2d')!;
  g.fillStyle = o.bg ?? '#f2e3c0'; g.fillRect(0, 0, w, h);
  g.lineWidth = 18; g.strokeStyle = o.border ?? INK; g.strokeRect(9, 9, w - 18, h - 18);
  g.fillStyle = o.fg ?? INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((t, i) => {
    let fs = (h * 0.72) / n; g.font = `${o.font ?? '900'} ${fs}px "Archivo Black", Anton, Impact, sans-serif`;
    while (g.measureText(t).width > w * 0.86) { fs *= 0.94; g.font = `${o.font ?? '900'} ${fs}px "Archivo Black", Anton, Impact, sans-serif`; }
    g.fillText(t, w / 2, (h / n) * (i + 0.5) + 4);
  });
  return tex(c);
}


export function drawCalendar(day: number) {
  const c = cv(256, 320), g = c.getContext('2d')!;
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#d0532f'; g.fillRect(0, 0, 256, 80);
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 246, 310);
  g.fillStyle = '#fff'; g.font = '900 48px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DAY', 128, 44);
  g.fillStyle = INK; g.font = '900 190px "Archivo Black", Impact, sans-serif'; g.fillText(String(day), 128, 210);
  return tex(c);
}
export function drawSky(top: string, bot: string) {
  const c = cv(16, 256), g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); return tex(c);
}
export function drawCoin() {
  const c = cv(128, 128), g = c.getContext('2d')!; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fillStyle = '#f2c23a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(64, 64, 42, 0, 7); g.lineWidth = 3; g.strokeStyle = '#b8821c'; g.stroke();
  g.fillStyle = '#b8821c'; g.font = '900 70px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 64, 68);
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 50, 3.5, 4.4); g.stroke(); return tex(c);
}
export function drawBulb() { // proper incandescent bulb, alpha cut-out
  const c = cv(256, 256), g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#ffd84a'; g.lineWidth = 10; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.42; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 108 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 118, 108 + Math.sin(a) * 118); g.stroke(); }
  g.beginPath(); g.moveTo(98, 150); g.bezierCurveTo(60, 120, 70, 36, 128, 30); g.bezierCurveTo(186, 36, 196, 120, 158, 150); g.lineTo(158, 176); g.lineTo(98, 176); g.closePath(); fillInk(g, '#ffe98a', 7);
  g.beginPath(); g.moveTo(112, 176); g.lineTo(116, 120); g.lineTo(128, 100); g.lineTo(140, 120); g.lineTo(144, 176); g.lineWidth = 4; g.strokeStyle = '#b2391f'; g.stroke();
  rr(g, 96, 176, 64, 18, 5); fillInk(g, '#9aa2ad', 6); rr(g, 100, 196, 56, 16, 5); fillInk(g, '#7b838e', 6); rr(g, 112, 214, 32, 12, 5); fillInk(g, INK, 4);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(100, 78, 9, 22, 0.4, 0, 7); g.fill(); return tex(c);
}

// ------------------------------------------------------------------ world painters (v2)
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const rep = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const mk = (w: number, h: number) => { const c = cv(w, h); return [c, c.getContext('2d')!] as const; };
const speck = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, s = 3, col = '36,23,38') => { for (let k = 0; k < n; k++) { g.fillStyle = `rgba(${col},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, s, s); } };
const FONT = '"Archivo Black", Impact, sans-serif';

export function drawTiles() { // cream / teal checker linoleum, bevelled, scuffed. 1 tile = 1 m, 4x4 checks
  const [c, g] = mk(512, 512), rnd = R(11);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const teal = (i + j) % 2 === 0; g.fillStyle = teal ? '#3b8884' : '#eadfc4'; g.fillRect(i * 128, j * 128, 128, 128);
    g.fillStyle = teal ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.35)'; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 5); g.fillRect(i * 128 + 4, j * 128 + 4, 5, 120);
    g.fillStyle = 'rgba(36,23,38,.18)'; g.fillRect(i * 128 + 4, j * 128 + 119, 120, 5); g.fillRect(i * 128 + 119, j * 128 + 4, 5, 120);
    g.fillStyle = `rgba(36,23,38,${rnd() * 0.07})`; g.fillRect(i * 128, j * 128, 128, 128);
  }
  g.strokeStyle = 'rgba(36,23,38,.5)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  speck(g, 512, 512, 1400, 0.09, rnd, 3);
  g.strokeStyle = 'rgba(36,23,38,.07)'; g.lineWidth = 6; for (let k = 0; k < 7; k++) { g.beginPath(); const x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y); g.lineTo(x + 70 + rnd() * 60, y + rnd() * 30 - 15); g.stroke(); }
  return rep(tex(c));
}
export function drawWallpaper(wm = 1.333) { // striped + damask paper over panelled wainscot, chair rail, crown. 256 px per metre, covers the full 3.6 m height
  const w = Math.round(256 * wm), h = 922, [c, g] = mk(w, h), rnd = R(5), wain = 256, top = h - wain;
  g.fillStyle = '#e8b56a'; g.fillRect(0, 0, w, h);
  const n = Math.max(2, Math.round(w / 40)), sw = w / n;
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#e0a85a' : '#eec47e'; g.fillRect(i * sw, 0, sw, top); }
  for (let i = 0; i < n; i += 2) for (let y = 70; y < top - 20; y += 52) { const x = i * sw + sw * 1.0, yy = y + (i % 4 ? 26 : 0);
    g.fillStyle = 'rgba(160,80,40,.35)'; g.beginPath(); g.moveTo(x, yy - 12); g.lineTo(x + 8, yy); g.lineTo(x, yy + 12); g.lineTo(x - 8, yy); g.closePath(); g.fill(); g.beginPath(); g.arc(x, yy, 3, 0, 7); g.fillStyle = 'rgba(255,240,200,.5)'; g.fill(); }
  speck(g, w, top, 500, 0.05, rnd, 4);
  const vg = g.createLinearGradient(0, 0, 0, top); vg.addColorStop(0, 'rgba(60,30,10,.28)'); vg.addColorStop(0.12, 'rgba(60,30,10,0)'); g.fillStyle = vg; g.fillRect(0, 0, w, top);
  // crown moulding
  g.fillStyle = '#f2e3c0'; g.fillRect(0, 0, w, 26); g.fillStyle = '#c9b48a'; g.fillRect(0, 26, w, 6); g.fillStyle = 'rgba(36,23,38,.3)'; g.fillRect(0, 32, w, 8);
  // wainscot panelling
  g.fillStyle = '#7a3b22'; g.fillRect(0, top, w, wain);
  const np = 2, pw = w / np;
  for (let i = 0; i < np; i++) { const x = i * pw + 14, y = top + 36, ww = pw - 28, hh = wain - 78;
    g.fillStyle = '#6a3019'; g.fillRect(x, y, ww, hh); g.fillStyle = '#8b4a2b'; g.fillRect(x + 8, y + 8, ww - 16, hh - 16);
    g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(x + 8, y + 8, ww - 16, 5); g.fillRect(x + 8, y + 8, 5, hh - 16); g.fillStyle = 'rgba(20,8,4,.3)'; g.fillRect(x + 8, y + hh - 13, ww - 16, 5); g.fillRect(x + ww - 13, y + 8, 5, hh - 16); }
  g.fillStyle = '#f2e3c0'; g.fillRect(0, top - 6, w, 22); g.fillStyle = '#d3bf92'; g.fillRect(0, top + 14, w, 5); g.fillStyle = 'rgba(36,23,38,.35)'; g.fillRect(0, top + 19, w, 8);
  g.fillStyle = '#4e2314'; g.fillRect(0, h - 26, w, 26); g.fillStyle = '#6a3019'; g.fillRect(0, h - 30, w, 5);
  return rep(tex(c));
}
export function drawWire() { // dark-outlined light wire grid, transparent
  const [c, g] = mk(256, 256); const N = 6, st = 256 / N;
  for (const [col, lw] of [['rgba(36,23,38,.9)', 16], ['#eef3f8', 8]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = lw; for (let i = 0; i < N; i++) { const p = i * st + st / 2; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 256); g.moveTo(0, p); g.lineTo(256, p); g.stroke(); } }
  return rep(tex(c));
}
export function drawAwning() { // canvas stripes with folds and stitching
  const [c, g] = mk(512, 128);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#f4e8c8' : '#c8432a'; g.fillRect(i * 32, 0, 32, 128); g.fillStyle = 'rgba(36,23,38,.18)'; g.fillRect(i * 32, 0, 3, 128); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(i * 32 + 14, 0, 6, 128); }
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(36,23,38,.28)'); gr.addColorStop(0.35, 'rgba(36,23,38,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
  return tex(c);
}
export function drawValance() { // scalloped awning skirt, alpha cut-out
  const [c, g] = mk(512, 64); g.lineJoin = 'round';
  for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 32, 34); g.arc(i * 32 + 16, 34, 16, 0, Math.PI); g.closePath(); g.fillStyle = i % 2 ? '#f4e8c8' : '#c8432a'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = 'rgba(36,23,38,.25)'; g.fillRect(0, 0, 512, 5); return tex(c);
}
export function drawWood(base: string, o: {planks?: number; vertical?: boolean; seed?: number; dark?: number; knots?: boolean} = {}) {
  const [c, g] = mk(256, 256), rnd = R(o.seed ?? 3), np = o.planks ?? 4, ph = 256 / np;
  g.save(); if (o.vertical) { g.translate(256, 0); g.rotate(Math.PI / 2); }
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let p = 0; p < np; p++) { const y0 = p * ph;
    g.fillStyle = `rgba(${rnd() < 0.5 ? '255,235,200' : '30,12,4'},${0.05 + rnd() * 0.1})`; g.fillRect(0, y0, 256, ph);
    g.lineWidth = 1.6; for (let k = 0; k < 9; k++) { const y = y0 + 4 + rnd() * (ph - 8); g.strokeStyle = `rgba(40,18,6,${0.10 + rnd() * (o.dark ?? 0.16)})`; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(70, y + (rnd() - 0.5) * 6, 160, y + (rnd() - 0.5) * 6, 256, y + (rnd() - 0.5) * 3); g.stroke(); }
    if (o.knots !== false && rnd() < 0.6) { const kx = rnd() * 256, ky = y0 + ph * (0.3 + rnd() * 0.4); g.strokeStyle = 'rgba(40,18,6,.3)'; g.lineWidth = 2; for (let r = 3; r < 10; r += 3) { g.beginPath(); g.ellipse(kx, ky, r * 1.8, r * 0.8, 0, 0, 7); g.stroke(); } }
    g.fillStyle = 'rgba(30,12,4,.55)'; g.fillRect(0, y0, 256, 2.5); g.fillStyle = 'rgba(255,230,190,.14)'; g.fillRect(0, y0 + 2.5, 256, 2);
  }
  g.restore(); return rep(tex(c));
}
export function drawBrick(base = '#b9552f', mortar = '#d8c9a8') { // 1 m tile, 4 x 10 bricks
  const [c, g] = mk(256, 256), rnd = R(9); g.fillStyle = mortar; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 10; r++) for (let i = -1; i < 4; i++) {
    const x = i * 64 + (r % 2 ? 32 : 0), y = r * 25.6, col = new THREE.Color(base).offsetHSL((rnd() - 0.5) * 0.02, 0, (rnd() - 0.5) * 0.09);
    g.fillStyle = '#' + col.getHexString(); g.fillRect(x + 2, y + 2, 60, 21.6);
    g.fillStyle = 'rgba(255,230,200,.16)'; g.fillRect(x + 2, y + 2, 60, 3); g.fillStyle = 'rgba(30,10,5,.22)'; g.fillRect(x + 2, y + 19, 60, 4);
  }
  speck(g, 256, 256, 500, 0.12, rnd, 3); return rep(tex(c));
}
export function drawMatcap(kind: 'chrome' | 'brass') {
  const [c, g] = mk(256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (kind === 'chrome') { [[0, '#a9d6f5'], [0.30, '#e8f6ff'], [0.46, '#ffffff'], [0.5, '#242c38'], [0.58, '#5c6c7c'], [0.8, '#c9b8a0'], [1, '#f0e2c6']].forEach(([o, col]) => gr.addColorStop(o as number, col as string)); }
  else { [[0, '#fff2b8'], [0.35, '#e9bd4a'], [0.5, '#7a4a10'], [0.7, '#c8932c'], [1, '#f4d27a']].forEach(([o, col]) => gr.addColorStop(o as number, col as string)); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const hl = g.createRadialGradient(92, 84, 2, 92, 84, 52); hl.addColorStop(0, 'rgba(255,255,255,.95)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.fillRect(0, 0, 256, 256);
  const rim = g.createRadialGradient(128, 128, 90, 128, 128, 128); rim.addColorStop(0, 'rgba(36,23,38,0)'); rim.addColorStop(1, 'rgba(36,23,38,.55)'); g.fillStyle = rim; g.fillRect(0, 0, 256, 256);
  return tex(c);
}
export function drawTin() { // pressed-tin ceiling, 1 tile = 1 m
  const [c, g] = mk(256, 256); g.fillStyle = '#eadbb2'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64;
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, 54, 54); g.strokeStyle = 'rgba(90,60,30,.35)'; g.strokeRect(x + 8, y + 8, 54, 54);
    g.beginPath(); g.arc(x + 32, y + 32, 14, 0, 7); g.strokeStyle = 'rgba(90,60,30,.4)'; g.stroke(); g.beginPath(); g.arc(x + 32, y + 32, 3, 0, 7); g.fillStyle = 'rgba(90,60,30,.4)'; g.fill(); }
  return rep(tex(c));
}
export function drawAsphalt(base = '#5c5e6c') { const [c, g] = mk(256, 256), rnd = R(21); g.fillStyle = base; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 1800, 0.22, rnd, 2, '255,255,255'); speck(g, 256, 256, 900, 0.3, rnd, 3);
  g.strokeStyle = 'rgba(20,12,24,.4)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); let x = rnd() * 256, y = rnd() * 256; g.moveTo(x, y); for (let s = 0; s < 5; s++) { x += rnd() * 40 - 10; y += rnd() * 40 - 10; g.lineTo(x, y); } g.stroke(); } return rep(tex(c)); }
export function drawSidewalk(base = '#b9b3a8') { const [c, g] = mk(256, 256), rnd = R(33); g.fillStyle = base; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 1200, 0.2, rnd, 2, '255,255,255'); speck(g, 256, 256, 700, 0.18, rnd, 3);
  g.strokeStyle = 'rgba(36,23,38,.55)'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.lineWidth = 2; g.stroke(); return rep(tex(c)); }
export function drawBurlap() { const [c, g] = mk(128, 128), rnd = R(4); g.fillStyle = '#d6b98a'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) { g.fillStyle = 'rgba(90,60,30,.16)'; g.fillRect(i, 0, 1.6, 128); g.fillRect(0, i, 128, 1.6); } speck(g, 128, 128, 300, 0.2, rnd, 2);
  g.fillStyle = 'rgba(90,40,30,.75)'; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.fillText('FLOUR', 64, 66); g.font = `900 14px ${FONT}`; g.fillText('50 LBS', 64, 88); return tex(c); }
export function drawCanLabel() { // light label art; multiplied by per-instance tint
  const [c, g] = mk(256, 128), rnd = R(8); g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#c8c2b4'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 114, 256, 14); g.fillStyle = INK; g.fillRect(0, 14, 256, 3); g.fillRect(0, 111, 256, 3);
  g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, 256, 3);
  for (let i = 0; i < 2; i++) { const cx = 32 + i * 128; g.beginPath(); g.ellipse(cx, 64, 40, 34, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#9a1f12'; g.font = `900 26px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['PEAS', 'SOUP', 'BEAN', 'PEAR'][Math.floor(rnd() * 4)], cx, 66); }
  g.fillStyle = 'rgba(36,23,38,.55)'; for (let i = 0; i < 6; i++) g.fillRect(70 + (i % 3) * 8 + Math.floor(i / 3) * 128 - 70 * 0, 28, 0, 0);
  return tex(c);
}
export function drawBoxLabel() {
  const [c, g] = mk(128, 192), rnd = R(2); g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, 128, 192); g.fillStyle = '#d9d2c0'; g.fillRect(0, 0, 128, 40); g.fillRect(0, 168, 128, 24);
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 120, 184);
  g.beginPath(); g.arc(64, 98, 34, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#b2391f'; g.font = `900 38px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 64, 100);
  g.fillStyle = INK; g.font = `900 22px ${FONT}`; g.fillText(['OATS', 'SOAP', 'RICE', 'TEA'][Math.floor(rnd() * 4)], 64, 22); g.fillRect(24, 148, 80, 6); g.fillRect(36, 160, 56, 5);
  return tex(c);
}
export function drawCrate() { const t = drawWood('#c79a5c', {planks: 3, seed: 14}); return t; }
export function drawPrices() { // atlas of 4 shelf price cards
  const [c, g] = mk(512, 96); const L = ['5¢', '10¢', '2/25¢', '19¢'];
  L.forEach((t, i) => { const x = i * 128; g.fillStyle = '#fbf3e0'; g.fillRect(x + 3, 3, 122, 90); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(x + 3, 3, 122, 90); g.fillStyle = '#b2391f'; g.fillRect(x + 8, 8, 112, 14);
    g.fillStyle = INK; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 64, 60); }); return tex(c);
}
export function drawPlaque(lines: [string, number, string?][], o: {w?: number; h?: number; bg?: string; border?: string; inner?: string; pad?: number; rivets?: boolean} = {}) {
  const w = o.w ?? 1024, h = o.h ?? 512, [c, g] = mk(w, h); g.fillStyle = o.bg ?? '#f2e3c0'; g.fillRect(0, 0, w, h);
  const bw = Math.min(w, h) * 0.05; g.lineWidth = bw; g.strokeStyle = o.border ?? INK; g.strokeRect(bw / 2, bw / 2, w - bw, h - bw);
  if (o.inner) { g.lineWidth = bw * 0.35; g.strokeStyle = o.inner; g.strokeRect(bw * 1.5, bw * 1.5, w - bw * 3, h - bw * 3); }
  if (o.rivets) { g.fillStyle = o.border ?? INK; for (const [x, y] of [[bw * 2.2, bw * 2.2], [w - bw * 2.2, bw * 2.2], [bw * 2.2, h - bw * 2.2], [w - bw * 2.2, h - bw * 2.2]]) { g.beginPath(); g.arc(x, y, bw * 0.4, 0, 7); g.fill(); } }
  const tot = lines.reduce((a, l) => a + l[1], 0); let y = h * 0.08; const H = h * 0.84; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, wt, col] of lines) { const lh = (H * wt) / tot; let fs = lh * 0.86; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(t).width > w * 0.82 && fs > 6) { fs *= 0.95; g.font = `900 ${fs}px ${FONT}`; } g.fillStyle = col ?? INK; g.fillText(t, w / 2, y + lh / 2 + 2); y += lh; }
  return tex(c);
}
export function drawChalk() { const [c, g] = mk(512, 384), rnd = R(6); g.fillStyle = '#2d4036'; g.fillRect(0, 0, 512, 384); speck(g, 512, 384, 900, 0.1, rnd, 5, '255,255,255');
  g.lineWidth = 18; g.strokeStyle = '#8a5a30'; g.strokeRect(9, 9, 494, 366); g.fillStyle = '#f4f1e6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 52px ${FONT}`; g.fillText("TODAY'S SPECIALS", 256, 62); g.font = `900 40px ${FONT}`; g.textAlign = 'left';
  [['EGGS', '18¢ DOZ'], ['MILK', '10¢ QT'], ['BREAD', '8¢ LOAF'], ['COFFEE', '25¢ LB']].forEach(([a, b], i) => { g.fillText(a, 50, 140 + i * 62); g.textAlign = 'right'; g.fillText(b, 462, 140 + i * 62); g.textAlign = 'left'; });
  g.strokeStyle = 'rgba(244,241,230,.5)'; g.lineWidth = 3; g.setLineDash([4, 8]); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(200, 150 + i * 62); g.lineTo(300, 150 + i * 62); g.stroke(); } return tex(c); }
export function drawDay() { // daylight seen through a window: sky, sun glow, hazy street buildings
  const [c, g] = mk(256, 256), rnd = R(15), sk = g.createLinearGradient(0, 0, 0, 256); sk.addColorStop(0, '#8cc4ee'); sk.addColorStop(0.6, '#d8ecf4'); sk.addColorStop(1, '#fff4d4'); g.fillStyle = sk; g.fillRect(0, 0, 256, 256);
  const sun = g.createRadialGradient(190, 60, 4, 190, 60, 90); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = sun; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { const x = rnd() * 256, y = 40 + rnd() * 70; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 14, y + (k % 2) * 4, 22, 11, 0, 0, 7); g.fill(); } }
  let x = 0; while (x < 256) { const w = 28 + rnd() * 36, h = 60 + rnd() * 70; g.fillStyle = `rgba(${150 + rnd() * 40},${120 + rnd() * 30},${105 + rnd() * 30},.9)`; g.fillRect(x, 256 - h - 18, w, h + 18);
    g.fillStyle = 'rgba(255,240,200,.5)'; for (let wy = 256 - h - 6; wy < 232; wy += 16) for (let wx = x + 5; wx < x + w - 8; wx += 12) g.fillRect(wx, wy, 6, 8); x += w; }
  g.fillStyle = '#9a9488'; g.fillRect(0, 238, 256, 18); return tex(c);
}
export function drawDisplay() { // painted shop-window display seen from the street: gold arch lettering, can pyramids, produce
  const [c, g] = mk(256, 208); g.lineJoin = 'round'; g.fillStyle = '#6b4a30'; g.fillRect(0, 0, 256, 208);
  const wl = g.createLinearGradient(0, 0, 0, 208); wl.addColorStop(0, '#a07040'); wl.addColorStop(1, '#4a2e1c'); g.fillStyle = wl; g.fillRect(0, 0, 256, 208);
  g.fillStyle = '#d8a860'; g.fillRect(0, 140, 256, 8); g.fillStyle = '#3a2416'; g.fillRect(0, 148, 256, 60);
  const cans = ['#d0532f', '#f2b234', '#3f8a86', '#b2391f', '#5b7fb5'];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) { const x = 30 + r * 12 + i * 24, y = 138 - r * 22; g.beginPath(); g.rect(x, y - 22, 22, 22); g.fillStyle = cans[(i + r) % 5]; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 3, y - 14, 16, 7); }
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(150 + (i % 5) * 18 + (i > 4 ? 9 : 0), 126 - Math.floor(i / 5) * 16, 10, 0, 7); g.fillStyle = i % 3 ? '#e8483a' : '#f2a02a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = '#f2e3c0'; g.fillRect(172, 150, 70, 30); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(172, 150, 70, 30); g.fillStyle = '#b2391f'; g.font = `900 18px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SALE 5¢', 207, 166);
  g.fillStyle = '#f2d27a'; g.font = `900 22px ${FONT}`; g.fillText('FRESH FRUITS', 128, 24); g.font = `900 16px ${FONT}`; g.fillText('& VEGETABLES', 128, 46); g.strokeStyle = '#f2d27a'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 60); g.lineTo(236, 60); g.stroke();
  const rf = g.createLinearGradient(0, 0, 256, 208); rf.addColorStop(0.3, 'rgba(255,255,255,0)'); rf.addColorStop(0.45, 'rgba(255,255,255,.22)'); rf.addColorStop(0.55, 'rgba(255,255,255,0)'); g.fillStyle = rf; g.fillRect(0, 0, 256, 208); return tex(c);
}
export function drawSkyBack() { const [c, g] = mk(512, 256), rnd = R(19), sk = g.createLinearGradient(0, 0, 0, 256); sk.addColorStop(0, '#76a8dc'); sk.addColorStop(0.55, '#f3d29a'); sk.addColorStop(1, '#f6b878'); g.fillStyle = sk; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,245,225,.8)'; for (let i = 0; i < 8; i++) { const x = rnd() * 512, y = 40 + rnd() * 100; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 18, y + (k % 2) * 5, 34, 10, 0, 0, 7); g.fill(); } }
  let x = 0; while (x < 512) { const w = 24 + rnd() * 40, h = 20 + rnd() * 55; g.fillStyle = 'rgba(170,110,90,.55)'; g.fillRect(x, 256 - h, w, h); x += w + 2; } return tex(c); }
export function drawPegboard() { const [c, g] = mk(512, 256), rnd = R(12); g.fillStyle = '#b08850'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(40,20,8,.55)'; for (let x = 8; x < 512; x += 16) for (let y = 8; y < 256; y += 16) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
  g.lineJoin = g.lineCap = 'round'; const tool = (f: () => void) => { f(); };
  tool(() => { g.save(); g.translate(60, 40); g.rotate(-0.2); rr(g, -4, 0, 10, 80, 3); fillInk(g, '#d8b070', 4); rr(g, -22, -14, 46, 20, 4); fillInk(g, '#9aa2ad', 4); g.restore(); });
  tool(() => { g.beginPath(); g.moveTo(130, 30); g.lineTo(250, 40); g.lineTo(250, 66); g.lineTo(130, 52); g.closePath(); fillInk(g, '#c9d1da', 4); rr(g, 104, 34, 30, 24, 8); fillInk(g, '#a8683a', 4); });
  tool(() => { for (const d of [0, 1]) { g.save(); g.translate(300 + d * 30, 30); g.rotate(d ? 0.1 : -0.1); rr(g, -7, 0, 14, 90, 6); fillInk(g, d ? '#d0532f' : '#2f6f73', 4); g.restore(); } });
  tool(() => { g.beginPath(); g.arc(400, 80, 34, 0, 7); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#c9d1da'; g.stroke(); g.beginPath(); g.arc(400, 80, 34, 0, 7); g.lineWidth = 0; });
  tool(() => { g.save(); g.translate(470, 30); g.rotate(0.15); rr(g, -6, 0, 12, 100, 4); fillInk(g, '#9aa2ad', 4); g.beginPath(); g.arc(0, 4, 14, 0, 7); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); });
  tool(() => { g.fillStyle = 'rgba(36,23,38,.18)'; for (const [x, y, w, h] of [[40, 22, 60, 110], [128, 24, 130, 40], [282, 24, 60, 110], [364, 40, 76, 80], [446, 24, 44, 130]]) rr(g, x + 5, y + 6, w, h, 8), g.fill(); });
  speck(g, 512, 256, 300, 0.1, rnd, 3); return tex(c); }
export function drawRegister() { const [c, g] = mk(256, 192); g.fillStyle = '#d9a84a'; g.fillRect(0, 0, 256, 192);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(24 + i * 29, 38 + r * 38, 11, 0, 7); g.fillStyle = (i + r) % 5 === 0 ? '#b2391f' : '#f6f1e4'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.font = `900 12px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String((i + r * 3) % 10), 24 + i * 29, 39 + r * 38); }
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 184); return tex(c); }
export function drawTag() { const [c, g] = mk(256, 96); g.fillStyle = '#1c1a22'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#f6f1e4'; for (let i = 0; i < 3; i++) { g.fillRect(14 + i * 80, 14, 66, 68); g.fillStyle = INK; g.font = `900 52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['1', '9', '8'][i], 47 + i * 80, 52); g.fillStyle = '#f6f1e4'; }
  g.lineWidth = 8; g.strokeStyle = '#8a5a14'; g.strokeRect(4, 4, 248, 88); return tex(c); }
export function drawDial() { const [c, g] = mk(128, 128); g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); }
  g.fillStyle = '#b2391f'; g.beginPath(); g.moveTo(64, 64); g.lineTo(100, 40); g.lineTo(66, 58); g.closePath(); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(64, 64, 5, 0, 7); g.fill(); return tex(c); }
export function drawClock() { const [c, g] = mk(128, 128); g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 + Math.cos(a) * 55, 64 + Math.sin(a) * 55); g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(88, 74); g.stroke(); return tex(c); }
export function drawBarrelEnd() { const [c, g] = mk(128, 128); g.fillStyle = '#b8864e'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(40,18,6,.4)'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 18, 0); g.lineTo(i * 18, 128); g.stroke(); } return tex(c); }
export function drawCar() { const [c, g] = mk(8, 8); g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); return tex(c); }
export function drawInterior() { // dim warm store interior seen through the shop door glass
  const [c, g] = mk(256, 256), rnd = R(40), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5a3a24'); gr.addColorStop(1, '#8a5a30'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let l = 0; l < 4; l++) { g.fillStyle = '#3a2416'; g.fillRect(0, 60 + l * 50, 256, 5); for (let i = 0; i < 14; i++) { g.fillStyle = ['#d0532f', '#f2b234', '#3f8a86', '#e9dcc0', '#5b7fb5'][Math.floor(rnd() * 5)]; g.fillRect(i * 19 + 2, 60 + l * 50 - 24, 15, 24); } }
  for (const x of [60, 196]) { const lg = g.createRadialGradient(x, 30, 2, x, 30, 70); lg.addColorStop(0, 'rgba(255,230,160,.95)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(0, 0, 256, 140); }
  g.fillStyle = '#3b8884'; g.fillRect(0, 232, 256, 24); const rf = g.createLinearGradient(0, 0, 256, 256); rf.addColorStop(0.35, 'rgba(255,255,255,0)'); rf.addColorStop(0.5, 'rgba(255,255,255,.2)'); rf.addColorStop(0.6, 'rgba(255,255,255,0)'); g.fillStyle = rf; g.fillRect(0, 0, 256, 256); return tex(c);
}

// ------------------------------------------------------------------ DESERT / NIGHT kit (kits/desert, the tracker story)
/** Arabic canvas text: set g.direction = 'rtl' and use this stack (Chrome shapes Arabic; kits/desert loads Noto Sans Arabic) */
export const AR_FONT = '"Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif';
const wrapR = (g: CanvasRenderingContext2D, x: number, y: number, r: number, w: number, h: number, paint: (x: number, y: number) => void) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) if (x + ox > -r && x + ox < w + r && y + oy > -r && y + oy < h + r) paint(x + ox, y + oy); };
const blobP = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number, rnd: () => number, n = 10, jit = 0.4) => {
  const pts: [number, number][] = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = r * (1 - jit / 2 + rnd() * jit); pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  g.beginPath(); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) g.moveTo((pts[n - 1][0] + p[0]) / 2, (pts[n - 1][1] + p[1]) / 2); g.quadraticCurveTo(p[0], p[1], m[0], m[1]); } g.closePath(); };
/** desert sand, 1 tile ~ 4 m: soft patches + seamless wind ripples (light crest over a warm shadow line) + grain */
export function drawSand(base = '#e2bb82', o: {ripples?: number; seed?: number} = {}) {
  const [c, g] = mk(512, 512), rnd = R(o.seed ?? 23), n = o.ripples ?? 12;
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 22; k++) { const x = rnd() * 512, y = rnd() * 512, r = 40 + rnd() * 100, dark = rnd() < 0.5;
    wrapR(g, x, y, r, 512, 512, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, dark ? 'rgba(160,100,50,.13)' : 'rgba(255,242,214,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r); }); }
  // ripples: broken, uneven wind ripples (seamless in x): a soft warm shadow under a thin light crest, faded at both ends
  for (let i = 0; i < n; i++) { const y0 = (i + 0.2 + rnd() * 0.6) * 512 / n, a = 3 + rnd() * 5, p1 = 1 + Math.floor(rnd() * 2), p2 = 2 + Math.floor(rnd() * 3), ph = rnd() * 6.28;
    const yAt = (x: number) => y0 + a * Math.sin((x / 512) * 6.2832 * p1 + ph) + a * 0.45 * Math.sin((x / 512) * 6.2832 * p2 + ph * 2);
    for (let sgm = 0; sgm < 3; sgm++) { const x0 = rnd() * 512, len = 90 + rnd() * 200;
      for (const [dy, lw, col] of [[3, 7, '150,92,44,.13'], [-0.5, 2.2, '255,246,226,.26']] as [number, number, string][]) {
        for (let x = x0; x < x0 + len; x += 8) { const u = (x - x0) / len, f = Math.sin(Math.PI * u); const xa = x % 512, xb = xa + 8;
          g.beginPath(); g.moveTo(xa, yAt(xa) + dy); g.lineTo(xb, yAt(xb) + dy); g.lineWidth = lw * (0.4 + 0.6 * f); g.strokeStyle = `rgba(${col.split(',').slice(0, 3).join(',')},${(+col.split(',')[3] * f).toFixed(3)})`; g.stroke(); } } } }
  speck(g, 512, 512, 2400, 0.16, rnd, 2, '120,70,30'); speck(g, 512, 512, 1300, 0.22, rnd, 2, '255,250,236');
  return rep(tex(c));
}
/** compacted dirt track (u across the track, v along it): darker sand, two worn ruts, pebbles, soft edges (alpha) */
export function drawTrackBed() {
  const [c, g] = mk(256, 256), rnd = R(61);
  for (let x = 0; x < 256; x++) { const u = x / 255, a = Math.min(1, Math.min(u, 1 - u) / 0.18); const rut = Math.exp(-(((u - 0.27) / 0.07) ** 2)) + Math.exp(-(((u - 0.73) / 0.07) ** 2));
    g.fillStyle = `rgba(${Math.round(196 - rut * 22)},${Math.round(150 - rut * 20)},${Math.round(100 - rut * 14)},${(0.5 * a * a).toFixed(3)})`; g.fillRect(x, 0, 1, 256); }
  for (let k = 0; k < 60; k++) { const x = 30 + rnd() * 196, y = rnd() * 256; g.fillStyle = `rgba(${rnd() < 0.6 ? '120,90,70' : '226,204,170'},${0.2 + rnd() * 0.25})`; g.beginPath(); g.ellipse(x, y, 1.5 + rnd() * 2.5, 1 + rnd() * 1.5, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(110,64,30,.12)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const x = 40 + rnd() * 176; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 10, 256); g.stroke(); }
  return rep(tex(c));
}
/** tyre imprint band (u across, v along; repeat v): soft dark band, chevron tread blocks, pushed-up light rims */
export function drawTread() {
  const [c, g] = mk(128, 256);
  g.fillStyle = 'rgba(100,58,28,.5)'; g.fillRect(10, 0, 108, 256); g.fillStyle = 'rgba(90,52,26,.28)'; g.fillRect(4, 0, 6, 256); g.fillRect(118, 0, 6, 256);
  g.fillStyle = 'rgba(255,240,210,.55)'; g.fillRect(0, 0, 4, 256); g.fillRect(124, 0, 4, 256);
  g.fillStyle = 'rgba(48,26,14,.92)';
  for (let k = 0; k < 4; k++) { const y = k * 64; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64, y + 8); g.lineTo(64 + s * 52, y + 30); g.lineTo(64 + s * 52, y + 46); g.lineTo(64, y + 24); g.closePath(); g.fill(); } }
  g.fillStyle = 'rgba(48,26,14,.6)'; for (let k = 0; k < 4; k++) g.fillRect(57, k * 64 + 42, 14, 14);
  return rep(tex(c));
}
/** patterned shoe sole imprint (right foot, toe = top of the texture), zig-zag tread; mirror for the left foot */
export function drawShoePrint() {
  const [c, g] = mk(128, 320); g.lineJoin = 'round';
  const sole = () => { g.beginPath(); g.moveTo(58, 12); g.bezierCurveTo(106, 10, 118, 78, 112, 128); g.bezierCurveTo(108, 168, 92, 186, 90, 212); g.bezierCurveTo(90, 250, 106, 302, 66, 308); g.bezierCurveTo(26, 308, 32, 250, 36, 212); g.bezierCurveTo(36, 186, 16, 162, 14, 118); g.bezierCurveTo(12, 64, 18, 14, 58, 12); g.closePath(); };
  g.save(); g.translate(-3, -4); sole(); g.lineWidth = 8; g.strokeStyle = 'rgba(255,238,205,.5)'; g.stroke(); g.restore();
  sole(); g.fillStyle = 'rgba(96,56,28,.72)'; g.fill();
  g.save(); sole(); g.clip(); g.strokeStyle = 'rgba(42,20,10,.95)'; g.lineWidth = 7; g.lineJoin = 'miter';
  for (let y = 30; y < 304; y += 21) { if (y > 186 && y < 216) continue; g.beginPath(); for (let x = -8; x <= 136; x += 16) g.lineTo(x, y + ((x + 8) / 16 % 2 ? 8 : -8)); g.stroke(); }
  g.restore(); sole(); g.lineWidth = 5; g.strokeStyle = 'rgba(40,20,10,.9)'; g.stroke();
  return tex(c);
}
/** bare-foot imprint (right foot, toe = top): heel, outer edge, ball, five toes */
export function drawBareFoot() {
  const [c, g] = mk(128, 320), sh = (f: () => void) => { g.beginPath(); f(); g.fillStyle = 'rgba(96,56,28,.75)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(42,20,10,.9)'; g.stroke(); };
  sh(() => g.ellipse(72, 262, 30, 42, 0.05, 0, 7));
  sh(() => { g.moveTo(88, 232); g.bezierCurveTo(104, 192, 108, 152, 102, 120); g.lineTo(84, 122); g.bezierCurveTo(88, 160, 82, 200, 68, 230); g.closePath(); });
  sh(() => g.ellipse(66, 104, 42, 30, -0.12, 0, 7));
  for (const [x, y, r] of [[34, 52, 15], [57, 40, 11], [76, 43, 10], [92, 53, 9], [106, 68, 8]]) sh(() => g.arc(x, y, r, 0, 7));
  return tex(c);
}
/** soft radial glow (white, alpha) for lamp halos / sprites */
export function drawGlow(core = 0.12) {
  const [c, g] = mk(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(core, 'rgba(255,255,255,.75)'); gr.addColorStop(0.45, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c);
}
/** light cone: alpha strong at the source (v = 1, top) fading to the far end, soft at the u edges */
export function drawBeam() {
  const [c, g] = mk(64, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x += 4) { const v = 1 - y / 255, a = Math.pow(1 - v, 1.6) * (0.55 + 0.45 * Math.sin(Math.PI * x / 64)); g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.fillRect(x, y, 4, 1); }
  return tex(c);
}
/** night sky band for a sky cylinder (wraps in u): navy -> blue -> lighter horizon with a faint warm haze, stars, a few sparkles */
export function drawNightSky(o: {top?: string; mid?: string; hor?: string; haze?: string; seed?: number} = {}) {
  const [c, g] = mk(2048, 512), rnd = R(o.seed ?? 77), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, o.top ?? '#0e1638'); gr.addColorStop(0.5, o.mid ?? '#1d3568'); gr.addColorStop(0.84, o.hor ?? '#3f5f94'); gr.addColorStop(1, o.hor ?? '#3f5f94');
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  const hz = g.createLinearGradient(0, 360, 0, 512); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.75, o.haze ?? 'rgba(226,150,112,.3)'); hz.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hz; g.fillRect(0, 360, 2048, 152);
  for (let i = 0; i < 70; i++) { const x = i * 30 + rnd() * 20, y = 60 + (x / 2048) * 180 + (rnd() - 0.5) * 90; const r = 30 + rnd() * 50; const mw = g.createRadialGradient(x, y, 0, x, y, r); mw.addColorStop(0, 'rgba(170,190,240,.07)'); mw.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = mw; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 900; i++) { const x = rnd() * 2048, y = Math.pow(rnd(), 1.5) * 430, r = rnd() < 0.06 ? 1.3 : rnd() < 0.3 ? 0.9 : 0.6; g.fillStyle = `rgba(255,${235 + Math.floor(rnd() * 20)},${205 + Math.floor(rnd() * 50)},${(0.3 + rnd() * 0.6).toFixed(2)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const x = rnd() * 2048, y = 20 + rnd() * 250; g.strokeStyle = 'rgba(255,248,225,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.moveTo(x, y - 4); g.lineTo(x, y + 4); g.stroke(); g.beginPath(); g.arc(x, y, 1.2, 0, 7); g.fillStyle = '#fffbea'; g.fill(); }
  return rep(tex(c));
}
/** cartoon moon disc with a soft halo and a thin warm ink rim (alpha) */
export function drawMoon() {
  const [c, g] = mk(256, 256), gl = g.createRadialGradient(128, 128, 44, 128, 128, 128); gl.addColorStop(0, 'rgba(255,244,210,.5)'); gl.addColorStop(1, 'rgba(255,244,210,0)'); g.fillStyle = gl; g.fillRect(0, 0, 256, 256);
  g.beginPath(); g.arc(128, 128, 56, 0, 7); g.fillStyle = '#fff3d2'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(214,190,150,.45)';
  for (const [x, y, r] of [[108, 112, 14], [146, 140, 10], [130, 92, 7], [150, 108, 6], [112, 152, 9]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(200,170,130,.25)'; g.beginPath(); g.arc(150, 150, 56, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.arc(128, 128, 56, 0, 7); g.lineWidth = 4; g.strokeStyle = 'rgba(120,80,60,.6)'; g.stroke(); return tex(c);
}
/** mottled stucco / plaster, 1 tile ~ 1 m */
export function drawPlaster(base = '#ece5d6', seed = 5) {
  const [c, g] = mk(256, 256), rnd = R(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 26; k++) { const x = rnd() * 256, y = rnd() * 256, r = 20 + rnd() * 50, dk = rnd() < 0.55; wrapR(g, x, y, r, 256, 256, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, dk ? 'rgba(120,90,60,.08)' : 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r); }); }
  speck(g, 256, 256, 900, 0.1, rnd, 2); speck(g, 256, 256, 500, 0.18, rnd, 2, '255,255,255'); return rep(tex(c));
}
/** plastered block wall, 1 tile = 1 m: faint block joints (0.4 x 0.2 m) under mottled render + a dirt band at the foot */
export function drawBlockWall(base = '#d9b88e', seed = 8) {
  const [c, g] = mk(256, 256), rnd = R(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 20; k++) { const x = rnd() * 256, y = rnd() * 256, r = 20 + rnd() * 50; wrapR(g, x, y, r, 256, 256, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, rnd() < 0.5 ? 'rgba(120,80,40,.1)' : 'rgba(255,246,226,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r); }); }
  g.strokeStyle = 'rgba(110,70,40,.16)'; g.lineWidth = 2; for (let r = 0; r < 5; r++) { g.beginPath(); g.moveTo(0, r * 51.2); g.lineTo(256, r * 51.2); g.stroke(); for (let i = 0; i < 3; i++) { const x = i * 102.4 + (r % 2 ? 51.2 : 0); g.beginPath(); g.moveTo(x, r * 51.2); g.lineTo(x, r * 51.2 + 51.2); g.stroke(); } }
  speck(g, 256, 256, 900, 0.12, rnd, 2); return rep(tex(c));
}
/** two-tone office wall, 3 m high (v = 0 floor .. 1 ceiling): painted dado + rail + skirting below, plain paint above. Repeat in u (1 tile = 1 m) */
export function drawRoomWall(upper = '#efe4c8', lower = '#3f8a80', o: {dado?: number; rail?: string; seed?: number} = {}) {
  const [c, g] = mk(256, 768), rnd = R(o.seed ?? 4), dado = o.dado ?? 1.15, yd = 768 - dado * 256;
  g.fillStyle = upper; g.fillRect(0, 0, 256, yd); g.fillStyle = lower; g.fillRect(0, yd, 256, 768 - yd);
  speck(g, 256, 768, 1200, 0.07, rnd, 3); const vg = g.createLinearGradient(0, 0, 0, 120); vg.addColorStop(0, 'rgba(60,40,30,.22)'); vg.addColorStop(1, 'rgba(60,40,30,0)'); g.fillStyle = vg; g.fillRect(0, 0, 256, 120);
  g.fillStyle = o.rail ?? '#2a5e58'; g.fillRect(0, yd - 10, 256, 14); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, yd - 10, 256, 3); g.fillStyle = 'rgba(36,23,38,.3)'; g.fillRect(0, yd + 4, 256, 5);
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let k = 0; k < 6; k++) g.fillRect(rnd() * 256, yd + 20 + rnd() * 200, 40 + rnd() * 60, 3);
  g.fillStyle = '#5a4438'; g.fillRect(0, 738, 256, 30); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, 738, 256, 3);
  return rep(tex(c));
}
/** terrazzo floor tiles (1 tile of the texture = 1.2 m = 2 x 2 tiles of 60 cm) */
export function drawTerrazzo(base = '#c7c1b4') {
  const [c, g] = mk(512, 512), rnd = R(91); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `rgba(${(i + j) % 2 ? '255,255,255,.06' : '60,40,30,.05'})`; g.fillRect(i * 256, j * 256, 256, 256); }
  for (let k = 0; k < 2600; k++) { const col = ['120,100,90', '80,90,100', '200,160,120', '255,255,255', '60,50,50'][Math.floor(rnd() * 5)]; g.fillStyle = `rgba(${col},${0.25 + rnd() * 0.45})`; const s = 1.5 + rnd() * 4; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, s, s * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(36,23,38,.35)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 512); g.moveTo(0, i * 256); g.lineTo(512, i * 256); g.stroke(); }
  return rep(tex(c));
}
/** chain-link fence mesh (alpha), 1 tile ~ 0.5 m */
export function drawChainLink() {
  const [c, g] = mk(128, 128); g.lineJoin = 'round';
  for (const [col, lw] of [['rgba(36,23,38,.85)', 7], ['#c9ced6', 3]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = lw;
    for (let k = -2; k < 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64 + 128, 128); g.stroke(); g.beginPath(); g.moveTo(k * 64 + 128, 0); g.lineTo(k * 64, 128); g.stroke(); } }
  return rep(tex(c));
}
/** date-palm trunk: rows of cut leaf bases (repeat v ~ 0.6 m) */
export function drawPalmTrunk() {
  const [c, g] = mk(128, 128), rnd = R(14); g.fillStyle = '#7a5434'; g.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 4; r++) for (let i = -1; i < 4; i++) { const x = i * 40 + (r % 2 ? 20 : 0), y = r * 32;
    g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x + 20, y + 4); g.lineTo(x + 40, y + 34); g.quadraticCurveTo(x + 20, y + 22, x, y + 34); g.closePath();
    g.fillStyle = ['#9a6c42', '#8a5e38', '#a87a4c'][Math.floor(rnd() * 3)]; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(36,23,38,.75)'; g.stroke();
    g.fillStyle = 'rgba(255,230,190,.22)'; g.fillRect(x + 14, y + 10, 10, 4); }
  return rep(tex(c));
}
/** palm frond (alpha): u across, v = base (0) .. tip (1); midrib + leaflet comb, inked */
export function drawFrond(base = '#5d8a3a', hi = '#86b04e') {
  const [c, g] = mk(128, 512); g.lineCap = 'round';
  for (let k = 0; k < 30; k++) { const v = 0.1 + k * 0.03, y = 512 - v * 512, len = 60 * Math.sin(Math.PI * Math.min(1, (v - 0.05) / 0.98)) + 4;
    for (const s of [-1, 1]) { const x1 = 64 + s * len, y1 = y - 26 - len * 0.25;
      g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * len * 0.5, y - 8, x1, y1); g.lineWidth = 9; g.strokeStyle = '#241726'; g.stroke(); g.lineWidth = 5; g.strokeStyle = k % 3 ? base : hi; g.stroke(); } }
  g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 6); g.lineWidth = 9; g.strokeStyle = '#241726'; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#b8a060'; g.stroke();
  return tex(c);
}
/** generic red soda can label (no brand): red body, white swoosh, bubbles, silver rims */
export function drawSodaLabel(body = '#d42f27') {
  const [c, g] = mk(256, 128), gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, body); gr.addColorStop(0.35, '#f0574a'); gr.addColorStop(0.55, body); gr.addColorStop(1, '#9c1e18');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128); g.fillStyle = '#c9ccd2'; g.fillRect(0, 0, 256, 12); g.fillRect(0, 116, 256, 12); g.fillStyle = 'rgba(36,23,38,.5)'; g.fillRect(0, 12, 256, 3); g.fillRect(0, 113, 256, 3);
  g.beginPath(); g.moveTo(0, 74); g.bezierCurveTo(70, 40, 150, 104, 256, 62); g.lineTo(256, 80); g.bezierCurveTo(150, 120, 70, 58, 0, 92); g.closePath(); g.fillStyle = '#fbf6ea'; g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, y, r] of [[30, 34, 5], [44, 26, 3], [190, 40, 6], [206, 30, 3], [120, 30, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  return tex(c);
}
/** smartphone screen: 'call' = incoming call (avatar, ring waves, green / red buttons), 'on' = home screen, 'off' = dark glass */
export function drawPhoneScreen(kind: 'call' | 'on' | 'off' = 'call', name = 'رقم خاص') {
  const [c, g] = mk(256, 512), gr = g.createLinearGradient(0, 0, 0, 512);
  if (kind === 'off') { gr.addColorStop(0, '#1c1e2a'); gr.addColorStop(1, '#0e0f16'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(150, 0); g.lineTo(200, 0); g.lineTo(60, 512); g.lineTo(10, 512); g.closePath(); g.fill(); return tex(c); }
  gr.addColorStop(0, kind === 'call' ? '#1f6b6a' : '#2a4f8a'); gr.addColorStop(1, kind === 'call' ? '#0f2c3a' : '#5a3a7a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `700 20px ${FONT}`; g.textAlign = 'center'; g.fillText('2:47', 128, 30);
  if (kind === 'call') {
    for (let r = 0; r < 3; r++) { g.beginPath(); g.arc(128, 160, 56 + r * 18, 0, 7); g.lineWidth = 3; g.strokeStyle = `rgba(255,255,255,${0.35 - r * 0.1})`; g.stroke(); }
    g.beginPath(); g.arc(128, 160, 50, 0, 7); g.fillStyle = '#fdf9f6'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; for (const d of [-16, 16]) { g.beginPath(); g.ellipse(128 + d, 154, 5, 8, 0, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.direction = 'rtl'; g.font = `700 30px ${AR_FONT}`; g.fillText(name, 128, 266); g.direction = 'ltr';
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `700 18px ${FONT}`; g.fillText('05X XXX XXXX', 128, 296);
    for (const [x, col] of [[64, '#e8483a'], [192, '#3fbf6a']] as [number, string][]) { g.beginPath(); g.arc(x, 430, 34, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
      g.save(); g.translate(x, 430); g.rotate(col === '#e8483a' ? 2.3 : 0); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-10, 6, 7, 5, 0.6, 0, 7); g.ellipse(10, -6, 7, 5, 0.6, 0, 7); g.fill(); g.fillRect(-9, -3, 18, 6); g.restore(); }
  } else {
    const cols = ['#e8483a', '#f2b234', '#3fbf6a', '#3f8ad0', '#9a6ad0', '#f2992a', '#3f9a8c', '#d0607a'];
    for (let i = 0; i < 16; i++) { const x = 28 + (i % 4) * 58, y = 70 + Math.floor(i / 4) * 70; g.fillStyle = cols[(i * 3) % 8]; g.beginPath(); g.roundRect(x, y, 42, 42, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x + 21, y + 21, 9, 0, 7); g.fill(); }
  }
  g.lineWidth = 10; g.strokeStyle = '#111018'; g.strokeRect(0, 0, 256, 512); return tex(c);
}
/** in-world Arabic sign board (RTL): coloured board, light border, ink rim, 1-2 lines of text */
export function drawArabicSign(lines: string[], o: {w?: number; h?: number; bg?: string; fg?: string; border?: string; weights?: number[]} = {}) {
  const w = o.w ?? 1024, h = o.h ?? 256, [c, g] = mk(w, h), bw = Math.min(w, h) * 0.07;
  g.fillStyle = o.bg ?? '#1f6b4a'; g.fillRect(0, 0, w, h);
  g.lineWidth = bw * 0.7; g.strokeStyle = o.border ?? '#f4ead6'; g.strokeRect(bw * 1.1, bw * 1.1, w - bw * 2.2, h - bw * 2.2);
  g.lineWidth = bw * 0.6; g.strokeStyle = INK; g.strokeRect(bw * 0.3, bw * 0.3, w - bw * 0.6, h - bw * 0.6);
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.fg ?? '#fbf3e0';
  const wt = o.weights ?? lines.map(() => 1), tot = wt.reduce((a, b) => a + b, 0); let y = h * 0.12; const H = h * 0.76;
  lines.forEach((t, i) => { const lh = (H * wt[i]) / tot; let fs = lh * 0.78; const f = () => `700 ${fs}px ${AR_FONT}`; g.font = f(); while (g.measureText(t).width > w * 0.82 && fs > 8) { fs *= 0.94; g.font = f(); } g.fillText(t, w / 2, y + lh / 2 + fs * 0.04); y += lh; });
  return tex(c);
}
/** cork notice board with pinned papers, a photo and a map (frame included) */
export function drawNotice() {
  const [c, g] = mk(512, 352), rnd = R(55); g.fillStyle = '#b88a56'; g.fillRect(0, 0, 512, 352); speck(g, 512, 352, 1600, 0.25, rnd, 3, '90,50,20');
  const paper = (x: number, y: number, w: number, h: number, r: number, col: string, kind: number) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = 'rgba(36,23,38,.25)'; g.fillRect(-w / 2 + 4, -h / 2 + 5, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); g.lineWidth = 2.5; g.strokeStyle = 'rgba(36,23,38,.6)'; g.strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle = 'rgba(36,23,38,.55)'; if (kind === 1) { g.fillStyle = '#3d4a66'; g.fillRect(-w / 2 + 10, -h / 2 + 10, w - 20, h * 0.55); g.fillStyle = '#fdf9f6'; g.beginPath(); g.arc(0, -h / 2 + 10 + h * 0.22, h * 0.13, 0, 7); g.fill(); g.fillRect(-w * 0.2, -h / 2 + 10 + h * 0.36, w * 0.4, h * 0.19); g.fillStyle = 'rgba(36,23,38,.55)'; }
    for (let l = 0; l < 7; l++) { const ly = -h / 2 + (kind === 1 ? h * 0.7 : 18) + l * 11; if (ly > h / 2 - 8) break; const lw2 = (w - 22) * (0.5 + rnd() * 0.5); g.fillRect(w / 2 - 11 - lw2, ly, lw2, 4); }
    g.beginPath(); g.arc(0, -h / 2 + 6, 6, 0, 7); g.fillStyle = ['#e8483a', '#3f8ad0', '#f2b234'][kind % 3]; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.restore(); };
  paper(90, 110, 110, 140, -0.06, '#fbf6ea', 0); paper(220, 100, 96, 128, 0.04, '#f6e7a8', 2); paper(340, 120, 100, 150, -0.03, '#fbf6ea', 1); paper(445, 100, 80, 110, 0.07, '#d8ecf0', 0);
  paper(140, 262, 140, 90, 0.03, '#fbf6ea', 2); paper(300, 268, 120, 96, -0.05, '#f0d0d8', 0); paper(430, 262, 110, 100, 0.02, '#fbf6ea', 0);
  g.lineWidth = 22; g.strokeStyle = '#6a3a22'; g.strokeRect(0, 0, 512, 352); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(2, 2, 508, 348); return tex(c);
}
/** sheets of paper on a desk: lines of handwriting, a round stamp, a signature */
export function drawPapers(seed = 3) {
  const [c, g] = mk(256, 320), rnd = R(seed); g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#3d4a66'; g.fillRect(20, 20, 216, 26);
  g.fillStyle = 'rgba(36,23,38,.5)'; for (let l = 0; l < 14; l++) { const w = 120 + rnd() * 96; g.fillRect(236 - w, 62 + l * 16, w, 4); }
  g.beginPath(); g.arc(70, 280, 22, 0, 7); g.lineWidth = 4; g.strokeStyle = 'rgba(60,90,170,.75)'; g.stroke(); g.beginPath(); g.arc(70, 280, 14, 0, 7); g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(140, 290); g.bezierCurveTo(160, 260, 170, 300, 190, 276); g.bezierCurveTo(200, 268, 210, 292, 226, 280); g.lineWidth = 3; g.strokeStyle = 'rgba(36,23,38,.8)'; g.stroke();
  g.lineWidth = 6; g.strokeStyle = 'rgba(36,23,38,.6)'; g.strokeRect(0, 0, 256, 320); return tex(c);
}
/** dried dark stains (alpha splotches + drips + a smear), kept subtle (maroon-brown, not bright red) */
export function drawStain(seed = 7) {
  const [c, g] = mk(256, 256), rnd = R(seed);
  g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const x = 60 + rnd() * 136, y = 60 + rnd() * 90; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - 0.5) * 80, y + 40, x + (rnd() - 0.5) * 120, y + 50 + rnd() * 60); g.lineWidth = 10 + rnd() * 14; g.strokeStyle = 'rgba(62,30,24,.26)'; g.stroke(); }
  for (let k = 0; k < 5; k++) { const x = 60 + rnd() * 136, y = 60 + rnd() * 136; blobP(g, x, y, 8 + rnd() * 20, rnd, 11, 0.75); g.fillStyle = `rgba(${58 + Math.floor(rnd() * 14)},${26 + Math.floor(rnd() * 8)},${22},${(0.4 + rnd() * 0.25).toFixed(2)})`; g.fill(); }
  for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(30 + rnd() * 196, 30 + rnd() * 196, 1.5 + rnd() * 3, 0, 7); g.fillStyle = 'rgba(60,28,22,.45)'; g.fill(); }
  return tex(c);
}
/** scratched / scuffed paint (alpha): grey-white streaks + dark creases for a dent */
export function drawScratch(seed = 9) {
  const [c, g] = mk(256, 128), rnd = R(seed); g.lineCap = 'round';
  for (let k = 0; k < 26; k++) { const x = 30 + rnd() * 196, y = 20 + rnd() * 88, l = 20 + rnd() * 60, a = -0.3 + rnd() * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineWidth = 1.5 + rnd() * 3; g.strokeStyle = rnd() < 0.6 ? 'rgba(150,150,160,.75)' : 'rgba(250,250,255,.8)'; g.stroke(); }
  for (let k = 0; k < 3; k++) { let x = 60 + rnd() * 136, y = 8 + rnd() * 20; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (rnd() - 0.5) * 34; y += 18 + rnd() * 16; g.lineTo(x, y); } g.lineWidth = 3; g.strokeStyle = 'rgba(36,23,38,.6)'; g.stroke(); }
  for (let k = 0; k < 2; k++) { const y = 40 + rnd() * 50; g.beginPath(); g.moveTo(40, y); g.bezierCurveTo(100, y - 10, 160, y + 12, 220, y - 4); g.lineWidth = 2.5; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke(); }
  return tex(c);
}
/** vehicle grille: dark frame + horizontal slats */
export function drawGrille() {
  const [c, g] = mk(256, 96); g.fillStyle = '#2e2b33'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#16141a'; for (let i = 0; i < 4; i++) g.fillRect(14, 12 + i * 20, 228, 12);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 4; i++) g.fillRect(14, 24 + i * 20, 228, 3); g.lineWidth = 8; g.strokeStyle = '#4a4752'; g.strokeRect(4, 4, 248, 88); return tex(c);
}
/** generic Saudi-style number plate: Arabic digits + letters above, Latin below (made-up, no emblem) */
export function drawPlate(ar = '٤٧٣٨  ر س ط', la = '4738  R S T') {
  const [c, g] = mk(256, 96); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 256, 96); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, 250, 90); g.fillStyle = INK; g.fillRect(128, 8, 2, 80); g.fillRect(8, 47, 240, 2);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.direction = 'rtl'; g.font = `700 30px ${AR_FONT}`; const [a1, a2] = ar.split('  '); g.fillText(a1, 66, 26); g.fillText(a2 ?? '', 190, 26);
  g.direction = 'ltr'; g.font = `900 30px ${FONT}`; const [l1, l2] = la.split('  '); g.fillText(l1, 66, 72); g.fillText(l2 ?? '', 190, 72); return tex(c);
}
/** warm lit interior seen through a glass door / window at night (reception counter, ceiling light, floor) */
export function drawLitDoor() {
  const [c, g] = mk(256, 384), gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#f6d690'); gr.addColorStop(0.6, '#f2c070'); gr.addColorStop(1, '#c88a48'); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  const lg = g.createRadialGradient(128, 30, 4, 128, 30, 160); lg.addColorStop(0, 'rgba(255,252,230,1)'); lg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = lg; g.fillRect(0, 0, 256, 220);
  g.fillStyle = '#8a5a34'; g.fillRect(40, 230, 176, 70); g.fillStyle = '#a87046'; g.fillRect(34, 222, 188, 12); g.fillStyle = '#3f8a80'; g.fillRect(0, 300, 256, 84); g.fillStyle = 'rgba(36,23,38,.3)'; g.fillRect(0, 300, 256, 6);
  g.fillStyle = '#1f6b4a'; g.fillRect(70, 90, 116, 36); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(84, 104, 88, 6);
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(150, 0); g.lineTo(190, 0); g.lineTo(70, 384); g.lineTo(30, 384); g.closePath(); g.fill(); return tex(c);
}
/** lit window at night: warm glow behind half-open blinds */
export function drawLitWindow(seed = 2) {
  const [c, g] = mk(128, 128), rnd = R(seed), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fbe2a0'); gr.addColorStop(1, '#e8a85a'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const n = 4 + Math.floor(rnd() * 6); g.fillStyle = 'rgba(160,100,50,.45)'; for (let i = 0; i < n; i++) g.fillRect(0, i * 9, 128, 5);
  if (rnd() < 0.5) { g.fillStyle = 'rgba(80,50,40,.5)'; g.fillRect(20, 80, 40, 48); }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(70, 0); g.lineTo(96, 0); g.lineTo(40, 128); g.lineTo(14, 128); g.closePath(); g.fill(); return tex(c);
}
/** the night outside a window (from inside a room): sky with stars + moon, palm silhouettes, a far lamp */
export function drawNightWindow() {
  const [c, g] = mk(256, 256), rnd = R(42), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#13204a'); gr.addColorStop(0.7, '#2f4f86'); gr.addColorStop(1, '#4a6a9a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,250,230,${(0.4 + rnd() * 0.6).toFixed(2)})`; const s = rnd() < 0.15 ? 2.5 : 1.5; g.fillRect(rnd() * 256, rnd() * 170, s, s); }
  g.beginPath(); g.arc(190, 56, 20, 0, 7); g.fillStyle = '#fff3d2'; g.fill(); const mg = g.createRadialGradient(190, 56, 18, 190, 56, 50); mg.addColorStop(0, 'rgba(255,240,200,.35)'); mg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = mg; g.fillRect(130, 0, 126, 120);
  g.fillStyle = '#16142a'; g.fillRect(0, 206, 256, 50); g.fillRect(150, 176, 80, 40);
  const lg = g.createRadialGradient(60, 180, 2, 60, 180, 40); lg.addColorStop(0, 'rgba(255,220,150,.95)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(10, 130, 100, 100); g.fillStyle = '#16142a'; g.fillRect(58, 184, 4, 40);
  g.fillStyle = '#f2c070'; g.fillRect(170, 188, 12, 10); g.fillRect(196, 188, 12, 10);
  for (const [x, h] of [[24, 120], [112, 100]]) { g.strokeStyle = '#16142a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + 6, 256 - h / 2, x + 2, 256 - h); g.stroke(); g.fillStyle = '#16142a'; for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.save(); g.translate(x + 2, 256 - h); g.rotate(a); g.beginPath(); g.ellipse(18, 4, 22, 5, 0.3, 0, 7); g.fill(); g.restore(); } }
  return tex(c);
}
/** decorative farm-gate panel: teal sheet, gold border and a row of eight-point stars */
export function drawGatePanel(bg = '#2c7a70', gold = '#e8b64a') {
  const [c, g] = mk(512, 192); g.fillStyle = bg; g.fillRect(0, 0, 512, 192); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, 512, 14);
  g.lineWidth = 10; g.strokeStyle = gold; g.strokeRect(14, 14, 484, 164); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(6, 6, 500, 180);
  for (let i = 0; i < 4; i++) { const x = 64 + i * 128, y = 96; g.save(); g.translate(x, y); for (const r of [0, Math.PI / 4]) { g.save(); g.rotate(r); g.fillStyle = gold; g.fillRect(-30, -30, 60, 60); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-30, -30, 60, 60); g.restore(); }
    g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fillStyle = bg; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); }
  return tex(c);
}
/** floral thermos / tea-flask print (white flowers on a coloured base) */
export function drawFloral(base = '#c8432a') {
  const [c, g] = mk(256, 128), rnd = R(12); g.fillStyle = base; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 9; k++) { const x = (k * 29 + rnd() * 20) % 256, y = 20 + rnd() * 88; for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, 4.5, a, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); }
    g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = '#f2b234'; g.fill(); g.strokeStyle = '#3f6a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 10, y + 6); g.quadraticCurveTo(x + 20, y + 12, x + 24, y + 4); g.stroke(); }
  g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, 256, 8); g.fillRect(0, 120, 256, 8); return tex(c);
}

// ------------------------------------------------------------------ STUDIO kit (kits/studio: «سوّيها ستوديو», the animation studio)
/** Latin digits -> Eastern Arabic digits */
export const toEastDigits = (s: string) => s.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const hasArabic = (s: string) => /[؀-ۿ]/.test(s);
/** fit a font size so `t` is at most `maxW` wide */
const fitFont = (g: CanvasRenderingContext2D, t: string, size: number, maxW: number, family: string, weight = 700) => { let fs = size; g.font = `${weight} ${fs}px ${family}`; while (g.measureText(t).width > maxW && fs > 6) { fs *= 0.94; g.font = `${weight} ${fs}px ${family}`; } return fs; };
/** a tiny cartoon picture (film frames, thumbnails, storyboard panels): k picks one of 8 scenes; flat colour + ink */
function miniScene(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, k: number, o: {ink?: number; wash?: number} = {}) {
  const lw = o.ink ?? Math.max(1.2, Math.min(w, h) / 34), s = ((k % 8) + 8) % 8, u = Math.min(w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = lw;
  const fillI = (col: string) => { g.fillStyle = col; g.fill(); g.stroke(); };
  const head = (cx: number, cy: number, r: number, brow = 0) => { g.beginPath(); g.arc(cx, cy, r, 0, 7); fillI('#fdf9f6'); g.fillStyle = INK; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(cx + d * r * 0.34, cy + r * 0.05, r * 0.1, r * 0.17, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + d * r * 0.16, cy - r * 0.28 + brow * d * r * 0.08); g.lineTo(cx + d * r * 0.55, cy - r * 0.36 - brow * d * r * 0.06); g.lineWidth = lw * 1.3; g.stroke(); g.lineWidth = lw; } };
  const ground = (top: string, col: string, gy: number) => { g.fillStyle = top; g.fillRect(x, y, w, h); g.beginPath(); g.moveTo(x, y + h * gy); g.bezierCurveTo(x + w * 0.3, y + h * (gy - 0.08), x + w * 0.6, y + h * (gy + 0.06), x + w, y + h * (gy - 0.04)); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); fillI(col); };
  if (s === 0) { ground('#8cc4ee', '#e2bb82', 0.68); g.beginPath(); g.arc(x + w * 0.8, y + h * 0.22, u * 0.12, 0, 7); fillI('#f2b234'); g.beginPath(); g.rect(x + w * 0.31, y + h * 0.6, w * 0.14, h * 0.3); fillI('#c8432a'); head(x + w * 0.38, y + h * 0.47, u * 0.17, 1); }
  else if (s === 1) { g.fillStyle = '#1d3568'; g.fillRect(x, y, w, h); g.fillStyle = '#fff3d2'; for (let i = 0; i < 7; i++) g.fillRect(x + ((i * 37) % 100) / 100 * w, y + ((i * 23) % 50) / 100 * h, lw, lw); g.beginPath(); g.arc(x + w * 0.7, y + h * 0.28, u * 0.15, 0, 7); fillI('#fff3d2'); ground('rgba(0,0,0,0)', '#6a5a8a', 0.66); }
  else if (s === 2) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#f2a25a'); gr.addColorStop(1, '#f6d38a'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x - lw, y + h * 0.74, w + 2 * lw, h); fillI('#c9a983');
    const cx = x + w * 0.22, cy = y + h * 0.74; g.beginPath(); g.moveTo(cx, cy - h * 0.06); g.lineTo(cx, cy - h * 0.2); g.lineTo(cx + w * 0.3, cy - h * 0.2); g.lineTo(cx + w * 0.34, cy - h * 0.34); g.lineTo(cx + w * 0.48, cy - h * 0.34); g.lineTo(cx + w * 0.56, cy - h * 0.2); g.lineTo(cx + w * 0.6, cy - h * 0.06); g.closePath(); fillI('#fbf6ea');
    for (const d of [0.1, 0.48]) { g.beginPath(); g.arc(cx + w * d, cy - h * 0.05, u * 0.07, 0, 7); fillI('#2a2830'); } }
  else if (s === 3) { g.fillStyle = '#3f9a8c'; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x - lw, y + h * 0.72, w + 2 * lw, h); fillI('#d9a06c'); head(x + w * 0.3, y + h * 0.52, u * 0.16, 1); head(x + w * 0.7, y + h * 0.5, u * 0.16, -1); }
  else if (s === 4) { g.fillStyle = '#f2b234'; g.fillRect(x, y, w, h); head(x + w * 0.5, y + h * 0.58, u * 0.36, 1); }
  else if (s === 5) { ground('#f6d38a', '#e2bb82', 0.42); g.fillStyle = 'rgba(96,56,28,.75)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + w * (0.12 + i * 0.19), y + h * (0.85 - i * 0.07) + (i % 2) * h * 0.06, u * 0.045, u * 0.08, 0.6, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(x + w * 0.74, y + h * 0.36, w * 0.12, h * 0.07, 0, 0, 7); fillI('#b8743a'); g.beginPath(); g.moveTo(x + w * 0.84, y + h * 0.33); g.lineTo(x + w * 0.9, y + h * 0.2); g.stroke(); }
  else if (s === 6) { g.fillStyle = '#5b7fb5'; g.fillRect(x, y, w, h); g.beginPath(); g.arc(x + w * 0.25, y + h * 0.3, u * 0.14, 0, 7); fillI('#f2992a'); for (const [a, b, c2] of [[0.5, 0.18, 0.5], [0.66, 0.12, 0.35], [0.8, 0.14, 0.6]]) { g.beginPath(); g.rect(x + w * a, y + h * (1 - c2), w * b, h * c2 + lw); fillI('#f4ead6'); } }
  else { g.fillStyle = '#2a2238'; g.fillRect(x, y, w, h); g.beginPath(); g.moveTo(x + w * 0.15, y + h * 0.5); g.lineTo(x + w, y + h * 0.15); g.lineTo(x + w, y + h * 0.9); g.closePath(); g.fillStyle = 'rgba(255,228,150,.85)'; g.fill(); head(x + w * 0.16, y + h * 0.52, u * 0.15, 0); }
  if (o.wash) { g.fillStyle = `rgba(255,252,244,${o.wash})`; g.fillRect(x, y, w, h); }
  g.restore();
}
/** painted studio wall, 3.4 m high (v = 0 floor .. 1 ceiling), 1 tile = 3.4 m wide (use world uv 3.4): pattern above a dado rail,
 *  a darker lower panel with panel joints, a skirting and a soft shade under the ceiling */
export function drawStudioWall(upper: string, lower: string, o: {pattern?: 'plain' | 'stripe' | 'dot' | 'diamond' | 'wave' | 'grid'; accent?: string; rail?: string; skirt?: string; dado?: number; seed?: number} = {}) {
  const W = 512, H = 512, [c, g] = mk(W, H), rnd = R(o.seed ?? 7), ppm = H / 3.4, yd = Math.round(H - (o.dado ?? 1.0) * ppm), ac = o.accent ?? 'rgba(255,255,255,.12)';
  g.fillStyle = upper; g.fillRect(0, 0, W, yd);
  if (o.pattern === 'stripe') { g.fillStyle = ac; for (let i = 0; i < 10; i++) g.fillRect(i * W / 10, 0, W / 22, yd); }
  if (o.pattern === 'dot') { g.fillStyle = ac; for (let i = 0; i < 10; i++) for (let j = 0; j * 51 < yd; j++) { g.beginPath(); g.arc(i * 51.2 + (j % 2) * 25.6 + 12, j * 51 + 18, 7, 0, 7); g.fill(); } }
  if (o.pattern === 'diamond') { g.fillStyle = ac; for (let i = 0; i < 8; i++) for (let j = 0; j * 64 < yd + 64; j++) { const x = i * 64 + (j % 2) * 32, y = j * 48; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 14, y); g.lineTo(x, y + 22); g.lineTo(x - 14, y); g.closePath(); g.fill(); } }
  if (o.pattern === 'wave') { g.strokeStyle = ac; g.lineWidth = 7; for (let j = 0; j * 46 < yd; j++) { g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, j * 46 + 20 + Math.sin((x / W) * Math.PI * 8) * 7); g.stroke(); } }
  if (o.pattern === 'grid') { g.strokeStyle = ac; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, yd); g.stroke(); } for (let j = 0; j * 64 < yd; j++) { g.beginPath(); g.moveTo(0, yd - j * 64); g.lineTo(W, yd - j * 64); g.stroke(); } }
  speck(g, W, yd, 700, 0.06, rnd, 3);
  const vg = g.createLinearGradient(0, 0, 0, 70); vg.addColorStop(0, 'rgba(40,24,30,.22)'); vg.addColorStop(1, 'rgba(40,24,30,0)'); g.fillStyle = vg; g.fillRect(0, 0, W, 70);
  g.fillStyle = lower; g.fillRect(0, yd, W, H - yd);
  g.fillStyle = 'rgba(36,23,38,.16)'; for (let i = 0; i < 4; i++) g.fillRect(i * 128 + 2, yd + 14, 4, H - yd - 30);
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 4; i++) g.fillRect(i * 128 + 6, yd + 14, 3, H - yd - 30);
  speck(g, W, H - yd, 300, 0.07, rnd, 3);
  g.fillStyle = o.rail ?? '#f4ead6'; g.fillRect(0, yd - 9, W, 14); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, yd - 9, W, 3); g.fillStyle = 'rgba(36,23,38,.32)'; g.fillRect(0, yd + 5, W, 5);
  g.fillStyle = o.skirt ?? '#4a2e2a'; g.fillRect(0, H - 18, W, 18); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, H - 18, W, 3);
  return rep(tex(c));
}
/** polished studio floor (1 tile = the uv size, 2 x 2 slabs): warm mottled resin, fine joints, wide soft sheen bands + a few crisp glints */
export function drawPolishedFloor(base = '#d6c6aa', o: {joint?: string; seed?: number; chips?: boolean} = {}) {
  const S = 512, [c, g] = mk(S, S), rnd = R(o.seed ?? 31); g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 26; k++) { const x = rnd() * S, y = rnd() * S, r = 40 + rnd() * 110, dk = rnd() < 0.5; wrapR(g, x, y, r, S, S, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, dk ? 'rgba(110,80,50,.07)' : 'rgba(255,255,255,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r); }); }
  if (o.chips !== false) for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${['63,154,140', '242,153,42', '255,255,255', '90,70,60'][Math.floor(rnd() * 4)]},${(0.18 + rnd() * 0.3).toFixed(2)})`; const s = 1.5 + rnd() * 2.5; g.fillRect(rnd() * S, rnd() * S, s, s); }
  for (let k = 0; k < 3; k++) { const x0 = rnd() * S; for (let d = -S; d < S * 2; d += S) { const gr = g.createLinearGradient(x0 + d - 60, 0, x0 + d + 60, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,252,240,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x0 + d - 60, 0, 120, S); } }
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { const x = rnd() * S, y = rnd() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 + rnd() * 40, y + 3); g.stroke(); }
  g.strokeStyle = o.joint ?? 'rgba(36,23,38,.35)'; g.lineWidth = 3; for (const p of [0, 256]) { g.beginPath(); g.moveTo(p + 1.5, 0); g.lineTo(p + 1.5, S); g.moveTo(0, p + 1.5); g.lineTo(S, p + 1.5); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; for (const p of [0, 256]) { g.beginPath(); g.moveTo(p + 4.5, 0); g.lineTo(p + 4.5, S); g.moveTo(0, p + 4.5); g.lineTo(S, p + 4.5); g.stroke(); }
  return rep(tex(c));
}
/** neon wall sign (alpha), one or more lines (the first one biggest). mode 'off' = unlit glass tubes, 'on' = glowing tube cores,
 *  'glow' = wide soft halo of the same shapes (add on top, additive). An accent swoosh under the last line + a star by the
 *  first line (orange by default); Arabic, RTL. Default canvas 2048 x 1300 for two lines (aspect 1.58), 2048 x 700 for one */
export function drawNeonSign(text: string | string[], mode: 'off' | 'on' | 'glow', o: {w?: number; h?: number; core?: string; glow?: string; accent?: string; accentGlow?: string; weights?: number[]} = {}) {
  const lines = Array.isArray(text) ? text : [text], w = o.w ?? 2048, h = o.h ?? (lines.length > 1 ? 1300 : 700), [c, g] = mk(w, h);
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = g.lineCap = 'round';
  const wt = o.weights ?? lines.map((_, i) => (i ? 0.72 : 1)), tot = wt.reduce((a, b) => a + b, 0), areaH = h * (lines.length > 1 ? 0.8 : 0.66); let yy = h * 0.03;
  const L = lines.map((t, i) => { const lh = (areaH * wt[i]) / tot, fs = fitFont(g, t, lh * 0.92, w * 0.8, AR_FONT, 700), tw = g.measureText(t).width, y = yy + lh / 2; yy += lh; return {t, fs, tw, y}; });
  const fs = L[0].fs, tube = fs * 0.07, last = L[L.length - 1], tw = Math.max(...L.map((l) => l.tw)), sy = Math.min(h - tube * 3, last.y + last.fs * 0.62);
  const swoosh = () => { g.beginPath(); g.moveTo(w / 2 + tw * 0.5, sy); g.bezierCurveTo(w / 2 + tw * 0.15, sy + h * 0.06, w / 2 - tw * 0.2, sy - h * 0.06, w / 2 - tw * 0.5, sy - h * 0.01); };
  const star = (cx: number, cy: number, r: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, q = i % 2 ? r * 0.42 : r; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); };
  const sx = w / 2 - L[0].tw * 0.5 - fs * 0.3, sty = L[0].y - fs * 0.3, words = (f: (t: string, y: number, fs: number) => void) => L.forEach((l) => { g.font = `700 ${l.fs}px ${AR_FONT}`; f(l.t, l.y, l.fs); });
  if (mode === 'off') {
    g.lineWidth = tube * 1.6; g.strokeStyle = 'rgba(36,23,38,.85)'; words((t, y) => g.strokeText(t, w / 2, y)); swoosh(); g.stroke(); star(sx, sty, fs * 0.17); g.stroke();
    g.fillStyle = '#c4b6bc'; words((t, y) => g.fillText(t, w / 2, y)); g.lineWidth = tube; g.strokeStyle = '#b8aab0'; swoosh(); g.stroke(); star(sx, sty, fs * 0.17); g.fillStyle = '#c8aa9a'; g.fill();
    g.save(); g.globalAlpha = 0.45; g.fillStyle = '#f4eef0'; words((t, y, f) => g.fillText(t, w / 2 - f * 0.02, y - f * 0.025)); g.restore();
  } else if (mode === 'on') {
    g.shadowColor = o.glow ?? '#ffb070'; g.shadowBlur = fs * 0.12; g.fillStyle = o.core ?? '#fff6e6'; words((t, y) => { g.fillText(t, w / 2, y); g.fillText(t, w / 2, y); });
    g.shadowColor = o.accentGlow ?? '#ff7a2a'; g.lineWidth = tube; g.strokeStyle = o.accent ?? '#ffd2a8'; swoosh(); g.stroke(); star(sx, sty, fs * 0.17); g.fillStyle = o.accent ?? '#ffd2a8'; g.fill();
    g.shadowBlur = 0;
  } else {
    g.filter = `blur(${Math.round(fs * 0.14)}px)`; g.fillStyle = o.glow ?? '#ffb070'; words((t, y) => g.fillText(t, w / 2, y)); g.lineWidth = tube * 4; g.strokeStyle = o.accentGlow ?? '#ff7a2a'; swoosh(); g.stroke(); star(sx, sty, fs * 0.22); g.fillStyle = o.accentGlow ?? '#ff7a2a'; g.fill();
    g.filter = `blur(${Math.round(fs * 0.4)}px)`; g.globalAlpha = 0.7; g.fillStyle = o.glow ?? '#ffb070'; words((t, y) => g.fillText(t, w / 2, y)); g.filter = 'none';
  }
  return tex(c);
}
/** 35 mm film strip: dark base, sprocket holes (light shows through), n colourful frames; marks[i]: 1 = green ✓, 2 = red ✗ (circled) */
export function drawFilmStrip(n = 12, o: {seed?: number; marks?: number[]; base?: string} = {}) {
  const fw = 160, fh = 200, W = n * fw, [c, g] = mk(W, fh), sd = o.seed ?? 3; g.fillStyle = o.base ?? '#2a2230'; g.fillRect(0, 0, W, fh);
  g.fillStyle = '#fff8e4'; for (let x = 7; x < W; x += 20) { rr(g, x, 9, 10, 14, 3); g.fill(); rr(g, x, fh - 23, 10, 14, 3); g.fill(); }
  for (let i = 0; i < n; i++) { const x0 = i * fw + 9, y0 = 32, ww = fw - 18, hh = fh - 64; miniScene(g, x0, y0, ww, hh, i * 3 + sd); g.lineWidth = 5; g.strokeStyle = '#120c16'; g.strokeRect(x0, y0, ww, hh);
    const m = o.marks?.[i] ?? 0; if (!m) continue; const cx = x0 + ww / 2, cy = y0 + hh / 2; g.lineCap = g.lineJoin = 'round';
    if (m === 2) { for (const [lw, col] of [[26, INK], [15, '#e8332a']] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(cx - 38, cy - 38); g.lineTo(cx + 38, cy + 38); g.moveTo(cx + 38, cy - 38); g.lineTo(cx - 38, cy + 38); g.stroke(); } }
    else { for (const [lw, col] of [[26, INK], [15, '#3fc06a']] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(cx - 36, cy + 2); g.lineTo(cx - 10, cy + 30); g.lineTo(cx + 40, cy - 34); g.stroke(); } } }
  return tex(c);
}
/** a wall of pinned contact sheets (alpha between sheets): cols x rows sheets, each a grid of tiny colourful frames, some circled in red grease pencil */
export function drawContactWall(cols = 5, rows = 3, o: {seed?: number; w?: number} = {}) {
  const W = o.w ?? 1024, H = Math.round((W / cols) * rows * 1.2), [c, g] = mk(W, H), rnd = R(o.seed ?? 17), cw = W / cols, ch = H / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = i * cw + cw / 2 + (rnd() - 0.5) * 8, cy = j * ch + ch / 2 + (rnd() - 0.5) * 8, sw = cw * 0.86, sh = ch * 0.86; g.save(); g.translate(cx, cy); g.rotate((rnd() - 0.5) * 0.07);
    g.fillStyle = 'rgba(36,23,38,.28)'; g.fillRect(-sw / 2 + 4, -sh / 2 + 5, sw, sh); g.fillStyle = '#fbf8ef'; g.fillRect(-sw / 2, -sh / 2, sw, sh); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(-sw / 2, -sh / 2, sw, sh);
    g.fillStyle = 'rgba(36,23,38,.5)'; g.fillRect(-sw / 2 + 8, -sh / 2 + 7, sw * 0.5, 5);
    const nc = 4, nr = 5, pad = 8, fw = (sw - pad * 2) / nc, fh = (sh - 22 - pad) / nr;
    for (let r = 0; r < nr; r++) for (let q = 0; q < nc; q++) { const fx = -sw / 2 + pad + q * fw + 1.5, fy = -sh / 2 + 18 + r * fh + 1.5; g.fillStyle = '#1c1622'; g.fillRect(fx - 1.5, fy - 1.5, fw, fh); miniScene(g, fx, fy, fw - 3, fh - 3, Math.floor(rnd() * 8), {ink: 1}); }
    for (let k = 0; k < 2; k++) if (rnd() < 0.7) { const q = Math.floor(rnd() * nc), r = Math.floor(rnd() * nr); g.beginPath(); g.ellipse(-sw / 2 + pad + q * fw + fw / 2, -sh / 2 + 18 + r * fh + fh / 2, fw * 0.62, fh * 0.62, 0.2, 0, 7); g.lineWidth = 4; g.strokeStyle = '#e8332a'; g.stroke(); }
    g.beginPath(); g.arc(0, -sh / 2 + 4, 6, 0, 7); g.fillStyle = ['#f2992a', '#3f9a8c', '#e8483a'][(i + j) % 3]; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.restore(); }
  return tex(c);
}
/** big wooden ruler (u along 2 m): ticks every 2 cm, long ticks every 10 cm, Eastern Arabic numbers every 20 cm */
export function drawRuler() {
  const W = 1536, H = 128, [c, g] = mk(W, H), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f2cf8a'); gr.addColorStop(1, '#d9a85a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const rnd = R(8); g.strokeStyle = 'rgba(120,70,20,.18)'; g.lineWidth = 2; for (let k = 0; k < 10; k++) { const y = 10 + rnd() * (H - 20); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 4, W * 0.6, y - 4, W, y); g.stroke(); }
  g.fillStyle = INK; for (let i = 0; i <= 100; i++) { const x = 12 + (i / 100) * (W - 24), L = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; g.fillRect(x - 1.5, 0, 3, L); g.fillRect(x - 1.5, H - L * 0.5, 3, L * 0.5); }
  g.font = `700 44px ${AR_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  for (let i = 1; i < 10; i++) g.fillText(toEastDigits(String(i * 20)), 12 + (i / 10) * (W - 24), 80);
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(0, 0, W, H); return tex(c);
}
/** stats board: one column per value (e.g. «٨٤٪» «٧٠٪» «−١٤»): huge number, a meter bar (percent) or a red down-arrow (negative) */
export function drawStatChart(vals: string[], o: {cols?: string[]; bg?: string; head?: string} = {}) {
  const W = 1280, H = 640, [c, g] = mk(W, H), n = vals.length, cols = o.cols ?? ['#2f8f80', '#f2992a', '#e8483a'];
  g.fillStyle = o.bg ?? '#fbf8ef'; g.fillRect(0, 0, W, H); g.fillStyle = o.head ?? '#2f6f73'; g.fillRect(0, 0, W, 64); g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(W - 46 - k * 40, 32, 11, 0, 7); g.fill(); }
  const parse = (s: string) => parseFloat(s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d.]/g, '')) || 0;
  vals.forEach((v, i) => { const cw = W / n, cx = W - cw * (i + 0.5), neg = /[−-]/.test(v), col = neg ? '#e8332a' : cols[i % cols.length];
    if (i) { g.fillStyle = 'rgba(36,23,38,.15)'; g.fillRect(W - cw * i - 2, 90, 4, H - 130); }
    g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = fitFont(g, v, 190, cw * 0.86, AR_FONT, 800);
    g.lineJoin = 'round'; g.lineWidth = fs * 0.09; g.strokeStyle = INK; g.strokeText(v, cx, 230); g.fillStyle = col; g.fillText(v, cx, 230);
    const bx = cx - cw * 0.36, bw = cw * 0.72, by = 420;
    if (!neg) { rr(g, bx, by, bw, 64, 30); g.fillStyle = '#e6dccb'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); const f = Math.min(1, parse(v) / 100); g.save(); rr(g, bx, by, bw, 64, 30); g.clip(); g.fillStyle = col; g.fillRect(bx + bw * (1 - f), by, bw * f, 64); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(bx + bw * (1 - f), by + 8, bw * f, 10); g.restore(); rr(g, bx, by, bw, 64, 30); g.stroke(); }
    else { g.beginPath(); g.moveTo(cx - 34, by - 50); g.lineTo(cx + 34, by - 50); g.lineTo(cx + 34, by + 10); g.lineTo(cx + 70, by + 10); g.lineTo(cx, by + 84); g.lineTo(cx - 70, by + 10); g.lineTo(cx - 34, by + 10); g.closePath(); fillInk(g, col, 8); }
    g.fillStyle = 'rgba(36,23,38,.35)'; g.fillRect(cx - cw * 0.3, 540, cw * 0.6, 10); g.fillRect(cx - cw * 0.2, 566, cw * 0.4, 10); });
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(0, 0, W, H); return tex(c);
}
/** character design sketch on cream paper: pencil construction circle, a cut-out character (head, brows, body sack, stick limbs), colour chips */
export function drawCharSketch(seed = 1) {
  const W = 256, H = 320, [c, g] = mk(W, H), rnd = R(seed * 13 + 5), body = ['#c8432a', '#2f6f73', '#f2b234', '#5b7fb5', '#7a3b22', '#3f9a8c'][seed % 6], hat = seed % 4;
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(80,110,170,.18)'; g.lineWidth = 1.5; for (let y = 24; y < H; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.lineCap = g.lineJoin = 'round'; const cx = 128 + (rnd() - 0.5) * 20, hy = 104, hr = 52;
  g.strokeStyle = 'rgba(90,80,96,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, hy, hr + 6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 70, hy); g.lineTo(cx + 70, hy); g.moveTo(cx, hy - 70); g.lineTo(cx, 300); g.stroke();
  g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(cx + s * 16, 218); g.lineTo(cx + s * 26, 268); g.lineTo(cx + s * 38, 272); } g.stroke();
  const arm = rnd() < 0.5; g.beginPath(); g.moveTo(cx - 34, 170); g.lineTo(cx - 56, arm ? 120 : 214); g.moveTo(cx + 34, 170); g.lineTo(cx + 54, 214); g.stroke();
  g.beginPath(); g.moveTo(cx - 38, 160); g.quadraticCurveTo(cx - 44, 230, cx - 30, 228); g.lineTo(cx + 32, 228); g.quadraticCurveTo(cx + 46, 230, cx + 38, 160); g.quadraticCurveTo(cx, 146, cx - 38, 160); g.closePath(); fillInk(g, body, 6);
  g.beginPath(); g.ellipse(cx, hy, hr, hr * 0.96, 0, 0, 7); fillInk(g, '#fdf9f6', 6);
  g.fillStyle = INK; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(cx + d * 18, hy + 4, 5.5, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + d * 8, hy - 16); g.lineTo(cx + d * 32, hy - 22 - d * 3); g.lineTo(cx + d * 30, hy - 15); g.closePath(); g.fill(); }
  g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx - 8, hy + 26); g.quadraticCurveTo(cx + 2, hy + 31 + (seed % 3) * 3, cx + 12, hy + 24); g.stroke();
  if (hat === 1) { g.beginPath(); g.moveTo(cx - hr - 16, hy - 34); g.quadraticCurveTo(cx, hy - 48, cx + hr + 16, hy - 30); g.lineTo(cx + 30, hy - 40); g.lineTo(cx + 26, hy - 84); g.quadraticCurveTo(cx, hy - 94, cx - 28, hy - 82); g.lineTo(cx - 30, hy - 42); g.closePath(); fillInk(g, '#7a3b22', 5); }
  if (hat === 2) { g.beginPath(); g.moveTo(cx - hr - 6, hy - 6); g.quadraticCurveTo(cx - hr, hy - hr - 18, cx, hy - hr - 16); g.quadraticCurveTo(cx + hr, hy - hr - 18, cx + hr + 6, hy - 6); g.lineTo(cx + hr + 12, hy + 60); g.lineTo(cx + hr - 6, hy + 58); g.lineTo(cx + hr - 10, hy - 14); g.quadraticCurveTo(cx, hy - hr + 6, cx - hr + 10, hy - 14); g.lineTo(cx - hr + 6, hy + 58); g.lineTo(cx - hr - 12, hy + 60); g.closePath(); fillInk(g, '#ffffff', 5); g.beginPath(); g.ellipse(cx, hy - hr - 8, hr * 0.8, 9, 0, 0, 7); fillInk(g, INK, 3); }
  if (hat === 3) { g.beginPath(); g.moveTo(cx - hr + 2, hy - 20); g.quadraticCurveTo(cx - 6, hy - hr - 30, cx + hr - 2, hy - 22); g.lineTo(cx + hr + 26, hy - 18); g.lineTo(cx + hr - 4, hy - 12); g.closePath(); fillInk(g, '#2a5f9a', 5); }
  for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(30 + k * 24, 296, 9, 0, 7); fillInk(g, [body, '#fdf9f6', INK, '#f2992a'][k], 2.5); }
  g.strokeStyle = 'rgba(70,60,80,.55)'; g.lineWidth = 2.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(170, 268 + k * 12); g.lineTo(170 + 30 + rnd() * 40, 268 + k * 12); g.stroke(); }
  g.lineWidth = 6; g.strokeStyle = 'rgba(36,23,38,.6)'; g.strokeRect(0, 0, W, H); return tex(c);
}
/** storyboard shot card: white card, numbered panel with a tiny scene, camera-move arrow on some, note scribbles */
export function drawShotCard(i: number) {
  const W = 320, H = 240, [c, g] = mk(W, H), rnd = R(i * 7 + 3); g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, W, H);
  miniScene(g, 14, 14, W - 28, 160, [0, 4, 2, 3, 5, 1, 6, 7, 4, 0, 3, 2][i % 12], {ink: 3.5}); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(14, 14, W - 28, 160);
  g.lineCap = g.lineJoin = 'round';
  if (i % 3 === 1) { g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.moveTo(60, 150); g.quadraticCurveTo(150, 120, 230, 146); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#f2992a'; g.stroke(); g.beginPath(); g.moveTo(214, 128); g.lineTo(236, 148); g.lineTo(212, 160); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#f2992a'; g.stroke(); }
  g.beginPath(); g.arc(W - 34, 38, 24, 0, 7); fillInk(g, '#f2992a', 5); g.fillStyle = INK; g.font = `800 30px ${AR_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(toEastDigits(String(i + 1)), W - 34, 40);
  g.fillStyle = 'rgba(36,23,38,.45)'; for (let k = 0; k < 2; k++) { const lw = 120 + rnd() * 140; g.fillRect(W - 16 - lw, 192 + k * 20, lw, 7); }
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(0, 0, W, H); return tex(c);
}
/** paint a digital counter onto a canvas (red 7-segment LED digits, dim unlit segments; or Eastern Arabic glyphs when arabic = true) */
export function paintCounter(cnv: HTMLCanvasElement, value: number, o: {digits?: number; arabic?: boolean; on?: string; off?: string} = {}) {
  const g = cnv.getContext('2d')!, W = cnv.width, H = cnv.height, n = o.digits ?? 4, on = o.on ?? '#ff3b2a', off = o.off ?? 'rgba(255,70,50,.10)';
  g.clearRect(0, 0, W, H); g.fillStyle = '#17121a'; g.fillRect(0, 0, W, H); const gl = g.createLinearGradient(0, 0, 0, H); gl.addColorStop(0, 'rgba(255,255,255,.06)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  const v = Math.max(0, Math.round(value)), s = String(v).padStart(n, '0').slice(-n);
  if (o.arabic) { g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const t = toEastDigits(String(v)); g.font = `800 ${H * 0.78}px ${AR_FONT}`; g.fillStyle = off; g.fillText(toEastDigits('8'.repeat(Math.max(t.length, n))), W / 2, H * 0.54);
    g.shadowColor = on; g.shadowBlur = H * 0.1; g.fillStyle = on; g.fillText(t, W / 2, H * 0.54); g.shadowBlur = 0; g.fillStyle = 'rgba(255,230,220,.5)'; g.fillText(t, W / 2, H * 0.54); return; }
  const SEG: Record<string, number[]> = {'0': [1, 1, 1, 1, 1, 1, 0], '1': [0, 1, 1, 0, 0, 0, 0], '2': [1, 1, 0, 1, 1, 0, 1], '3': [1, 1, 1, 1, 0, 0, 1], '4': [0, 1, 1, 0, 0, 1, 1], '5': [1, 0, 1, 1, 0, 1, 1], '6': [1, 0, 1, 1, 1, 1, 1], '7': [1, 1, 1, 0, 0, 0, 0], '8': [1, 1, 1, 1, 1, 1, 1], '9': [1, 1, 1, 1, 0, 1, 1]};
  const pad = W * 0.05, cw = (W - pad * 2) / n, dh = H * 0.74, dw = Math.min(cw * 0.72, dh * 0.56), t = dw * 0.17, y0 = (H - dh) / 2, sk = 0.09;
  const seg = (x: number, y: number, horiz: boolean, L: number) => { g.beginPath(); if (horiz) { g.moveTo(x, y); g.lineTo(x + t / 2, y - t / 2); g.lineTo(x + L - t / 2, y - t / 2); g.lineTo(x + L, y); g.lineTo(x + L - t / 2, y + t / 2); g.lineTo(x + t / 2, y + t / 2); }
    else { g.moveTo(x, y); g.lineTo(x + t / 2, y + t / 2); g.lineTo(x + t / 2, y + L - t / 2); g.lineTo(x, y + L); g.lineTo(x - t / 2, y + L - t / 2); g.lineTo(x - t / 2, y + t / 2); } g.closePath(); };
  for (let i = 0; i < n; i++) { const x = pad + i * cw + (cw - dw) / 2, hh = dh / 2, d = SEG[s[i]];
    const P: [number, number, boolean][] = [[x, y0, true], [x + dw, y0, false], [x + dw, y0 + hh, false], [x, y0 + dh, true], [x, y0 + hh, false], [x, y0, false], [x, y0 + hh, true]];
    for (const lit of [0, 1]) P.forEach(([px, py, hz], k) => { if (lit !== d[k]) return; g.save(); g.translate(px + (H - py) * sk * 0.3, py); g.transform(1, 0, -sk, 1, 0, 0); seg(0, 0, hz, hz ? dw : hh); g.restore();
      if (lit) { g.shadowColor = on; g.shadowBlur = t * 0.9; g.fillStyle = on; g.fill(); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,220,200,.45)'; g.fill(); } else { g.fillStyle = off; g.fill(); } }); }
}
export function drawCounter(value: number, o: {digits?: number; arabic?: boolean; w?: number; h?: number} = {}) { const c = cv(o.w ?? 1024, o.h ?? 360); paintCounter(c, value, o); return tex(c); }
/** VHS cassette face: black shell, a reel window, a white label with the hand-written number (`label`), a colour stripe */
export function drawTapeFace(label: string, col = '#f2992a') {
  const W = 512, H = 288, [c, g] = mk(W, H); g.fillStyle = '#26222c'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, 0, W, 24);
  rr(g, 120, 168, 272, 84, 14); g.fillStyle = '#4a4458'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#0e0c12'; g.stroke();
  for (const x of [190, 322]) { g.beginPath(); g.arc(x, 210, 30, 0, 7); g.fillStyle = '#16131a'; g.fill(); g.beginPath(); g.arc(x, 210, 12, 0, 7); g.fillStyle = '#d8d2c8'; g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(140, 176, 40, 8);
  rr(g, 36, 22, W - 72, 130, 10); g.fillStyle = '#fbf8ef'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#0e0c12'; g.stroke(); g.fillStyle = col; g.fillRect(40, 30, W - 80, 22);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; const ar = hasArabic(label); g.direction = ar ? 'rtl' : 'ltr'; fitFont(g, label, 92, W - 120, ar ? AR_FONT : FONT, 900); g.fillText(label, W / 2, 104);
  return tex(c);
}
/** judge's score card: white card, colour band on top, a huge value (Latin or Eastern Arabic digits) */
export function drawScoreCard(value: string, col = '#f2992a') {
  const W = 360, H = 460, [c, g] = mk(W, H); g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.fillRect(0, 0, W, 54); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 8, W, 8);
  const ar = hasArabic(value); g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = fitFont(g, value, ar ? 300 : 260, W * 0.84, ar ? AR_FONT : FONT, 900);
  g.lineJoin = 'round'; g.lineWidth = fs * 0.05; g.strokeStyle = INK; g.fillStyle = INK; g.fillText(value, W / 2, 270 + (ar ? fs * 0.02 : 0));
  g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(0, 0, W, H); return tex(c);
}
/** made-up film poster (no brand): kind 0 «قصّاص الأثر» night desert, 1 «القمر» rocket, 2 «البحر» boat + whale, 3 «المطر» umbrella, 4 «الجمل» sunset camel */
export function drawFilmPoster(kind = 0, title?: string) {
  const W = 400, H = 580, [c, g] = mk(W, H), k = ((kind % 5) + 5) % 5, rnd = R(kind * 11 + 4); g.lineJoin = g.lineCap = 'round';
  const T = title ?? ['قصّاص الأثر', 'القمر', 'البحر', 'المطر', 'الجمل'][k], bgs: [string, string][] = [['#13204a', '#3f5f94'], ['#2f6f73', '#8ccfc0'], ['#2a5f9a', '#8cc4ee'], ['#5b7fb5', '#c9d6ea'], ['#c8432a', '#f6b878']], [b0, b1] = bgs[k];
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, b0); gr.addColorStop(0.75, b1); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = INK; g.lineWidth = 6; const fi = (col: string) => { g.fillStyle = col; g.fill(); g.stroke(); };
  if (k === 0) { for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,248,220,.8)'; g.fillRect(rnd() * W, rnd() * 250, 2.5, 2.5); } g.beginPath(); g.arc(290, 120, 46, 0, 7); fi('#fff3d2');
    g.beginPath(); g.moveTo(0, 360); g.bezierCurveTo(120, 300, 260, 380, 400, 330); g.lineTo(400, 580); g.lineTo(0, 580); g.closePath(); fi('#c9905a');
    g.strokeStyle = 'rgba(60,30,20,.55)'; g.lineWidth = 10; g.setLineDash([12, 10]); for (const d of [0, 34]) { g.beginPath(); g.moveTo(40 + d, 580); g.bezierCurveTo(120 + d, 480, 220 + d, 450, 250 + d, 372); g.stroke(); } g.setLineDash([]); g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(236, 372); g.lineTo(236, 346); g.lineTo(286, 346); g.lineTo(294, 326); g.lineTo(322, 326); g.lineTo(334, 346); g.lineTo(340, 372); g.closePath(); fi('#fbf6ea'); for (const x of [252, 320]) { g.beginPath(); g.arc(x, 372, 10, 0, 7); fi('#2a2830'); } }
  if (k === 1) { g.beginPath(); g.arc(300, 110, 60, 0, 7); fi('#f4ead6'); g.save(); g.translate(170, 330); g.rotate(-0.4); g.beginPath(); g.moveTo(0, -120); g.quadraticCurveTo(46, -60, 40, 60); g.lineTo(-40, 60); g.quadraticCurveTo(-46, -60, 0, -120); g.closePath(); fi('#fbf6ea'); g.beginPath(); g.arc(0, -30, 18, 0, 7); fi('#3f9a8c');
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 40, 20); g.lineTo(s * 70, 80); g.lineTo(s * 36, 60); g.closePath(); fi('#e8483a'); } g.beginPath(); g.moveTo(-24, 62); g.quadraticCurveTo(0, 150, 24, 62); g.closePath(); fi('#f2b234'); g.restore(); }
  if (k === 2) { g.beginPath(); g.ellipse(250, 400, 110, 50, 0, 0, 7); fi('#3d4a66'); g.beginPath(); g.moveTo(350, 390); g.lineTo(390, 350); g.lineTo(380, 410); g.closePath(); fi('#3d4a66'); g.beginPath(); g.arc(200, 392, 7, 0, 7); g.fillStyle = INK; g.fill();
    g.beginPath(); g.moveTo(60, 300); g.lineTo(180, 300); g.lineTo(160, 330); g.lineTo(80, 330); g.closePath(); fi('#d0532f'); g.beginPath(); g.moveTo(120, 298); g.lineTo(120, 200); g.lineTo(170, 290); g.closePath(); fi('#fbf6ea');
    g.strokeStyle = '#fbf6ea'; g.lineWidth = 5; for (let j = 0; j < 4; j++) { g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, 340 + j * 50 + Math.sin(x / 30 + j) * 6); g.stroke(); } g.strokeStyle = INK; }
  if (k === 3) { for (let i = 0; i < 60; i++) { const x = rnd() * W, y = rnd() * 440; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 20); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 6;
    for (const [x, y, r] of [[120, 110, 50], [180, 90, 60], [250, 110, 50]]) { g.beginPath(); g.arc(x, y, r, 0, 7); fi('#f4f6fa'); }
    g.beginPath(); g.moveTo(90, 300); g.quadraticCurveTo(200, 170, 310, 300); g.closePath(); fi('#e8483a'); g.beginPath(); g.moveTo(200, 236); g.lineTo(200, 400); g.quadraticCurveTo(200, 420, 184, 416); g.stroke();
    g.beginPath(); g.arc(200, 372, 34, 0, 7); fi('#fdf9f6'); g.fillStyle = INK; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(200 + d * 12, 374, 4, 7, 0, 0, 7); g.fill(); } }
  if (k === 4) { g.beginPath(); g.arc(200, 300, 90, 0, 7); fi('#f2d27a'); g.beginPath(); g.moveTo(0, 420); g.bezierCurveTo(140, 360, 260, 440, 400, 390); g.lineTo(400, 580); g.lineTo(0, 580); g.closePath(); fi('#d9a06c');
    g.fillStyle = '#4a2418'; g.beginPath(); g.ellipse(200, 370, 66, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(190, 338, 24, 20, 0, 0, 7); g.ellipse(226, 342, 20, 16, 0, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#4a2418'; g.beginPath(); g.moveTo(256, 360); g.quadraticCurveTo(290, 330, 286, 300); g.stroke();
    g.beginPath(); g.ellipse(292, 296, 16, 10, 0.3, 0, 7); g.fill(); for (const x of [160, 180, 220, 240]) { g.beginPath(); g.moveTo(x, 384); g.lineTo(x + 2, 430); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 6; }
  g.fillStyle = 'rgba(20,12,24,.55)'; g.fillRect(0, H - 150, W, 150);
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = fitFont(g, T, 76, W * 0.86, AR_FONT, 800); g.lineWidth = fs * 0.14; g.strokeStyle = INK; g.strokeText(T, W / 2, H - 98); g.fillStyle = ['#f2b234', '#fbf3e0', '#fbf3e0', '#f2b234', '#fbf3e0'][k]; g.fillText(T, W / 2, H - 98);
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let l = 0; l < 2; l++) g.fillRect(70 + l * 30, H - 44 + l * 14, W - 140 - l * 60, 5);
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(0, 0, W, H); return tex(c);
}
/** clapperboard slate face (chalk on black): production line + scene / take cells */
export function drawClapper(lines: string[] = ['سوّيها ستوديو', 'مشهد ٤', 'لقطة ٢']) {
  const W = 512, H = 400, [c, g] = mk(W, H); g.fillStyle = '#22202a'; g.fillRect(0, 0, W, H); speck(g, W, H, 500, 0.08, R(3), 3, '255,255,255');
  g.strokeStyle = 'rgba(248,244,236,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(16, 150); g.lineTo(W - 16, 150); g.moveTo(16, 280); g.lineTo(W - 16, 280); g.moveTo(W / 2, 150); g.lineTo(W / 2, 280); g.stroke();
  g.fillStyle = '#f8f4ec'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  fitFont(g, lines[0] ?? '', 76, W * 0.86, AR_FONT, 800); g.fillText(lines[0] ?? '', W / 2, 82);
  for (let i = 1; i < 3; i++) { fitFont(g, lines[i] ?? '', 60, W * 0.42, AR_FONT, 700); g.fillText(lines[i] ?? '', i === 1 ? W * 0.75 : W * 0.25, 218); }
  g.fillStyle = 'rgba(248,244,236,.5)'; g.fillRect(40, 320, 200, 8); g.fillRect(300, 320, 170, 8); g.fillRect(40, 350, 140, 8);
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(0, 0, W, H); return tex(c);
}
/** black / white diagonal stripes for the clapper sticks (repeat u) */
export function drawClapStripes() {
  const [c, g] = mk(256, 64); g.fillStyle = '#f8f4ec'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#22202a'; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 64, 64); g.lineTo(i * 64 + 32, 64); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 + 32, 0); g.closePath(); g.fill(); }
  return rep(tex(c));
}
/** glowing TV screen: bright centre, soft colour wash, faint scanlines, dark vignette at the corners */
export function drawTVGlow(a = '#ffd9a0', b = '#f2992a') {
  const W = 256, H = 176, [c, g] = mk(W, H), gr = g.createRadialGradient(W * 0.45, H * 0.42, 6, W / 2, H / 2, W * 0.62); gr.addColorStop(0, '#fffdf4'); gr.addColorStop(0.35, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(W * 0.55, 0); g.lineTo(W * 0.75, 0); g.lineTo(W * 0.45, H); g.lineTo(W * 0.25, H); g.closePath(); g.fill();
  const vg = g.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,30,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); return tex(c);
}
/** acoustic ceiling tiles (1 texture tile = 1.2 m = 2 x 2 tiles of 60 cm): cream, fine speckle, light grid rails */
export function drawCeilingTiles(base = '#f2ebdc') {
  const [c, g] = mk(256, 256), rnd = R(37); g.fillStyle = base; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 1400, 0.08, rnd, 2, '120,100,80');
  g.fillStyle = 'rgba(36,23,38,.16)'; for (const p of [0, 128]) { g.fillRect(p, 0, 5, 256); g.fillRect(0, p, 256, 5); }
  g.fillStyle = 'rgba(255,255,255,.5)'; for (const p of [0, 128]) { g.fillRect(p + 5, 0, 2, 256); g.fillRect(0, p + 5, 256, 2); }
  return rep(tex(c));
}
/** cork board, 1 tile ~ 1 m */
export function drawCork(base = '#c49a62') { const [c, g] = mk(256, 256), rnd = R(29); g.fillStyle = base; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 2600, 0.3, rnd, 3, '110,64,26'); speck(g, 256, 256, 900, 0.22, rnd, 2, '255,236,200'); return rep(tex(c)); }
/** lighting gel swatch board: a grid of colour chips (warm to cool) with tiny numbers, on white */
export function drawSwatches() {
  const W = 512, H = 320, [c, g] = mk(W, H), cols = ['#ffe08a', '#f6c25a', '#f2992a', '#e8702a', '#d0432a', '#b2302a', '#f6a0a8', '#d86aa0', '#a86ad0', '#6a7ad8', '#3f6ad0', '#2a4aa0', '#8ad8e8', '#3fb0c8', '#2f8f9a', '#3f9a6a', '#a8d86a', '#f4f0e0'];
  g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, W, H); g.font = `700 16px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  cols.forEach((col, i) => { const x = 20 + (i % 6) * 80, y = 18 + Math.floor(i / 6) * 100; rr(g, x, y, 70, 70, 8); fillInk(g, col, 4); g.fillStyle = INK; g.fillText(String(100 + i * 7), x + 35, y + 84); });
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(0, 0, W, H); return tex(c);
}
/** round gold emblem with scales of justice (alpha outside the disc) */
export function drawScalesEmblem(gold = '#e8b64a', dark = '#3a2a5a') {
  const S = 512, [c, g] = mk(S, S); g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.arc(256, 256, 240, 0, 7); g.fillStyle = gold; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(256, 256, 204, 0, 7); g.lineWidth = 8; g.strokeStyle = 'rgba(36,23,38,.5)'; g.stroke();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.arc(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222, 7, 0, 7); g.fillStyle = '#fff1c0'; g.fill(); }
  g.strokeStyle = dark; g.fillStyle = dark; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 110); g.lineTo(256, 380); g.moveTo(130, 170); g.lineTo(382, 170); g.moveTo(190, 400); g.lineTo(322, 400); g.stroke();
  for (const x of [150, 362]) { g.lineWidth = 6; g.beginPath(); g.moveTo(x, 172); g.lineTo(x - 52, 290); g.moveTo(x, 172); g.lineTo(x + 52, 290); g.stroke(); g.beginPath(); g.moveTo(x - 66, 290); g.quadraticCurveTo(x, 360, x + 66, 290); g.closePath(); g.fill(); }
  g.beginPath(); g.arc(256, 108, 20, 0, 7); g.fill(); return tex(c);
}
