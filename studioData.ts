// ENGINE kit "studio" («سوّيها ستوديو», the animation studio of tutorial 04): layout numbers, work spots, camera stands
// and SOLIDS. Pure data - no three / React - so stage.ts, takes.ts and the checkers (node) can import it.
// Frames
//  STUDIO-local: origin = corridor entrance (x 0) on the corridor's back-wall face (z 0), floor y 0. The corridor runs along +x
//    (x 0..57, z 0..4.2, ceiling 3.4; people walk at z ~1.5); the five rooms open off its back side toward -z.
//  ROOM-local: origin = the room's portal centre on the floor = STUDIO [roomX(k), 0, 0]. Interior x -4..4, z -6.75..-0.25, 3.4 high;
//    the dollhouse front is open (a 7.3 m portal, lintel from 2.7 m with the room's sign). RTL: the first item of a row is on the right (+x).
// Cast: ~1.35 m to the head top, hips 0.4, seated hips 0.5 (PersonP sit: true, p = seat spot; p[1] may be > 0 only when seated).
export type V3 = [number, number, number];
export type XZ = [number, number];
/** solids for the checkers: [x0, x1, y0, y1, z0, z1, name] (same format as the desert kit) */
export type Box = [number, number, number, number, number, number, string];
export type RoomKey = 'measure' | 'team' | 'director' | 'inspect' | 'judge';
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const addB = (o: V3, b: Box): Box => [b[0] + o[0], b[1] + o[0], b[2] + o[1], b[3] + o[1], b[4] + o[2], b[5] + o[2], b[6]];
const bx = (x: number, z: number, hx: number, hz: number, h: number, n: string, y0 = 0): Box => [x - hx, x + hx, y0, y0 + h, z - hz, z + hz, n];

// ================= shell =================
export const ROOM = {
  w: 8, d: 6.5, h: 3.4, wallT: 0.15, z0: -0.25, z1: -6.75, cz: -3.5,   // interior x -4..4, z -6.75..-0.25
  portal: {open: 7.3, top: 2.7, px0: 3.65, px1: 4.1, zf: 0.14, zb: -0.3},   // opening x +-3.65 up to 2.7 m; pillars x 3.65..4.1, z -0.3..0.14
  sign: {y: 3.05, w: 2.2, h: 0.56, z: 0.18},                               // the room's name on the lintel, facing the corridor
};
export const CORRIDOR = {
  len: 57, w: 4.2, h: 3.4, backT: 0.25, walkZ: 1.5, lobby: 7, firstX: 11, pitch: 10, lightZ: 2.1, lightStep: 2.5,
  sign: {x: 3.5, y: 2.02, w: 2.8, h: 1.85, z: 0.06},         // the neon «سوّيها / ستوديو» (two lines) on the lobby's back wall
  posters: [16, 26, 36, 46, 56] as number[],                  // framed film posters on the wall between the portals (y 1.65)
  frontPosters: [9.5, 21, 33, 45] as number[],                // more posters on the front wall (seen in reverse shots)
  door: {z: 2.1, w: 1.9, h: 2.45},                            // glass entrance doors in the end wall at x = 0
};
export const ROOM_KEYS: RoomKey[] = ['measure', 'team', 'director', 'inspect', 'judge'];
export const ROOM_NAMES: Record<RoomKey, string> = {measure: 'المقيّس', team: 'الفريق', director: 'المخرج', inspect: 'المفتّش', judge: 'الحكم'};
/** portal centre x of a room (STUDIO-local) */
export const roomX = (k: RoomKey) => CORRIDOR.firstX + ROOM_KEYS.indexOf(k) * CORRIDOR.pitch;

// ================= room contents (ROOM-local) =================
/** inclined light desk: the glowing top rises from the front edge (z + d/2, height h) toward the back by `tilt` rad over `slope` m,
 *  so the film on it faces the corridor. People work at its ENDS (side-on), not behind it (the back edge is ~1.05 m high). */
export type LightDesk = {x: number; z: number; w: number; h: number; slope: number; tilt: number};
export const deskTop = (T: LightDesk) => ({front: [T.z + (T.slope * Math.cos(T.tilt)) / 2, T.h] as XZ, back: [T.z - (T.slope * Math.cos(T.tilt)) / 2, T.h + T.slope * Math.sin(T.tilt)] as XZ, d: T.slope * Math.cos(T.tilt)});
// Portrait rule: a 9:16 camera in the corridor sees about x -2.3..2.3 of a room, so every room's hero and key items live
// inside that band; the outer metre on each side holds secondary dressing only.
export const MEASURE = {
  table: {x: 0, z: -2.75, w: 2.6, h: 0.64, slope: 0.82, tilt: 0.62} as LightDesk,   // light desk with the long film strip + 2 reels; hero
  chart: {x: 0, y: 1.98, w: 2.9, h: 1.45, vals: ['٨٤٪', '٧٠٪', '−١٤']},   // stats board on the back wall (values right to left)
  sheets: {x: -2.85, y: 1.75, w: 1.95, h: 1.9},                 // contact sheets on the back wall (left part)
  contact: {z: -3.8, y: 1.75, w: 4.6, h: 1.92},                 // a long wall of contact sheets on the LEFT wall (x = -4)
  cabinet: {x0: 2.35, x1: 3.85, z0: -6.75, z1: -6.25, h: 0.9},   // low cabinet with film cans, back-right corner
  ruler: {foot: [1.98, 0, -6.28] as V3, top: [1.66, 2.42, -6.7] as V3},   // big wooden ruler leaning on the back wall
  magnifier: {x: 0.62},                                           // magnifier lamp on an arm over the strip (shows a frame enlarged)
  rug: {x: 0, z: -2.9, r: 2.0},
};
export const TEAM = {
  desks: [1.62, 0, -1.62] as number[],   // (a) drawing desk (right), (b) workbench, (c) lighting desk (left)
  seatX: [1.4, 0.3, -1.38] as number[],  // where each worker sits / stands (the station's key object is beside them)
  deskZ: -3.25, deskW: 1.46, deskD: 0.8, deskH: 0.74, seatZ: -4.1,
  board: {y: 1.78, h: 0.92, w: 1.38}, shelfY: 2.42,
  folders: ['شخصيات', 'عالم', 'إضاءة', 'منطق'], folderX: [2.1, 0.72, -0.72, -2.1] as number[],
  rug: {x: 0, z: -3.3, w: 5.6, d: 2.6},
};
export const DIRECTOR = {
  board: {x: -0.35, y: 1.72, w: 2.3, h: 2.42}, cards: {cols: 3, rows: 4, w: 0.62, h: 0.465, gap: 0.08},   // storyboard (hero) 3 x 4 = 12 cards, card 1 top-right
  chair: {x: 1.0, z: -3.35}, table: {x: 1.85, z: -2.45, r: 0.3, h: 0.62},   // director's chair (back to the corridor), side table
  dolly: {x0: -3.3, x1: -0.85, z: -3.45, cam: -2.05}, mark: [0.55, -5.0] as XZ,   // camera on a dolly track (seen side-on, clear of the board); the actor's floor mark
  light: [-2.75, -6.05] as XZ, carpet: {x: 0.2, w: 1.5},         // film light on a tripod; red carpet runner from the portal
};
export const INSPECT = {
  table: {x: -0.75, z: -2.85, w: 3.0, h: 0.68, slope: 0.76, tilt: 0.56} as LightDesk,   // long inclined lab light desk, the marked filmstrip; hero
  magnifier: {x: 0.2},                                            // big magnifying glass on a stand over a frame
  counter: {x: -0.95, y: 2.35, w: 2.3, h: 0.82},                // digital counter on the back wall
  shelf: {x0: 0.65, x1: 2.4, z0: -6.75, z1: -6.33, h: 2.62, rows: [2.08, 1.52, 0.96, 0.4] as number[], perRow: 4},   // archive (v1 top-right)
  bin: [-3.1, -1.9] as XZ, mat: {x: -0.5, z: -3.6, w: 5.0, d: 4.2},
};
/** archive tape i (0-based: v1 = 0), ROOM-local centre of its face on the shelf (pulled: +0.26 z) */
export function tapeAt(i: number): V3 { const S = INSPECT.shelf, r = Math.floor(i / S.perRow), c = i % S.perRow, cw = (S.x1 - S.x0) / S.perRow;
  return [S.x1 - cw * (c + 0.5), S.rows[Math.min(r, S.rows.length - 1)] + 0.105, S.z1 - 0.1]; }
export const TAPES = INSPECT.shelf.rows.length * INSPECT.shelf.perRow;
export const JUDGE = {
  platform: {hx: 2.1, z0: -6.75, z1: -4.3, h: 0.3}, bench: {hx: 1.95, z0: -4.95, z1: -4.32, h: 1.15},   // raised bench (hero)
  seats: [1.2, 0, -1.2] as number[], seatZ: -5.45,             // judges sit on the platform (p y = 0.3, sit: true)
  tvA: {x: 1.85, z: -2.25, ry: -0.42}, tvB: {x: -1.85, z: -2.25, ry: 0.42}, tv: {w: 0.92, h: 0.6, y: 1.02},   // «أ» right, «ب» left, low (under the judges' faces)
  emblem: {y: 2.62, r: 0.5}, gavel: [0.6, -4.62] as XZ, cards: [-0.6, -4.62] as XZ,   // between the judges' heads, clear of their faces
  carpet: {x: 0, w: 1.6},
};

/** potted plants in the room corners (ROOM-local x, z), dressing for wide shots */
export const PLANTS: Record<RoomKey, XZ[]> = {measure: [], team: [[3.35, -6.15], [-3.35, -6.15]], director: [[3.3, -6.1]], inspect: [[-3.35, -6.1]], judge: [[3.3, -6.2], [-3.3, -6.2]]};

// ================= people + cameras =================
/** a work spot: p = feet (or seat) point, gaze = where they look, view = the card's facing seen from the corridor */
export type Spot = {p: V3; gaze: V3; sit?: boolean; view?: 'front' | 'side' | 'back'; why: string};
/** camera stand: eye point + look-at point (the engine camera solves from a subject; these are for reference / pos: subjects) */
export type Stand = {p: V3; look: V3};
const S_ = (x: number, z: number, gaze: V3, why: string, o: {y?: number; sit?: boolean; view?: Spot['view']} = {}): Spot =>
  ({p: [x, o.y ?? 0, z], gaze, why, view: o.view ?? 'front', ...(o.sit ? {sit: true} : {})});
const ROOM_SPOTS: Record<RoomKey, Record<string, Spot>> = {
  measure: {
    tableR: S_(1.72, -2.8, [0.45, 0.95, -2.75], 'at the right end of the light desk, side-on, looking at the strip', {view: 'side'}),
    tableL: S_(-1.72, -2.8, [-0.45, 0.95, -2.75], 'at the left end of the light desk, side-on', {view: 'side'}),
    chart: S_(1.85, -5.55, [0, 1.98, -6.7], 'beside the stats board, presents the numbers (gaze the board or cam)'),
    front: S_(-0.9, -1.6, [-0.3, 0.9, -2.75], 'in front of the desk, back to the corridor (crops the strip: short beats only)', {view: 'back'}),
    contact: S_(-3.2, -4.6, [-4.0, 1.6, -4.0], 'studies the contact-sheet wall (left wall)', {view: 'side'}),
  },
  team: {
    seatA: S_(TEAM.seatX[0], TEAM.seatZ, [2.02, 1.05, -3.25], '(a) drawing desk, seated; the easel sketch is on their right', {sit: true}),
    seatB: S_(TEAM.seatX[1], TEAM.seatZ, [-0.2, 0.85, -3.25], '(b) workbench, seated; the toy pickup + hammer on their left', {sit: true}),
    seatC: S_(TEAM.seatX[2], TEAM.seatZ, [-1.85, 0.95, -3.25], '(c) lighting desk, seated; lamp + gels on their left', {sit: true}),
    standA: S_(TEAM.seatX[0], TEAM.seatZ, [2.02, 1.05, -3.25], '(a) standing behind the drawing desk'),
    standB: S_(TEAM.seatX[1], TEAM.seatZ, [-0.2, 0.85, -3.25], '(b) standing behind the workbench'),
    standC: S_(TEAM.seatX[2], TEAM.seatZ, [-1.85, 0.95, -3.25], '(c) standing behind the lighting desk'),
    visitR: S_(0.82, -2.2, [0, 0.9, -3.25], 'visitor in front, between desks a and b, side-on (faces b)', {view: 'side'}),
    visitL: S_(-0.82, -2.2, [0, 0.9, -3.25], 'visitor in front, between desks b and c, side-on (faces b)', {view: 'side'}),
  },
  director: {
    board: S_(-1.95, -5.9, [-0.35, 1.72, -6.7], 'left of the storyboard, points at it (gaze board or cam); clear of the chair in a corridor view'),
    chair: S_(DIRECTOR.chair.x, DIRECTOR.chair.z, [-0.35, 1.6, -6.7], 'in the director\'s chair, back to the corridor', {sit: true, view: 'back'}),
    camera: S_(-2.82, -3.45, [-2.05, 1.15, -3.45], 'camera operator behind the dolly camera, side-on', {view: 'side'}),
    mark: S_(DIRECTOR.mark[0], DIRECTOR.mark[1], [0, 1.2, 3.5], 'actor on the floor mark, facing the corridor'),
  },
  inspect: {
    tableR: S_(1.22, -2.85, [0.2, 0.95, -2.85], 'at the right end of the lab desk, side-on, by the magnifier', {view: 'side'}),
    tableL: S_(-2.72, -2.85, [-1.4, 0.95, -2.85], 'at the left end of the lab desk, side-on', {view: 'side'}),
    archive: S_(1.52, -5.65, [1.52, 1.4, -6.5], 'at the tape archive, back to the corridor', {view: 'back'}),
    counter: S_(-2.55, -5.6, [-0.95, 2.35, -6.7], 'under the counter, looks up at it'),
  },
  judge: {
    seatR: S_(1.2, JUDGE.seatZ, [0, 1.2, 0], 'judge right, on the platform', {sit: true, y: JUDGE.platform.h}),
    seatC: S_(0, JUDGE.seatZ, [0, 1.2, 0], 'head judge, centre, on the platform', {sit: true, y: JUDGE.platform.h}),
    seatL: S_(-1.2, JUDGE.seatZ, [0, 1.2, 0], 'judge left, on the platform', {sit: true, y: JUDGE.platform.h}),
    pleadA: S_(0.85, -2.45, [0, 1.6, -5.4], 'in front of the bench by TV «أ», facing the judges', {view: 'back'}),
    pleadB: S_(-0.85, -2.45, [0, 1.6, -5.4], 'in front of the bench by TV «ب», facing the judges', {view: 'back'}),
  },
};
/** ROOM-local camera stands: front = in the corridor square on, left / right = corridor diagonals, inside = just past the portal */
const ROOM_CAMS = (look: V3): Record<string, Stand> => ({
  front: {p: [0, 1.5, 3.75], look}, left: {p: [-3.2, 1.55, 3.5], look: [look[0] + 0.6, look[1], look[2]]},
  right: {p: [3.2, 1.55, 3.5], look: [look[0] - 0.6, look[1], look[2]]}, inside: {p: [0, 1.4, -0.9], look: [look[0], look[1] - 0.15, look[2] - 0.4]},
});
/** camera framing boxes [centre, half size] (ROOM-local): room = the readable room view, hero = the hero object, sign = the portal sign */
const ROOM_BOX: Record<RoomKey, {room: [V3, V3]; hero: [V3, V3]}> = {
  measure: {room: [[0, 1.55, -3.6], [1.6, 1.45, 1.0]], hero: [[0, 0.98, -2.75], [1.4, 0.36, 0.35]]},
  team: {room: [[0, 1.55, -3.6], [1.6, 1.45, 1.0]], hero: [[0, 1.15, -3.35], [2.35, 0.65, 0.5]]},
  director: {room: [[-0.1, 1.6, -4.2], [1.6, 1.4, 1.0]], hero: [[-0.35, 1.72, -6.65], [1.2, 1.25, 0.1]]},
  inspect: {room: [[0, 1.6, -3.6], [1.6, 1.45, 1.0]], hero: [[-0.75, 0.97, -2.85], [1.55, 0.32, 0.35]]},
  judge: {room: [[0, 1.6, -4.0], [1.6, 1.45, 1.0]], hero: [[0, 1.3, -4.9], [2.0, 0.85, 0.6]]},
};

/** everything in STUDIO-local coordinates (add the Studio's position for world coordinates; see studioAt / studioProps) */
export const STUDIO = {
  corridor: CORRIDOR, room: ROOM,
  sign: {p: [CORRIDOR.sign.x, CORRIDOR.sign.y, CORRIDOR.sign.z] as V3, w: CORRIDOR.sign.w, h: CORRIDOR.sign.h},
  walk: {z: CORRIDOR.walkZ, x0: 1.0, x1: CORRIDOR.len - 1.0, entrance: [0.9, 0, CORRIDOR.door.z] as V3},
  /** corridor camera stands: the sign square on, the corridor seen from the entrance, the corridor seen from the far end */
  cams: {sign: {p: [3.5, 1.55, 4.0], look: [3.5, 2.0, 0]} as Stand, along: {p: [0.7, 1.7, 3.7], look: [16, 1.3, 0.6]} as Stand, back: {p: [56.2, 1.7, 3.6], look: [40, 1.3, 0.6]} as Stand},
  rooms: Object.fromEntries(ROOM_KEYS.map((k) => { const x = roomX(k), o: V3 = [x, 0, 0], sh = (p: V3) => add3(o, p);
    const sp = Object.fromEntries(Object.entries(ROOM_SPOTS[k]).map(([n, s]) => [n, {...s, p: sh(s.p), gaze: sh(s.gaze)}]));
    const look: V3 = [ROOM_BOX[k].room[0][0], 1.15, -3.6], cams = Object.fromEntries(Object.entries(ROOM_CAMS(look)).map(([n, c]) => [n, {p: sh(c.p), look: sh(c.look)}]));
    return [k, {key: k, name: ROOM_NAMES[k], x, portal: o, centre: sh([0, 0, ROOM.cz]), sign: sh([0, ROOM.sign.y, ROOM.sign.z]),
      spots: sp as Record<string, Spot>, cams: cams as Record<string, Stand>, box: {room: [sh(ROOM_BOX[k].room[0]), ROOM_BOX[k].room[1]] as [V3, V3], hero: [sh(ROOM_BOX[k].hero[0]), ROOM_BOX[k].hero[1]] as [V3, V3]}}]; })) as
    Record<RoomKey, {key: RoomKey; name: string; x: number; portal: V3; centre: V3; sign: V3; spots: Record<string, Spot>; cams: Record<string, Stand>; box: {room: [V3, V3]; hero: [V3, V3]}}>,
  /** archive tape i (v1 = 0) in STUDIO-local coordinates */
  tape: (i: number) => add3([roomX('inspect'), 0, 0], tapeAt(i)),
  solids: (o: V3 = [0, 0, 0], opt: StudioSolidOpt = {}) => studioSolids(o, opt),
};
/** a STUDIO-local point -> world (o = the Studio's position) */
export const studioAt = (o: V3, p: V3): V3 => add3(o, p);
/** named framing boxes for a story's takes PROPS ('prop:<name>'): corridor, sign, and per room <key>, <key>Hero, <key>Sign */
export function studioProps(o: V3 = [0, 0, 0]): Record<string, [V3, V3]> {
  const r: Record<string, [V3, V3]> = {corridor: [add3(o, [14, 1.5, 1.6]), [3.0, 1.4, 1.6]], sign: [add3(o, STUDIO.sign.p), [CORRIDOR.sign.w / 2 + 0.1, CORRIDOR.sign.h / 2 + 0.1, 0.1]]};
  for (const k of ROOM_KEYS) { const R = STUDIO.rooms[k]; r[k] = [add3(o, R.box.room[0]), R.box.room[1]]; r[k + 'Hero'] = [add3(o, R.box.hero[0]), R.box.hero[1]]; r[k + 'Sign'] = [add3(o, R.sign), [1.15, 0.3, 0.05]]; }
  return r;
}

// ================= SOLIDS =================
export type StudioSolidOpt = {len?: number; front?: boolean; ends?: boolean; ceiling?: boolean; rooms?: RoomKey[]};
/** corridor solids (STUDIO-local origin o): back-wall pieces between the portals, front wall, end walls, optional ceiling */
export function corridorSolids(o: V3 = [0, 0, 0], opt: StudioSolidOpt = {}): Box[] {
  const C = CORRIDOR, L = opt.len ?? C.len, P = ROOM.portal.px1, r: Box[] = [];
  const xs = ROOM_KEYS.map(roomX).filter((x) => x + P <= L); let x0 = 0;
  for (const x of xs) { if (x - P > x0 + 0.01) r.push([x0, x - P, 0, C.h, -C.backT, 0, 'corridor wall']); x0 = x + P; }
  if (L > x0 + 0.01) r.push([x0, L, 0, C.h, -C.backT, 0, 'corridor wall']);
  if (opt.front !== false) r.push([0, L, 0, C.h, C.w, C.w + 0.2, 'corridor front wall']);
  if (opt.ends !== false) r.push([-0.2, 0, 0, C.h, -C.backT, C.w + 0.2, 'entrance wall'], [L, L + 0.2, 0, C.h, -C.backT, C.w + 0.2, 'corridor end wall']);
  if (opt.ceiling) r.push([0, L, C.h, C.h + 0.2, -C.backT, C.w + 0.2, 'corridor ceiling']);
  return r.map((b) => addB(o, b));
}
/** one room's solids (o = the room's portal origin, i.e. its component position). Seats people sit on are NOT solids
 *  (team stools, director's chair, judges' chairs); the judges' platform IS one ('judge platform': drop it from LOGIC solids
 *  when judges sit on it). */
export function roomSolids(k: RoomKey, o: V3 = [0, 0, 0], opt: {ceiling?: boolean} = {}): Box[] {
  const R = ROOM, P = R.portal, t = R.wallT, hx = R.w / 2, r: Box[] = [
    [-hx - t, hx + t, 0, R.h, R.z1 - t, R.z1, `${k} back wall`],
    [-hx - t, -hx, 0, R.h, R.z1 - t, R.z0, `${k} left wall`], [hx, hx + t, 0, R.h, R.z1 - t, R.z0, `${k} right wall`],
    [-P.px1, -P.px0, 0, P.top, P.zb, P.zf, `${k} portal pillar`], [P.px0, P.px1, 0, P.top, P.zb, P.zf, `${k} portal pillar`],
    [-P.px1, P.px1, P.top, R.h, P.zb, P.zf, `${k} portal lintel`],
  ];
  if (opt.ceiling) r.push([-hx - t, hx + t, R.h, R.h + 0.2, R.z1 - t, P.zf, `${k} ceiling`]);
  for (const [x, z] of PLANTS[k]) r.push(bx(x, z, 0.3, 0.3, 1.4, 'plant'));
  if (k === 'measure') { const T = MEASURE.table, D = deskTop(T), C = MEASURE.cabinet;
    r.push(bx(T.x, T.z, T.w / 2 + 0.06, D.d / 2 + 0.04, D.back[1] + 0.05, 'light desk'), [MEASURE.magnifier.x - 0.45, MEASURE.magnifier.x + 0.45, 0.9, 1.5, T.z - 0.4, T.z + 0.25, 'magnifier arm'],
      [C.x0, C.x1, 0, C.h + 0.25, C.z0, C.z1, 'film cabinet'], [1.5, 2.1, 0, 2.45, -6.75, -6.2, 'ruler']); }
  if (k === 'team') { const T = TEAM, xc = T.desks[2]; for (const x of T.desks) r.push(bx(x, T.deskZ, T.deskW / 2, T.deskD / 2, T.deskH + 0.12, 'desk')); r.push([xc - 0.75, xc - 0.1, T.deskH, 1.45, T.deskZ - 0.4, T.deskZ + 0.15, 'lamp arm'], [T.desks[0] + 0.1, T.desks[0] + 0.7, T.deskH, 1.7, T.deskZ - 0.3, T.deskZ + 0.15, 'easel']); }
  if (k === 'director') { const D = DIRECTOR; r.push(bx(D.table.x, D.table.z, D.table.r, D.table.r, D.table.h + 0.3, 'side table'), [D.dolly.cam - 0.45, D.dolly.cam + 0.6, 0, 1.5, D.dolly.z - 0.35, D.dolly.z + 0.35, 'camera dolly'], bx(D.light[0], D.light[1], 0.4, 0.4, 2.15, 'film light')); }
  if (k === 'inspect') { const T = INSPECT.table, D = deskTop(T), S = INSPECT.shelf, mx = INSPECT.magnifier.x;
    r.push(bx(T.x, T.z, T.w / 2 + 0.06, D.d / 2 + 0.04, D.back[1] + 0.05, 'lab desk'), [mx - 0.3, mx + 0.3, 0.7, 1.45, T.z - 0.3, T.z + 0.42, 'magnifier stand'],
      [S.x0, S.x1, 0, S.h, S.z0, S.z1 + 0.05, 'tape archive'], bx(INSPECT.bin[0], INSPECT.bin[1], 0.2, 0.2, 0.45, 'bin')); }
  if (k === 'judge') { const J = JUDGE; r.push([-J.platform.hx, J.platform.hx, 0, J.platform.h, J.platform.z0, J.platform.z1, 'judge platform'], [-J.bench.hx, J.bench.hx, 0, J.bench.h, J.bench.z0, J.bench.z1, 'judge bench']);
    for (const T of [J.tvA, J.tvB]) r.push(bx(T.x, T.z, 0.5, 0.35, J.tv.y + J.tv.h / 2 + 0.45, 'tv stand')); }
  return r.map((b) => addB(o, b));
}
/** all solids of the default Studio (corridor + the five rooms) at origin o */
export function studioSolids(o: V3 = [0, 0, 0], opt: StudioSolidOpt = {}): Box[] {
  const ks = (opt.rooms ?? ROOM_KEYS).filter((k) => roomX(k) + ROOM.portal.px1 <= (opt.len ?? CORRIDOR.len));
  return [...corridorSolids(o, opt), ...ks.flatMap((k) => roomSolids(k, add3(o, [roomX(k), 0, 0]), {ceiling: opt.ceiling}))];
}
/** hand props: grip point = origin (see props.tsx). Real sizes (m) */
export const HAND = {megaphone: 0.42, magnifier: 0.36, tape: [0.25, 0.14, 0.032] as V3, scoreCard: [0.35, 0.45] as XZ, clipboard: [0.25, 0.33] as XZ, pencil: 0.22, hammer: 0.34};
