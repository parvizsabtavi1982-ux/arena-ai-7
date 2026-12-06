// ENGINE kit "desert" (video 4, the tracker story): layout numbers, ground height, footprint helpers and SOLIDS.
// Pure data - no three / React - so stage.ts and the checkers (node) can import it.
// Conventions: metres, y up, the cast is ~1.35 m to the head top (1.45-1.6 with headwear), hips 0.4 m, seated hips 0.5 m.
// Every set takes an origin offset `o` (= the component's `position` prop); local layouts below are relative to it.
export type V3 = [number, number, number];
export type XZ = [number, number];
/** solids for the checkers: [x0, x1, y0, y1, z0, z1, name] (same format as townSolids) */
export type Box = [number, number, number, number, number, number, string];
const add = (o: V3, b: Box): Box => [b[0] + o[0], b[1] + o[0], b[2] + o[1], b[3] + o[1], b[4] + o[2], b[5] + o[2], b[6]];
const bx = (x: number, z: number, hx: number, hz: number, h: number, n: string, y0 = 0): Box => [x - hx, x + hx, y0, y0 + h, z - hz, z + hz, n];

// ================= DESERT ground =================
/** flat play zones [x, z, r] (local): y = 0 inside (people, cars, decals); low dunes rise outside over ~16 m, bigger toward the horizon */
export const DESERT_FLAT: [number, number, number][] = [[0, -6, 40]];
const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function duneH(x: number, z: number) {
  const a = Math.sin(x * 0.043 + Math.sin(z * 0.027) * 1.7) * Math.cos(z * 0.031 + Math.sin(x * 0.019) * 1.3);
  const b = Math.sin(x * 0.11 + z * 0.07) * 0.3 + Math.sin(z * 0.13 - x * 0.05) * 0.25;
  return Math.max(0, 0.55 + 0.45 * a + 0.25 * b);
}
/** ground height of the Desert at local (x, z) for the given flat zones */
export function groundY(x: number, z: number, flat = DESERT_FLAT) {
  let d = 1e9; for (const [fx, fz, r] of flat) d = Math.min(d, Math.hypot(x - fx, z - fz) - r);
  if (d <= 0) return 0;
  return sst(0, 16, d) * Math.min(1.2 + d * 0.05, 9) * duneH(x, z);
}
/** direction toward the painted moon in the sky dome (the night light agent can align its key with it or not) */
export const MOON_DIR: V3 = [-0.46, 0.56, -0.69];

// ================= TRACK DECALS =================
export type PrintKind = 'shoe' | 'bare';
/** one footprint: p = local [x, z], ry = heading (toe points to (-sin ry, -cos ry) i.e. ry = atan2(-dx, -dz) for walk dir (dx, dz)) */
export type PrintP = {p: XZ; ry: number; kind: PrintKind; side: 'L' | 'R'; s?: number; glow?: number};
/** tyre tracks: two parallel tread bands along a smooth path through pts (local x, z). gauge = 1.56 (the Pickup) */
export type TrackP = {pts: XZ[]; gauge?: number; band?: number; glow?: number; glowColor?: string; y?: number};
/** footprints along a polyline: alternating L / R, stride (m) between successive prints, gap = half distance between the feet */
export function walkPrints(pts: XZ[], kind: PrintKind, o: {stride?: number; gap?: number; s?: number; start?: 'L' | 'R'; from?: number; to?: number; glow?: number; jitter?: number} = {}): PrintP[] {
  const stride = o.stride ?? 0.6, gap = o.gap ?? 0.1, segs: number[] = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d; }
  const at = (s: number): [number, number, number, number] => { let i = 0; while (i < segs.length - 1 && s > segs[i]) { s -= segs[i]; i++; } const a = pts[i], b = pts[i + 1], u = Math.min(1, s / Math.max(1e-6, segs[i])), dx = (b[0] - a[0]) / Math.max(1e-6, segs[i]), dz = (b[1] - a[1]) / Math.max(1e-6, segs[i]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, dx, dz]; };
  const out: PrintP[] = []; let left = (o.start ?? 'L') === 'L', k = 0;
  for (let s = (o.from ?? 0) + stride / 2; s < Math.min(L, o.to ?? L); s += stride, k++) {
    const [x, z, dx, dz] = at(s), sg = left ? 1 : -1, j = o.jitter ?? 0.08, w = Math.sin(k * 2.3) * j;   // left foot = +left normal (dz, -dx)
    out.push({p: [x + dz * gap * sg, z - dx * gap * sg], ry: Math.atan2(-dx, -dz) + w * 0.5 + sg * 0.08, kind, side: left ? 'L' : 'R', s: o.s, glow: o.glow}); left = !left; }
  return out;
}

// ================= PICKUP (local frame = engine CarP convention) =================
/** front = local +x = world (cos ry, -sin ry); driver on the left = local -z (Saudi LHD). Origin = ground point under the
 *  centre of the wheelbase (= centre of the body length). */
export const PICKUP = {
  len: 4.52, width: 1.72, height: 1.73, hl: 2.26, hw: 0.86,   // bumper-to-bumper, body width (mirrors reach z +-1.0), roof height
  wheelR: 0.38, axleF: 1.32, axleR: -1.32, wheelZ: 0.77, gauge: 1.54,
  seatDriver: [-0.25, 0.16, -0.3] as V3, seatPassenger: [-0.25, 0.16, 0.3] as V3,   // = core/staging seatOf(c, 1 | -1)
  bed: {x0: -2.16, x1: -0.72, floorY: 0.62, rimY: 1.1, halfW: 0.76, centre: [-1.44, 0.62, 0] as V3},
  tailgate: {x: -2.18, topY: 1.06, hingeY: 0.5, openTipX: -2.74},   // closed outer face x, top edge y; fully open the edge reaches x = -2.74 at y 0.5
  bumperF: {x: 2.26, y: 0.51, halfW: 0.86}, dent: [2.22, 0.56, 0.48] as V3,   // front bumper face; dent centre (dentSide +1 = local +z, the passenger side)
  ashtray: [0.74, 0.98, 0.02] as V3, headlights: [[2.17, 0.88, -0.66], [2.17, 0.88, 0.66]] as V3[],
  stand: {driverDoor: [-0.15, 0, -1.4] as V3, passengerDoor: [-0.15, 0, 1.4] as V3, tail: [-3.25, 0, 0] as V3, tailL: [-3.1, 0, -0.55] as V3, tailR: [-3.1, 0, 0.55] as V3, front: [3.2, 0, 0] as V3},
};
/** local pickup point -> world (same maths as core/staging seatOf) */
export function pickupLocal(p: V3, ry: number, l: V3): V3 { return [p[0] + l[0] * Math.cos(ry) + l[2] * Math.sin(ry), p[1] + l[1], p[2] - l[0] * Math.sin(ry) + l[2] * Math.cos(ry)]; }
/** axis-aligned solid around a pickup pose (for LOGIC / camera checks when it is not in stage().cars) */
export function pickupBox(p: V3, ry = 0, name = 'pickup'): Box {
  const hx = Math.abs(PICKUP.hl * Math.cos(ry)) + Math.abs(0.9 * Math.sin(ry)), hz = Math.abs(PICKUP.hl * Math.sin(ry)) + Math.abs(0.9 * Math.cos(ry));
  return [p[0] - hx, p[0] + hx, 0, PICKUP.height, p[2] - hz, p[2] + hz, name];
}

// ================= FARM GATE (local: gate opening centre at origin, wall along x, desert/outside = +z, farm inside = -z) =================
export const GATE = {
  w: 4.8, post: 0.8, postX: 2.8, postH: 3.0, leafH: 2.3, leafTop: 2.62, wallH: 2.4, wallT: 0.3, wallLen: 24, wallX0: 3.2,
  booth: [5.6, 0, 2.3] as V3, boothSize: [1.9, 2.55, 1.9] as V3, boothDoor: [5.6, 0, 3.55] as V3,   // guard booth (outside, right of the gate), stand-spot at its door
  trackW: 3.2, trackZ: [30, -26] as XZ,
  inside: [0, 0, -5] as V3, outside: [0, 0, 6] as V3,   // points just inside / outside the opening
  palmsOut: [[-7.2, 2.6], [9.4, 2.8]] as XZ[],
  /** gazelle enclosure (inside the farm, right of the track): low wire pen with a shade roof and a trough; open side faces the track (x = 5) */
  pen: {x0: 5, x1: 13.5, z0: -14, z1: -7, gapZ: [-11.8, -9.2] as XZ, centre: [9.2, 0, -10.5] as V3},
  gazelles: [[8.0, -9.4], [10.6, -11.6], [11.6, -8.6], [6.6, -12.2]] as XZ[],   // grazing spots (inside the pen + one at the opening)
};
/** date palms inside the farm (rows behind the wall, the track lane and the pen kept clear) */
export const FARM_PALMS: XZ[] = (() => { const o: XZ[] = []; [-7.5, -13, -18.5, -24].forEach((z, r) => { for (let x = -22 + (r % 2) * 3; x <= 22; x += 6) {
  if (Math.abs(x) < 5) continue; if (x > GATE.pen.x0 - 1.2 && x < GATE.pen.x1 + 1.2 && z > GATE.pen.z0 - 1.2 && z < GATE.pen.z1 + 1.2) continue; o.push([x, z]); } }); return o; })();
/** solids of the farm gate set (gate closed unless open >= 0.9 -> the two leaves lie inside along the posts) */
export function farmGateSolids(o: V3 = [0, 0, 0], opt: {open?: number; wallLen?: number; booth?: boolean} = {}): Box[] {
  const G = GATE, L = opt.wallLen ?? G.wallLen, r: Box[] = [];
  for (const s of [-1, 1]) { r.push(bx(s * G.postX, 0, G.post / 2 + 0.1, G.post / 2 + 0.1, G.postH + 0.3, 'gate post'));
    r.push([s > 0 ? G.wallX0 : -G.wallX0 - L, s > 0 ? G.wallX0 + L : -G.wallX0, 0, G.wallH + 0.1, -G.wallT / 2, G.wallT / 2, 'farm wall']); }
  const op = opt.open ?? 0;
  if (op < 0.1) r.push([-G.w / 2, G.w / 2, 0, G.leafTop, -0.08, 0.08, 'gate']);
  else if (op >= 0.9) for (const s of [-1, 1]) r.push([s > 0 ? 2.05 : -2.45, s > 0 ? 2.45 : -2.05, 0, G.leafTop, -2.45, 0, 'gate leaf']);
  if (opt.booth !== false) r.push(bx(G.booth[0], G.booth[2], 1.08, 1.08, G.boothSize[1] + 0.2, 'guard booth'));
  for (const [x, z] of [...G.palmsOut, ...FARM_PALMS]) r.push(bx(x, z, 0.28, 0.28, 3.6, 'palm'));
  const P = G.pen; r.push([P.x0, P.x1, 0, 1.2, P.z0 - 0.05, P.z0 + 0.05, 'pen fence'], [P.x0, P.x1, 0, 1.2, P.z1 - 0.05, P.z1 + 0.05, 'pen fence'], [P.x1 - 0.05, P.x1 + 0.05, 0, 1.2, P.z0, P.z1, 'pen fence'],
    [P.x0 - 0.05, P.x0 + 0.05, 0, 1.2, P.z0, P.gapZ[0], 'pen fence'], [P.x0 - 0.05, P.x0 + 0.05, 0, 1.2, P.gapZ[1], P.z1, 'pen fence'], [P.x1 - 3.2, P.x1 - 0.1, 2.1, 2.45, P.z0 + 0.1, P.z0 + 3.2, 'pen shade']);
  return r.map((b) => add(o, b));
}

// ================= STATION ROOM (local: floor centre at origin; back wall at z = -2.6, door in the left wall, camera side = +z) =================
export const ROOM = {
  w: 6.4, d: 5.2, h: 3.0, wallT: 0.15,   // interior x -3.2..3.2, z -2.6..2.6
  bench: {x0: -2.2, x1: 1.0, z0: -2.5, z1: -2.04, seatY: 0.47, backY: 0.98},
  seats: [[-1.6, -2.2], [-0.6, -2.2], [0.4, -2.2]] as XZ[],    // three men sitting (PersonP sit: true, p = [x, 0, z])
  stand: [[-1.6, -1.65], [-0.6, -1.65], [0.4, -1.65]] as XZ[],  // the same three standing in a line in front of the bench
  desk: {x0: 1.25, x1: 2.75, z0: -0.1, z1: 0.65, h: 0.76}, officer: [2.0, -0.55] as XZ,   // grey desk; officer sits behind it facing +z
  door: {x: -3.2, z: 1.3, w: 1.0, h: 2.15, hingeZ: 1.8}, doorIn: [-2.55, 1.3] as XZ, doorOut: [-4.0, 1.3] as XZ,   // door in the left wall (opens inward, toward +x)
  window: {x: 2.0, y: 1.85, w: 1.3, h: 1.0}, sign: {x: -0.6, y: 2.34, w: 1.7, h: 0.45}, notice: {x: -2.45, y: 1.68, w: 0.95, h: 0.66},
  fan: [1.0, 3.0, 1.1] as V3, tube: [-0.6, 2.97, -1.5] as V3, sideTable: [1.5, -2.28] as XZ, cabinet: [2.88, -2.28] as XZ,
};
export function stationRoomSolids(o: V3 = [0, 0, 0], opt: {front?: boolean} = {}): Box[] {
  const R = ROOM, t = R.wallT, hx = R.w / 2, hz = R.d / 2, r: Box[] = [
    [-hx - 1, hx + 1, 0, R.h + 0.3, -hz - t - 0.4, -hz, 'room back wall'],
    [-hx - t - 0.4, -hx, 0, R.h + 0.3, -hz - t, hz + t, 'room left wall'],
    [hx, hx + t + 0.4, 0, R.h + 0.3, -hz - t, hz + t, 'room right wall'],
    [R.bench.x0, R.bench.x1, 0, R.bench.backY, R.bench.z0, R.bench.z1, 'bench'],
    [R.desk.x0, R.desk.x1, 0, R.desk.h + 0.05, R.desk.z0, R.desk.z1, 'desk'],
    bx(R.sideTable[0], R.sideTable[1], 0.25, 0.22, 0.95, 'side table'), bx(R.cabinet[0], R.cabinet[1], 0.26, 0.28, 1.35, 'cabinet'),
  ];
  if (opt.front) r.push([-hx - 1, hx + 1, 0, R.h + 0.3, hz, hz + t + 0.4, 'room front wall']);
  return r.map((b) => add(o, b));
}

// ================= STATION YARD (local: centre of the building's front wall at ground; building x -8..8, z -8..0; parking toward +z) =================
export const YARD = {
  bw: 16, bd: 8, bh: 3.6, parapet: 0.45, door: {x: 0, w: 2.0, h: 2.6}, doorStep: [0, 0, 1.0] as V3, canopy: {w: 3.4, d: 1.7, y: 2.95},
  walkZ: 1.6, curbH: 0.12,   // raised sidewalk z 0..1.6 (people on it stand at y 0: the 12 cm kerb is ignored by the floor gate)
  slots: [-11.1, -8.3, -5.5, -2.7, 2.7, 5.5, 8.3, 11.1], slotW: 2.8, slotZ: [2.2, 7.6] as XZ, slotC: 4.9,   // perpendicular bays, nose toward the building or out
  pickupBay: [5.5, 0, 4.9] as V3,   // the default bay for the white pickup
  pole: [9.6, 0, 9.4] as V3, poleH: 7.2,   // floodlight pole; lamp head aims back at the bays
  palms: [[-10.2, 1.0], [10.2, 1.0]] as XZ[], tarmac: {x: [-17, 17] as XZ, z: [1.6, 19] as XZ},
};
export function stationYardSolids(o: V3 = [0, 0, 0]): Box[] {
  const Y = YARD, r: Box[] = [
    [-Y.bw / 2, Y.bw / 2, 0, Y.bh + Y.parapet + 0.4, -Y.bd, 0.08, 'station building'],
    bx(-1.55, 1.5, 0.14, 0.14, Y.canopy.y, 'canopy column'), bx(1.55, 1.5, 0.14, 0.14, Y.canopy.y, 'canopy column'), [-Y.canopy.w / 2, Y.canopy.w / 2, Y.canopy.y - 0.1, Y.canopy.y + 0.35, 0, Y.canopy.d, 'canopy'],
    bx(Y.pole[0], Y.pole[2], 0.2, 0.2, Y.poleH, 'floodlight pole'),
  ];
  for (const [x, z] of Y.palms) r.push(bx(x, z, 0.28, 0.28, 3.6, 'palm'));
  return r.map((b) => add(o, b));
}

// ================= DESERT scatter solids (acacias, the fence line) =================
/** default acacias of <Desert> (local [x, z, scale]) */
export const DESERT_TREES: [number, number, number][] = [[-34, -44, 1.15], [38, -55, 1.3], [-52, 6, 1.0], [26, 34, 0.9], [58, -12, 1.2], [-18, 48, 1.0], [-62, -30, 1.1]];
export function desertSolids(o: V3 = [0, 0, 0], trees: [number, number, number?][] = [], fence?: {z: number; x0: number; x1: number} | null): Box[] {
  const r: Box[] = trees.map(([x, z, s]) => bx(x, z, 0.3 * (s ?? 1), 0.3 * (s ?? 1), 2.2 * (s ?? 1), 'acacia'));
  if (fence) r.push([fence.x0, fence.x1, 0, 2.0, fence.z - 0.08, fence.z + 0.08, 'fence']);
  return r.map((b) => add(o, b));
}
/** small props footprints (solids for LOGIC if people must walk around them) */
export const JERRY = {w: 0.35, h: 0.47, d: 0.17};
export const STONE = {w: 0.62, h: 0.26, d: 0.46};
