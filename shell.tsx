// ENGINE kit "studio": the shared room shell - each room's colour theme, its dollhouse shell (wood / vinyl floor, painted
// walls with a pattern + dado, a one-sided ceiling with a round lamp, NO corridor-side wall but a chunky portal frame with the
// room's Arabic sign on the lintel) and the common content materials. ROOM-local frame (see studioData.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {drawStudioWall, drawWood, drawPolishedFloor, drawArabicSign} from '../../look/draw';
import {Build, G, Prims, Halo, toonV, arabicTex, useArabicFont, type V3} from '../desert/kit';
import {ROOM, ROOM_NAMES, PLANTS, type RoomKey} from './studioData';

export type Theme = {wallU: string; wallL: string; pattern: 'plain' | 'stripe' | 'dot' | 'diamond' | 'wave' | 'grid'; accent: string; rail: string; skirt: string; dado: number;
  floor: string; vinyl?: boolean; portal: string; plinth: string; trim: string; signBg: string; signFg: string; signBorder: string; ceil: string};
/** one colour per room (orange vs teal along the corridor); sign = the room's name board on the lintel */
export const THEMES: Record<RoomKey, Theme> = {
  measure: {wallU: '#5fae9f', wallL: '#2f6f73', pattern: 'grid', accent: 'rgba(255,255,255,.14)', rail: '#f4ead6', skirt: '#1f4a4c', dado: 0.95, floor: '#c8844a',
    portal: '#f2992a', plinth: '#c8641f', trim: '#fbf3e0', signBg: '#2f6f73', signFg: '#fbf3e0', signBorder: '#f2b234', ceil: '#eef2ea'},
  team: {wallU: '#f2bf4e', wallL: '#d0532f', pattern: 'dot', accent: 'rgba(255,250,235,.3)', rail: '#fbf3e0', skirt: '#7a3b22', dado: 0.95, floor: '#b8743a',
    portal: '#3f9a8c', plinth: '#2f6f73', trim: '#fbf3e0', signBg: '#d0532f', signFg: '#fbf3e0', signBorder: '#f4ead6', ceil: '#f6efe0'},
  director: {wallU: '#e0785a', wallL: '#9a3424', pattern: 'stripe', accent: 'rgba(255,236,214,.13)', rail: '#f2b234', skirt: '#4a1e18', dado: 0.95, floor: '#8a5a32',
    portal: '#2f6f73', plinth: '#1f4a4c', trim: '#f2b234', signBg: '#2a2638', signFg: '#f2c25a', signBorder: '#f2b234', ceil: '#f2e8de'},
  inspect: {wallU: '#7fa8d8', wallL: '#3d4a66', pattern: 'diamond', accent: 'rgba(255,255,255,.15)', rail: '#f4ead6', skirt: '#232a3e', dado: 0.95, floor: '#c3c6c8', vinyl: true,
    portal: '#f2b234', plinth: '#c8841f', trim: '#fbf3e0', signBg: '#2a5f9a', signFg: '#fbf3e0', signBorder: '#f2b234', ceil: '#eef0f4'},
  judge: {wallU: '#5a4f8f', wallL: '#7a4a2a', pattern: 'wave', accent: 'rgba(242,190,90,.16)', rail: '#e8b64a', skirt: '#3a2214', dado: 1.25, floor: '#7a4a2a',
    portal: '#e8b64a', plinth: '#b2842a', trim: '#5a3420', signBg: '#3a2f6a', signFg: '#f2d27a', signBorder: '#e8b64a', ceil: '#efe8f0'},
};
const darker = (c: string, k = 0.75) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();

/** builds the shell into b (ROOM-local): floor (also under the portal), back + side walls, ceiling plane (one-sided, seen from
 *  below), round ceiling lamp, portal pillars + lintel + plinths + inner trim, the sign's backing frame, a threshold strip */
export function roomShell(b: Build, th: Theme) {
  const R = ROOM, P = R.portal, hx = R.w / 2, t = R.wallT, H = R.h, pz = (P.zb + P.zf) / 2, pd = P.zf - P.zb;
  b.box('floor', '#ffffff', [0, -0.05, R.z1 / 2], [R.w, 0.1, -R.z1], undefined, th.vinyl ? 2 : 1.6);
  b.box('wall', '#ffffff', [0, H / 2, R.z1 - t / 2], [R.w + 2 * t, H, t], undefined, 3.4);
  for (const s of [-1, 1]) b.box('wall', '#ffffff', [s * (hx + t / 2), H / 2, (R.z1 - t + P.zb) / 2], [t, H, P.zb - (R.z1 - t)], undefined, 3.4);
  b.geo('ceil', G.plane, th.ceil, [0, H, R.z1 / 2], [R.w, -R.z1, 1], [Math.PI / 2, 0, 0]);
  b.geo('portal', G.cyl, '#f4f0e6', [0, H - 0.03, R.cz], [0.58, 0.06, 0.58]); b.geo('lampOn', G.cyl, '#ffffff', [0, H - 0.066, R.cz], [0.48, 0.016, 0.48]);
  for (const s of [-1, 1]) { const px = s * (P.px0 + P.px1) / 2;
    b.box('portal', th.portal, [px, P.top / 2, pz], [P.px1 - P.px0, P.top, pd]);
    b.box('col', th.plinth, [px, 0.14, pz + 0.005], [P.px1 - P.px0 + 0.06, 0.28, pd + 0.05]);
    b.box('col', th.trim, [s * (P.px0 + 0.035), P.top / 2 + 0.14, P.zf + 0.012], [0.07, P.top - 0.28, 0.04]); }
  b.box('portal', th.portal, [0, (P.top + H) / 2, pz], [2 * P.px1, H - P.top, pd]);
  b.box('col', th.trim, [0, P.top + 0.035, P.zf + 0.012], [2 * P.px0 + 0.07, 0.07, 0.04]);
  b.box('col', darker(th.portal, 0.55), [0, R.sign.y, R.sign.z - 0.03], [R.sign.w + 0.12, R.sign.h + 0.12, 0.05]);
  b.box('metal', '#b8bcc4', [0, 0.006, -0.06], [2 * P.px0, 0.012, 0.14]);
}
/** potted plant (key 'col'): flared pot + soil + four leafy clumps, ~1.3 m at s 1 (dressing for the room corners) */
export const plant = (b: Build, x: number, z: number, pot = '#d0532f', s = 1) => { b.geo('col', G.bucket, pot, [x, 0.22 * s, z], [0.22 * s, 0.44 * s, 0.22 * s]); b.geo('col', G.cyl, '#5a3a24', [x, 0.43 * s, z], [0.19 * s, 0.02, 0.19 * s]);
  for (const [dx, dy, dz, r] of [[0, 0.9, 0, 0.34], [-0.12, 0.66, 0.1, 0.25], [0.14, 0.7, -0.05, 0.24], [0.02, 1.16, 0.03, 0.22]]) b.geo('col', G.ico1, dy > 1 ? '#7a9a46' : '#5f8f3e', [x + dx * s, dy * s, z + dz * s], [r * s, r * s * 1.05, r * s]); };
const glowV = (k: number) =>new THREE.MeshBasicMaterial({color: new THREE.Color(k, k, k), vertexColors: true});
export function shellMats(th: Theme, seed = 1): Record<string, THREE.Material> {
  const wall = drawStudioWall(th.wallU, th.wallL, {pattern: th.pattern, accent: th.accent, rail: th.rail, skirt: th.skirt, dado: th.dado, seed});
  const floor = th.vinyl ? drawPolishedFloor(th.floor, {chips: false, seed: seed + 3}) : drawWood(th.floor, {planks: 5, seed: seed + 5});
  return {floor: toonV({map: floor}), wall: toonV({map: wall}), ceil: toonV(), portal: toonV(), col: toonV(), metal: toonV({emissive: new THREE.Color('#14161c')}), lampOn: glowV(1.9)};
}
export const SHELL_INK = {wall: 0.9, portal: 1, col: 1, metal: 0.6};

/** the room's sign on the lintel (unlit so it always reads) */
export const RoomSign: React.FC<{k: RoomKey}> = ({k}) => {
  const th = THEMES[k], m = useMemo(() => new THREE.MeshBasicMaterial({map: arabicTex(() => drawArabicSign([ROOM_NAMES[k]], {w: 1024, h: 262, bg: th.signBg, fg: th.signFg, border: th.signBorder})), color: new THREE.Color(0.97, 0.97, 0.97)}), [k]);
  return <mesh geometry={G.plane} material={m} position={[0, ROOM.sign.y, ROOM.sign.z]} scale={[ROOM.sign.w, ROOM.sign.h, 1]} />;
};
/** shell + sign + lamp glow; the room's contents are its children (ROOM-local) */
export const RoomBase: React.FC<{k: RoomKey; position?: V3; lamp?: boolean; children?: React.ReactNode}> = ({k, position, lamp = true, children}) => {
  useArabicFont();
  const shell = useMemo(() => { const b = new Build(); roomShell(b, THEMES[k]); for (const [x, z] of PLANTS[k]) plant(b, x, z, THEMES[k].portal);
    return b.meshes(shellMats(THEMES[k], k.length * 7), {ink: SHELL_INK, cast: false}); }, [k]);
  return <group position={position}>
    <Prims o={shell} /><RoomSign k={k} />
    {lamp && <Halo p={[0, ROOM.h - 0.12, ROOM.cz]} s={2.4} col="#fff4dc" o={0.32} />}
    {children}
  </group>;
};

// ---------- common content materials ----------
/** materials for room contents: col (vertex colour toon), wood (grain), metal, paper (lifted), glow (unlit, x1.7), glass (cool, lifted) */
export function contentMats(wood = '#c8844a', seed = 3): Record<string, THREE.Material> {
  return {col: toonV(), wood: toonV({map: drawWood(wood, {planks: 3, seed})}), metal: toonV({emissive: new THREE.Color('#14161c')}), paper: toonV({emissive: new THREE.Color('#262626')}),
    glow: glowV(1.7), glass: toonV({emissive: new THREE.Color('#14203a')}), cloth: toonV({side: THREE.DoubleSide})};
}
export const CONTENT_INK = {col: 1, wood: 1, metal: 0.8, paper: 0.6, glass: 0.6, cloth: 0.8};
/** a flat textured panel (poster, chart, card) - MeshBasic so text reads in any light; k dims it a little */
export const basicMat = (map: THREE.Texture, k = 0.94, o: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({map, color: new THREE.Color(k, k, k), ...o});
