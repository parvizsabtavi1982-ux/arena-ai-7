// ENGINE kit "studio": the five rooms (ROOM-local frame: origin = portal centre on the floor, interior x -4..4, z -6.75..-0.25).
// Every room = RoomBase (shell + sign) + its contents. The hero object of each room faces the corridor:
//  RoomMeasure «المقيّس»  inclined light desk with a long film strip between two reels + a magnifier lamp showing one frame big;
//                         stats board «٨٤٪ ٧٠٪ −١٤», contact sheets (back + left wall), a big wooden ruler, a film cabinet
//  RoomTeam «الفريق»      three stations: (a) drawing desk + easel sketch + pinned character sketches, (b) workbench with the
//                         toy white pickup + hammer + pegboard, (c) lighting desk with a swing-arm lamp + orange / blue gels;
//                         a shelf of labelled folders «شخصيات» «عالم» «إضاءة» «منطق»
//  RoomDirector «المخرج»  4 x 3 storyboard wall, director's chair «المخرج» (back to the corridor), clapperboard + megaphone on a
//                         side table, a film camera on a dolly track, a film light, an actor's floor mark
//  RoomInspect «المفتّش»  inclined lab light desk with a filmstrip marked ✓ / ✗ + a big magnifier on a stand, a red digital
//                         COUNTER (count), the tape ARCHIVE v1..v15 (pulled = index of the tape sticking out)
//  RoomJudge «الحكم»      raised bench with three high-back chairs, a gold emblem, gavel, score paddles; TV «أ» (right) and «ب» (left)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawContactWall, drawStatChart, drawRuler, drawCharSketch, drawPegboard, drawSwatches, drawCork, drawShotCard, drawArabicSign, drawFilmStrip, drawTVGlow, drawScalesEmblem, paintCounter, INK} from '../../look/draw';
import {Build, G, Prims, InkMesh, Halo, toonV, rb, glowTex, arabicTex, useArabicFont, isBrowser, type V3} from '../desert/kit';
import {ROOM, MEASURE, TEAM, DIRECTOR, INSPECT, JUDGE, TAPES, tapeAt, deskTop, type LightDesk} from './studioData';
import {RoomBase, contentMats, CONTENT_INK, basicMat} from './shell';
import {Megaphone, Magnifier, Tape, ScoreCard, ToyPickup, Clapperboard, Hammer} from './props';

export type RoomP = {position?: V3};
const Z1 = ROOM.z1;
const toonMap = (map: THREE.Texture, em = '#2c2c2c', o: THREE.MeshToonMaterialParameters = {}) => lookToon({map, emissive: new THREE.Color(em), ...o});
const additive = (col: string) => new THREE.MeshBasicMaterial({map: glowTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending});
/** film reel: disc with five holes + hub (extruded, faces +z) */
const REEL = (() => { const r = 0.17, s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, h = new THREE.Path(); h.absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.24, 0, Math.PI * 2, true); s.holes.push(h); }
  const hub = new THREE.Path(); hub.absarc(0, 0, r * 0.08, 0, Math.PI * 2, true); s.holes.push(hub);
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 20}); g.translate(0, 0, -0.008); return g; })();

/** inclined light desk into b: rim slab + glowing panel on the slope, trapezoid side panels, front apron, lower shelf.
 *  Returns `at(x, along, up)` (along = up the slope toward the back, up = off the surface), the plane rotation for things lying on it */
function lightDesk(b: Build, T: LightDesk, o: {side: string; rim: string; apron?: string}) {
  const D = deskTop(T), a = T.tilt, [zf, yf] = D.front, [zb, yb] = D.back, yc = (yf + yb) / 2, zc = T.z;
  const n: V3 = [0, Math.cos(a), Math.sin(a)], u: V3 = [0, Math.sin(a), -Math.cos(a)];
  const at = (x: number, along: number, up: number): V3 => [x, yc + u[1] * along + n[1] * up, zc + u[2] * along + n[2] * up];
  b.box('col', o.rim, at(T.x, 0, -0.025), [T.w, 0.05, T.slope], [a, 0, 0]);
  b.box('glow', '#eef8ff', at(T.x, 0, 0.002), [T.w - 0.14, 0.01, T.slope - 0.12], [a, 0, 0]);
  const sg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-zf, 0), new THREE.Vector2(-zf, yf - 0.03), new THREE.Vector2(-zb, yb - 0.03), new THREE.Vector2(-zb, 0)]), {depth: 0.06, bevelEnabled: false}); sg.rotateY(Math.PI / 2);
  for (const s of [-1, 1]) b.geo('col', sg, o.side, [T.x + s * (T.w / 2 - 0.03) - 0.03, 0, 0]);
  b.box('col', o.apron ?? o.side, [T.x, yf - 0.11, zf - 0.03], [T.w - 0.1, 0.16, 0.04]);
  b.box('wood', '#ffffff', [T.x, 0.18, zc], [T.w - 0.12, 0.03, D.d - 0.1]); b.box('col', o.side, [T.x, 0.5, zb + 0.05], [T.w - 0.12, 0.06, 0.04]);
  return {at, n, u, rot: [a - Math.PI / 2, 0, 0] as V3, yb, zb, yf, zf};
}
const addV = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** rugs (key 'rug'): concentric flat discs / stacked rectangles, inked */
const rugRound = (b: Build, x: number, z: number, r: number, cols: string[]) => cols.forEach((c, i) => b.geo('rug', G.cyl, c, [x, 0.004 + i * 0.002, z], [r * (1 - i * 0.2), 0.008, r * (1 - i * 0.2)]));
const rugRect = (b: Build, x: number, z: number, w: number, d: number, cols: string[], step = 0.3) => cols.forEach((c, i) => b.box('rug', c, [x, 0.004 + i * 0.002, z], [w - i * step, 0.008, d - i * step]));
const RUG_INK = {rug: 0.7};
/** a lens / plane facing mostly the corridor camera, tilted up by `up` rad (normal (0, sin up, cos up)) */
const faceCam = (up: number) => ({rot: [-up, 0, 0] as V3, n: [0, Math.sin(up), Math.cos(up)] as V3, v: [0, Math.cos(up), -Math.sin(up)] as V3});
/** a strip texture's picture window k (of n frames) as its own texture: what a lens shows enlarged */
function frameOf(strip: THREE.Texture, k: number, n: number) { const t = strip.clone(); t.repeat.set(0.86 / n, 0.66); t.offset.set((k + 0.07) / n, 0.17); t.needsUpdate = true; return t; }
const MAG_HI = new THREE.RingGeometry(0.11, 0.13, 20, 1, 1.9, 1.1), HI_M = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false});
/** archive tapes are shown at this scale (0.36 x 0.2 m faces) */
export const TAPE_S = 1.45;
const PIN_M =['#e8483a', '#3f9a8c', '#f2b234'].map((c) => new THREE.MeshBasicMaterial({color: c})), BULB_M = new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.9, 1.3)});

// =================================================================================== MEASURE «المقيّس»
export const RoomMeasure: React.FC<RoomP & {vals?: string[]}> = ({position, vals}) => {
  const V = vals ?? MEASURE.chart.vals, key = V.join('|');
  const S = useMemo(() => {
    const b = new Build(), M = MEASURE, T = M.table, C = M.cabinet;
    rugRound(b, M.rug.x, M.rug.z, M.rug.r, ['#2f6f73', '#f2992a', '#f4ead6', '#3f9a8c']);
    const L = lightDesk(b, T, {side: '#e8862a', rim: '#f4efe4'});
    // reels at both ends (rewind posts)
    for (const s of [-1, 1]) { const p = L.at(T.x + s * (T.w / 2 + 0.03), 0.05, 0.22); b.tube('metal', '#6a7280', [p[0], p[1] - 0.32, p[2] - 0.04], [p[0], p[1], p[2] - 0.04], 0.018);
      b.geo('col', REEL, s > 0 ? '#f2992a' : '#3f9a8c', p, [1.15, 1.15, 1.15]); b.geo('col', G.cyl, '#3a2a30', [p[0], p[1], p[2] - 0.03], [0.15, 0.026, 0.15], [Math.PI / 2, 0, 0]); b.geo('metal', G.cyl, '#d8dbe0', [p[0], p[1], p[2] + 0.014], [0.026, 0.03, 0.026], [Math.PI / 2, 0, 0]); }
    // magnifier lamp: post on the back edge, two-segment arm, a big ring turned to the corridor over frame k (the lens shows it enlarged)
    const mx = M.magnifier.x, F = faceCam(0.38), P = L.at(mx, 0.04, 0.21), post: V3 = [mx + 0.42, L.yb, L.zb - 0.04], top: V3 = [mx + 0.42, L.yb + 0.45, L.zb - 0.04], elbow: V3 = [mx + 0.22, L.yb + 0.55, T.z - 0.16], ringTop = addV(P, F.v, 0.2);
    b.box('metal', '#4a5260', [post[0], post[1] + 0.02, post[2]], [0.09, 0.08, 0.09]); b.tube('metal', '#5a6270', post, top, 0.016); b.tube('metal', '#5a6270', top, elbow, 0.014); b.tube('metal', '#5a6270', elbow, ringTop, 0.014);
    b.geo('metal', G.sph, '#3a4250', top, [0.026, 0.026, 0.026]); b.geo('metal', G.sph, '#3a4250', elbow, [0.024, 0.024, 0.024]);
    b.geo('metal', new THREE.TorusGeometry(0.19, 0.024, 10, 44), '#e8eaee', P, [1, 1, 1], F.rot);
    // stats board frame, sheet-wall pins, cabinet + film cans
    b.box('col', '#2a2630', [M.chart.x, M.chart.y, Z1 + 0.02], [M.chart.w + 0.1, M.chart.h + 0.1, 0.04]);
    b.box('col', '#f2ece0', [(C.x0 + C.x1) / 2, C.h / 2, (C.z0 + C.z1) / 2], [C.x1 - C.x0, C.h, C.z1 - C.z0]); b.box('wood', '#ffffff', [(C.x0 + C.x1) / 2, C.h + 0.02, (C.z0 + C.z1) / 2], [C.x1 - C.x0 + 0.04, 0.04, C.z1 - C.z0 + 0.04]);
    for (let k = 0; k < 2; k++) { b.box('col', '#e8862a', [(C.x0 + C.x1) / 2, 0.24 + k * 0.38, C.z1 + 0.005], [C.x1 - C.x0 - 0.1, 0.32, 0.02]); b.box('metal', '#c9ccd2', [(C.x0 + C.x1) / 2, 0.3 + k * 0.38, C.z1 + 0.02], [0.22, 0.03, 0.03]); }
    for (let k = 0; k < 3; k++) { const y = C.h + 0.06 + k * 0.045, x = 2.75 + k * 0.03; b.geo('metal', G.cyl, '#b8bcc4', [x, y, -6.5], [0.18, 0.04, 0.18]); b.geo('col', G.cyl, ['#e8483a', '#3f9a8c', '#f2b234'][k], [x, y, -6.5], [0.182, 0.014, 0.182]); }
    b.geo('col', REEL, '#f2992a', [3.4, C.h + 0.21, -6.48]); b.geo('col', G.cyl, '#3a2a30', [3.4, C.h + 0.21, -6.5], [0.125, 0.02, 0.125], [Math.PI / 2, 0, 0]);
    b.box('col', '#3a2a30', [3.4, C.h + 0.03, -6.48], [0.16, 0.04, 0.08]);
    const out = b.meshes({...contentMats('#d9a06c', 4), rug: toonV()}, {ink: {...CONTENT_INK, ...RUG_INK}, cast: ['col', 'wood', 'metal']});
    // textured parts
    const strip = drawFilmStrip(10, {seed: 2}), stripM = basicMat(strip, 1.02), lensM = basicMat(frameOf(strip, 7, 10), 1.12);
    const chartM = basicMat(arabicTex(() => drawStatChart(V)), 0.95);
    const sheetsM = toonMap(drawContactWall(4, 3, {seed: 5}), '#3a3a3a', {transparent: true, alphaTest: 0.35});
    const wallSheetsM = toonMap(drawContactWall(9, 3, {seed: 9, w: 2048}), '#3a3a3a', {transparent: true, alphaTest: 0.35});
    const ruler = {g: new THREE.BoxGeometry(2.45, 0.13, 0.025), m: toonMap(arabicTex(() => drawRuler()), '#2a1a0a')};
    const rd = new THREE.Vector3(...M.ruler.top).sub(new THREE.Vector3(...M.ruler.foot)), rq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), rd.clone().normalize());
    const rmid: V3 = [(M.ruler.top[0] + M.ruler.foot[0]) / 2, (M.ruler.top[1] + M.ruler.foot[1]) / 2, (M.ruler.top[2] + M.ruler.foot[2]) / 2], rrot = new THREE.Euler().setFromQuaternion(rq).toArray().slice(0, 3) as V3;
    return {out, stripM, lensM, chartM, sheetsM, wallSheetsM, ruler, rmid, rrot, L, P, F};
  }, [key]);
  const M = MEASURE, T = M.table;
  return <RoomBase k="measure" position={position}>
    <Prims o={S.out} />
    <mesh geometry={G.plane} material={S.stripM} position={S.L.at(T.x, 0.02, 0.012)} rotation={S.L.rot} scale={[2.3, 0.2875, 1]} />
    <mesh geometry={G.circ} material={S.lensM} position={addV(S.P, S.F.n, 0.004)} rotation={S.F.rot} scale={0.188} />
    <mesh geometry={MAG_HI} material={HI_M} position={addV(S.P, S.F.n, 0.008)} rotation={S.F.rot} scale={1.25} />
    <Halo p={S.L.at(T.x, 0, 0.15)} s={2.6} col="#e8f4ff" o={0.4} />
    <mesh geometry={G.plane} material={S.chartM} position={[M.chart.x, M.chart.y, Z1 + 0.042]} scale={[M.chart.w, M.chart.h, 1]} />
    <mesh geometry={G.plane} material={S.sheetsM} position={[M.sheets.x, M.sheets.y, Z1 + 0.012]} scale={[M.sheets.w, M.sheets.h, 1]} />
    <mesh geometry={G.plane} material={S.wallSheetsM} position={[-ROOM.w / 2 + 0.012, M.contact.y, M.contact.z]} rotation={[0, Math.PI / 2, 0]} scale={[M.contact.w, M.contact.h, 1]} />
    <InkMesh g={S.ruler.g} m={S.ruler.m} p={S.rmid} r={S.rrot} ink={0.8} />
  </RoomBase>;
};

// =================================================================================== TEAM «الفريق»
export const RoomTeam: React.FC<RoomP & {lamp?: boolean}> = ({position, lamp = true}) => {
  const S = useMemo(() => {
    const b = new Build(), T = TEAM, fronts = ['#3f9a8c', '#2f6f73', '#5b7fb5'], [xa, xb, xc] = T.desks, zF = T.deskZ + T.deskD / 2;
    T.desks.forEach((x, i) => { const top = i === 1 ? 0.08 : 0.05, sx = T.seatX[i];
      b.box('wood', '#ffffff', [x, T.deskH - top / 2, T.deskZ], [T.deskW, top, T.deskD]);
      b.box('col', fronts[i], [x, (T.deskH - top) / 2 + 0.05, zF - 0.05], [T.deskW - 0.14, T.deskH - top - 0.14, 0.03]);
      for (const kx of [-1, 1]) for (const kz of [-1, 1]) b.geo('metal', G.taper, '#4a4a56', [x + kx * (T.deskW / 2 - 0.08), (T.deskH - top) / 2, T.deskZ + kz * (T.deskD / 2 - 0.08)], [0.028, T.deskH - top, 0.028]);
      b.geo('col', G.cyl, fronts[i], [sx, 0.44, T.seatZ], [0.21, 0.06, 0.21]); b.geo('metal', G.taper, '#4a4a56', [sx, 0.21, T.seatZ], [0.03, 0.42, 0.03]); b.geo('metal', G.flare, '#4a4a56', [sx, 0.03, T.seatZ], [0.2, 0.06, 0.2]);
      b.box('wood', '#ffffff', [x, T.board.y, Z1 + 0.02], [T.board.w + 0.08, T.board.h + 0.08, 0.04]); });
    rugRect(b, T.rug.x, T.rug.z, T.rug.w, T.rug.d, ['#2f6f73', '#f4ead6', '#3f9a8c'], 0.24);
    const Y = T.deskH, zc = T.deskZ;
    // (a) drawing desk: easel with a big sketch (right end), pencil cup, paper stack
    const ex = xa + 0.42, ez = zc - 0.06;
    for (const s of [-1, 1]) b.tube('wood', '#ffffff', [ex + s * 0.24, Y, ez + 0.12], [ex + s * 0.05, Y + 0.9, ez - 0.05], 0.018); b.tube('wood', '#ffffff', [ex, Y, ez - 0.26], [ex, Y + 0.84, ez - 0.07], 0.016);
    b.box('wood', '#ffffff', [ex, Y + 0.16, ez + 0.1], [0.6, 0.035, 0.07]);
    b.box('col', '#f4efe4', [ex, Y + 0.55, ez], [0.6, 0.76, 0.02], [-0.2, 0, 0]);
    b.geo('col', G.cyl, '#2f6f73', [xa - 0.55, Y + 0.07, zc + 0.14], [0.05, 0.14, 0.05]); ['#c8432a', '#f2b234', '#2a5f9a'].forEach((c, k) => b.tube('col', c, [xa - 0.55 + (k - 1) * 0.015, Y + 0.1, zc + 0.14], [xa - 0.55 + (k - 1) * 0.05, Y + 0.27, zc + 0.12 + k * 0.01], 0.009));
    b.box('paper', '#fbf8ef', [xa - 0.2, Y + 0.015, zc + 0.16], [0.34, 0.03, 0.24], [0, 0.15, 0]);
    // (b) workbench: vise (right end), wooden blocks, wheels (the toy pickup + hammer are components, left part)
    b.box('metal', '#5a6270', [xb + 0.5, Y + 0.06, zc + 0.22], [0.16, 0.12, 0.12]); b.box('metal', '#6a7280', [xb + 0.5, Y + 0.08, zc + 0.32], [0.16, 0.1, 0.05]); b.tube('metal', '#c9ccd2', [xb + 0.38, Y + 0.08, zc + 0.36], [xb + 0.62, Y + 0.08, zc + 0.36], 0.01);
    b.box('col', '#f2b234', [xb + 0.58, Y + 0.06, zc - 0.18], [0.12, 0.12, 0.12], [0, 0.4, 0]); b.box('col', '#3f9a8c', [xb + 0.6, Y + 0.17, zc - 0.2], [0.1, 0.1, 0.1], [0, -0.2, 0]);
    for (let k = 0; k < 2; k++) b.geo('col', G.cyl, '#2a2630', [xb + 0.12 + k * 0.1, Y + 0.012, zc + 0.27], [0.04, 0.024, 0.04]);
    // (c) lighting desk: swing-arm lamp (left, clamped at the back) over two gels in frames, loose gels
    const lb: V3 = [xc - 0.6, Y, zc - 0.3], lt: V3 = [xc - 0.6, Y + 0.55, zc - 0.3], lh: V3 = [xc - 0.3, Y + 0.66, zc - 0.02];
    b.box('metal', '#3a3a44', [lb[0], lb[1] + 0.03, lb[2]], [0.1, 0.06, 0.1]); b.tube('metal', '#4a4a56', lb, lt, 0.016); b.tube('metal', '#4a4a56', lt, lh, 0.014); b.geo('metal', G.sph, '#3a3a44', lt, [0.026, 0.026, 0.026]);
    b.geo('col', G.cone, '#f2992a', [lh[0], lh[1] - 0.04, lh[2]], [0.13, 0.17, 0.13], [0.3, 0, 0.25]);
    const gels: [number, string][] = [[xc - 0.06, '#ff8a2a'], [xc - 0.44, '#2a3ae0']];
    for (const [gx] of gels) { const gz = zc + 0.1, gy = Y + 0.21; b.box('metal', '#2a2630', [gx, Y + 0.02, gz], [0.2, 0.04, 0.08]);
      for (const [dx, dy, w, h] of [[0, 0.175, 0.36, 0.026], [0, -0.175, 0.36, 0.026], [-0.17, 0, 0.026, 0.36], [0.17, 0, 0.026, 0.36]]) b.box('metal', '#2a2630', [gx + dx, gy + dy, gz], [w, h, 0.02]); }
    b.box('col', '#ff8a2a', [xc - 0.58, Y + 0.004, zc + 0.27], [0.26, 0.008, 0.18], [0, 0.3, 0]); b.box('col', '#2a3ae0', [xc - 0.52, Y + 0.012, zc + 0.24], [0.26, 0.008, 0.18], [0, -0.15, 0]);
    // shelf + labelled folders + thin binders
    b.box('wood', '#ffffff', [0, T.shelfY, Z1 + 0.19], [7.6, 0.04, 0.36]); for (const x of [-3.3, -1.4, 1.4, 3.3]) b.box('metal', '#4a4a56', [x, T.shelfY - 0.08, Z1 + 0.12], [0.04, 0.14, 0.22]);
    const fcol = ['#3f9a8c', '#d0532f', '#2a5f9a', '#2f6f73'];
    T.folderX.forEach((fx, i) => { b.box('col', fcol[i], [fx, T.shelfY + 0.27, Z1 + 0.19], [0.85, 0.5, 0.3]);
      for (let k = 0; k < 3; k++) b.box('col', ['#f2992a', '#5b7fb5', '#c8432a', '#3f9a8c', '#f4ead6'][(i + k) % 5], [fx + (i < 2 ? 0.52 + k * 0.07 : -0.52 - k * 0.07), T.shelfY + 0.23, Z1 + 0.2], [0.06, 0.42, 0.28], [0, 0, k === 2 ? (i < 2 ? -0.12 : 0.12) : 0]); });
    const out = b.meshes({...contentMats('#c8844a', 6), rug: toonV()}, {ink: {...CONTENT_INK, ...RUG_INK}, cast: ['col', 'wood', 'metal', 'paper']});
    const corkM = toonMap(drawCork(), '#2a2018'), sketchM = [1, 2, 3, 4].map((s) => toonMap(drawCharSketch(s), '#3a3a3a')), easelM = toonMap(drawCharSketch(7), '#444444');
    const pegM = toonMap(drawPegboard(), '#2a2018'), swatchM = toonMap(drawSwatches(), '#3a3a3a');
    const labelM = TEAM.folders.map((t, i) => basicMat(arabicTex(() => drawArabicSign([t], {w: 512, h: 200, bg: '#fbf3e0', fg: INK, border: fcol[i]})), 0.95));
    const gelM = gels.map(([, c]) => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(1.25), transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false}));
    const pool = gels.map(([, c]) => additive(c)), warm = additive('#ffd9a0');
    return {out, corkM, sketchM, easelM, pegM, swatchM, labelM, gels, gelM, pool, warm, ex, ez, lh};
  }, []);
  const T = TEAM, [xa, xb, xc] = T.desks, bw = T.board.w, bh = T.board.h, bz = Z1 + 0.042, cY = T.deskH;
  S.warm.opacity = lamp ? 0.55 : 0; S.pool.forEach((m) => (m.opacity = lamp ? 0.5 : 0.2));
  return <RoomBase k="team" position={position}>
    <Prims o={S.out} />
    {/* (a) cork board with pinned sketches + the easel sketch */}
    <mesh geometry={G.plane} material={S.corkM} position={[xa, T.board.y, bz]} scale={[bw, bh, 1]} />
    {S.sketchM.map((m, i) => <mesh key={i} geometry={G.plane} material={m} position={[xa + 0.48 - i * 0.32, T.board.y + (i % 2 ? -0.05 : 0.04), bz + 0.004 + i * 0.001]} rotation={[0, 0, (i % 2 ? 0.06 : -0.05) * (i % 3 ? 1 : -1)]} scale={[0.29, 0.36, 1]} />)}
    {[0, 1, 2, 3].map((i) => <mesh key={'p' + i} geometry={G.sph} material={PIN_M[i % 3]} position={[xa + 0.48 - i * 0.32, T.board.y + (i % 2 ? -0.05 : 0.04) + 0.155, bz + 0.015]} scale={0.018} />)}
    <mesh geometry={G.plane} material={S.easelM} position={[S.ex, cY + 0.56, S.ez + 0.016]} rotation={[-0.2, 0, 0]} scale={[0.5, 0.625, 1]} />
    {/* (b) pegboard + toy pickup + hammer standing on its face */}
    <mesh geometry={G.plane} material={S.pegM} position={[xb, T.board.y, bz]} scale={[bw, bh, 1]} />
    <ToyPickup position={[xb - 0.2, T.deskH, T.deskZ + 0.06]} rotation={[0, 0.5, 0]} s={1.45} />
    <Hammer position={[xb - 0.6, T.deskH + 0.295 * 1.35, T.deskZ + 0.2]} rotation={[0, 0.5, Math.PI]} s={1.35} />
    {/* (c) swatch board, lamp glow, gels + their coloured light pools */}
    <mesh geometry={G.plane} material={S.swatchM} position={[xc, T.board.y, bz]} scale={[bw, bw / 1.6, 1]} />
    {S.gels.map(([gx], i) => <React.Fragment key={i}><mesh geometry={G.plane} material={S.gelM[i]} position={[gx, cY + 0.21, T.deskZ + 0.1]} scale={[0.33, 0.33, 1]} />
      <mesh geometry={G.plane} material={S.pool[i]} position={[gx + 0.03, cY + 0.004, T.deskZ + 0.32]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 0.36, 1]} renderOrder={5} /></React.Fragment>)}
    {lamp && <><mesh geometry={G.sph} material={BULB_M} position={[S.lh[0] - 0.01, S.lh[1] - 0.1, S.lh[2] + 0.02]} scale={0.04} />
      <Halo p={[S.lh[0], S.lh[1] - 0.12, S.lh[2] + 0.03]} s={1.1} col="#ffd9a0" o={0.85} />
      <mesh geometry={G.plane} material={S.warm} position={[xc - 0.25, cY + 0.003, T.deskZ + 0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.0, 0.7, 1]} renderOrder={4} /></>}
    {S.labelM.map((m, i) => <mesh key={'l' + i} geometry={G.plane} material={m} position={[T.folderX[i], T.shelfY + 0.27, Z1 + 0.343]} scale={[0.74, 0.29, 1]} />)}
  </RoomBase>;
};

// =================================================================================== DIRECTOR «المخرج»
export const RoomDirector: React.FC<RoomP & {light?: boolean; clapOpen?: number}> = ({position, light = true, clapOpen = 0.35}) => {
  useArabicFont();
  const S = useMemo(() => {
    const b = new Build(), D = DIRECTOR, Bd = D.board, C = D.cards, Ch = D.chair, Tb = D.table, Dl = D.dolly;
    // storyboard: cork board in a dark frame, 12 cards (card 1 top-right), pins
    b.box('cork', '#ffffff', [Bd.x, Bd.y, Z1 + 0.025], [Bd.w, Bd.h, 0.05]);
    for (const [dx, dy, w, h] of [[0, Bd.h / 2 + 0.03, Bd.w + 0.12, 0.06], [0, -Bd.h / 2 - 0.03, Bd.w + 0.12, 0.06], [Bd.w / 2 + 0.03, 0, 0.06, Bd.h], [-Bd.w / 2 - 0.03, 0, 0.06, Bd.h]]) b.box('col', '#3a2418', [Bd.x + dx, Bd.y + dy, Z1 + 0.035], [w, h, 0.07]);
    const cards: {p: V3; r: number}[] = [];
    for (let i = 0; i < C.cols * C.rows; i++) { const c = i % C.cols, r = Math.floor(i / C.cols), x = Bd.x + ((C.cols - 1) / 2 - c) * (C.w + C.gap), y = Bd.y + ((C.rows - 1) / 2 - r) * (C.h + C.gap), rz = Math.sin(i * 2.7) * 0.03;
      cards.push({p: [x, y, Z1 + 0.064], r: rz}); b.box('paper', '#fbf8ef', [x, y, Z1 + 0.054], [C.w, C.h, 0.008], [0, 0, rz]); b.geo('col', G.sph, ['#e8483a', '#f2b234', '#3f9a8c'][i % 3], [x - Math.sin(rz) * C.h * 0.42, y + C.h * 0.42, Z1 + 0.074], [0.022, 0.022, 0.022]); }
    // red carpet runner from the portal to the storyboard
    const cp = D.carpet; b.box('rug', '#b2302a', [cp.x, 0.004, -3.1], [cp.w, 0.008, 5.6]); for (const s of [-1, 1]) b.box('rug', '#f2b234', [cp.x + s * (cp.w / 2 - 0.08), 0.006, -3.1], [0.06, 0.008, 5.5]);
    // director's chair (faces -z; its back with the name faces the corridor)
    const cx = Ch.x, cz = Ch.z;
    for (const s of [-1, 1]) { const x = cx + s * 0.27; b.tube('wood', '#ffffff', [x, 0.02, cz - 0.23], [x, 0.45, cz + 0.21], 0.02); b.tube('wood', '#ffffff', [x, 0.02, cz + 0.23], [x, 0.45, cz - 0.21], 0.02);
      b.tube('wood', '#ffffff', [x, 0.45, cz + 0.21], [x, 1.12, cz + 0.25], 0.02); b.tube('wood', '#ffffff', [x, 0.45, cz - 0.21], [x + s * 0.02, 0.68, cz - 0.21], 0.018); b.box('wood', '#ffffff', [x + s * 0.02, 0.69, cz + 0.01], [0.06, 0.035, 0.5]); }
    b.box('cloth', '#d0532f', [cx, 0.465, cz], [0.54, 0.025, 0.44]); b.box('cloth', '#d0532f', [cx, 0.93, cz + 0.24], [0.6, 0.3, 0.02]);
    // side table: round top on a post
    b.geo('wood', G.cyl, '#ffffff', [Tb.x, Tb.h, Tb.z], [Tb.r, 0.04, Tb.r]); b.geo('metal', G.taper, '#3a3a44', [Tb.x, Tb.h / 2, Tb.z], [0.04, Tb.h, 0.04]); b.geo('metal', G.flare, '#3a3a44', [Tb.x, 0.03, Tb.z], [0.22, 0.06, 0.22]);
    // dolly track + dolly + film camera (pointing +x, two magazine reels on top)
    const zr = Dl.z, cam = Dl.cam; for (const dz of [-0.16, 0.16]) b.box('metal', '#5a6270', [(Dl.x0 + Dl.x1) / 2, 0.035, zr + dz], [Dl.x1 - Dl.x0, 0.03, 0.035]);
    for (let x = Dl.x0 + 0.12; x < Dl.x1; x += 0.36) b.box('wood', '#ffffff', [x, 0.012, zr], [0.08, 0.024, 0.5]);
    b.box('col', '#3a3a44', [cam, 0.14, zr], [0.78, 0.07, 0.58]); for (const dx of [-0.3, 0.3]) for (const dz of [-0.16, 0.16]) b.geo('metal', G.cyl, '#2a2630', [cam + dx, 0.09, zr + dz], [0.05, 0.05, 0.05], [Math.PI / 2, 0, 0]);
    b.geo('metal', G.taper, '#4a4a56', [cam, 0.56, zr], [0.07, 0.8, 0.07]); b.box('metal', '#3a3a44', [cam, 0.98, zr], [0.16, 0.08, 0.16]); b.tube('metal', '#4a4a56', [cam - 0.08, 0.98, zr], [cam - 0.5, 0.86, zr + 0.18], 0.016);
    b.geo('cam', rb(0.44, 0.27, 0.2, 0.04), '#2a2630', [cam, 1.15, zr]); b.geo('cam', G.cyl, '#2a2630', [cam + 0.32, 1.13, zr], [0.07, 0.22, 0.07], [0, 0, Math.PI / 2]);
    b.geo('cam', G.cone4, '#3a3442', [cam + 0.5, 1.13, zr], [0.13, 0.16, 0.13], [0, Math.PI / 4, Math.PI / 2]); b.geo('glass', G.cyl, '#5a7ab0', [cam + 0.43, 1.13, zr], [0.058, 0.01, 0.058], [0, 0, Math.PI / 2]);
    for (const [dx, y] of [[-0.08, 1.42], [0.16, 1.4]]) { b.geo('col', G.cyl, '#3a3442', [cam + dx, y, zr], [0.14, 0.06, 0.14], [Math.PI / 2, 0, 0]); b.geo('col', G.cyl, '#c9ccd2', [cam + dx, y, zr + 0.032], [0.03, 0.01, 0.03], [Math.PI / 2, 0, 0]); }
    b.geo('cam', G.cyl, '#2a2630', [cam - 0.26, 1.2, zr - 0.06], [0.03, 0.1, 0.03], [0, 0, Math.PI / 2]); b.box('col', '#e8483a', [cam + 0.1, 1.26, zr + 0.101], [0.03, 0.03, 0.004]);
    // film light on a tripod (back-left corner) aimed at the floor mark
    const fl: V3 = [D.light[0], 0, D.light[1]], head: V3 = [D.light[0], 1.95, D.light[1]], aim: V3 = [D.mark[0], 0.9, D.mark[1] + 1.2], dir = new THREE.Vector3(aim[0] - head[0], aim[1] - head[1], aim[2] - head[2]).normalize();
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.5; b.tube('metal', '#3a3a44', [fl[0] + Math.cos(a) * 0.38, 0.01, fl[2] + Math.sin(a) * 0.38], [fl[0], 0.85, fl[2]], 0.016); }
    b.tube('metal', '#4a4a56', [fl[0], 0.8, fl[2]], [head[0], head[1] - 0.1, head[2]], 0.02);
    const hb: V3 = [head[0] - dir.x * 0.16, head[1] - dir.y * 0.16, head[2] - dir.z * 0.16], hf: V3 = [head[0] + dir.x * 0.16, head[1] + dir.y * 0.16, head[2] + dir.z * 0.16];
    b.tube('cam', '#2a2630', hb, hf, 0.17, G.cyl);
    // actor's floor mark (orange tape X)
    for (const a of [0.78, -0.78]) b.box('paint', '#f2992a', [D.mark[0], 0.004, D.mark[1]], [0.44, 0.006, 0.07], [0, a, 0]);
    const M = {...contentMats('#c8844a', 8), cork: toonV({map: drawCork()}), cam: toonV({emissive: new THREE.Color('#0c0a10')}), paint: toonV({emissive: new THREE.Color('#2a1a0a')}), rug: toonV()};
    const out = b.meshes(M, {ink: {...CONTENT_INK, ...RUG_INK, cork: 0.8, cam: 0.8}, cast: ['col', 'wood', 'metal', 'cam', 'cloth', 'paper']});
    const cardM = cards.map((_, i) => basicMat(arabicTex(() => drawShotCard(i)), 0.95));
    const backM = basicMat(arabicTex(() => drawArabicSign(['المخرج'], {w: 512, h: 238, bg: '#d0532f', fg: '#fbf3e0', border: '#f2b234'})), 0.97);
    const lensM = new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.95, 1.5)}), lensQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    return {out, cards, cardM, backM, lensM, lensQ, lensP: [hf[0] + dir.x * 0.005, hf[1] + dir.y * 0.005, hf[2] + dir.z * 0.005] as V3, dir};
  }, []);
  const D = DIRECTOR, C = D.cards, Tb = D.table;
  return <RoomBase k="director" position={position}>
    <Prims o={S.out} />
    {S.cards.map((c, i) => <mesh key={i} geometry={G.plane} material={S.cardM[i]} position={c.p} rotation={[0, 0, c.r]} scale={[C.w - 0.025, C.h - 0.02, 1]} />)}
    <mesh geometry={G.plane} material={S.backM} position={[D.chair.x, 0.93, D.chair.z + 0.252]} scale={[0.56, 0.26, 1]} />
    <Clapperboard position={[Tb.x - 0.08, Tb.h + 0.02, Tb.z - 0.08]} rotation={[-0.22, 0.25, 0]} open={clapOpen} />
    <group position={[Tb.x + 0.12, Tb.h + 0.157, Tb.z + 0.12]} rotation={[0, -0.6, 0]}><Megaphone rotation={[-Math.PI / 2, 0, 0]} /></group>
    {light && <><mesh geometry={G.circ} material={S.lensM} position={S.lensP} quaternion={S.lensQ} scale={0.15} />
      <Halo p={[S.lensP[0] + S.dir.x * 0.08, S.lensP[1] + S.dir.y * 0.08, S.lensP[2] + S.dir.z * 0.08]} s={1.4} col="#ffe2b0" o={0.8} /></>}
  </RoomBase>;
};

// =================================================================================== INSPECT «المفتّش»
export type CounterP = {position?: V3; count: number; digits?: number; arabic?: boolean; w?: number; h?: number; label?: string};
/** wall-mounted digital counter: dark housing, red LED digits (repainted whenever `count` changes), optional Arabic label plate on top */
export const Counter: React.FC<CounterP> = ({position, count, digits = 4, arabic = false, w = 2.4, h = 0.84, label}) => {
  useArabicFont();
  const T = useMemo(() => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * (h - 0.16) / (w - 0.16)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const housing = (() => { const b = new Build(); b.geo('col', rb(w, h, 0.14, 0.08), '#2a2630', [0, 0, 0]); b.box('col', '#4a4458', [0, -h / 2 - 0.035, -0.02], [w * 0.5, 0.05, 0.08]); return b.meshes({col: toonV({emissive: new THREE.Color('#0c0a10')})}, {ink: {col: 1}}); })();
    const screen = new THREE.MeshBasicMaterial({map: t, color: new THREE.Color(1.15, 1.15, 1.15)});
    return {c, t, housing, screen}; }, [w, h]);
  useMemo(() => { if (!isBrowser) return; arabicTex(() => { paintCounter(T.c, count, {digits, arabic}); T.t.needsUpdate = true; return T.t; }); }, [count, digits, arabic, T]);
  const labelM = useMemo(() => label ? basicMat(arabicTex(() => drawArabicSign([label], {w: 1024, h: 180, bg: '#2a2630', fg: '#fbf3e0', border: '#e8483a'})), 0.95) : null, [label]);
  return <group position={position}>
    <Prims o={T.housing} /><mesh geometry={G.plane} material={T.screen} position={[0, 0, 0.072]} scale={[w - 0.16, h - 0.16, 1]} />
    <Halo p={[0, 0, 0.3]} s={w * 1.2} col="#ff5a3a" o={0.18} />
    {labelM && <mesh geometry={G.plane} material={labelM} position={[0, h / 2 + 0.17, 0.0]} scale={[w * 0.7, w * 0.7 * 180 / 1024, 1]} />}
  </group>;
};
export const RoomInspect: React.FC<RoomP & {count?: number; pulled?: number | null; marks?: number[]; arabicDigits?: boolean; counterLabel?: string}> =
  ({position, count = 0, pulled = null, marks, arabicDigits = false, counterLabel}) => {
  const mk = marks ?? [1, 1, 2, 1, 1, 2, 1, 1, 2, 1], key = mk.join('');
  const S = useMemo(() => {
    const b = new Build(), T = INSPECT.table, Sh = INSPECT.shelf, mx = INSPECT.magnifier.x, Mt = INSPECT.mat;
    rugRect(b, Mt.x, Mt.z, Mt.w, Mt.d, ['#3d4a66', '#f2b234', '#4f6286'], 0.16);
    const L = lightDesk(b, T, {side: '#e9e6df', rim: '#f4f2ec', apron: '#f2992a'});
    // magnifier stand: post at the back edge, arm over to the ring; the big glass is turned to the corridor over frame 8 (a ✗)
    const F = faceCam(0.45), s = 1.5, P = L.at(mx, 0.03, 0.2), post: V3 = [mx + 0.4, L.yb, L.zb - 0.05], top: V3 = [mx + 0.4, L.yb + 0.38, L.zb - 0.05], ringTop = addV(P, F.v, 0.12 * s + 0.025);
    b.geo('metal', G.cyl, '#3a3a44', [post[0], post[1] + 0.02, post[2]], [0.08, 0.04, 0.08]); b.tube('metal', '#4a4a56', post, top, 0.016); b.tube('metal', '#4a4a56', top, ringTop, 0.014); b.geo('metal', G.sph, '#3a3a44', top, [0.026, 0.026, 0.026]);
    // archive shelf unit: sides, back, plinth, boards
    const sx0 = Sh.x0, sx1 = Sh.x1, szc = (Sh.z0 + Sh.z1) / 2, sd = Sh.z1 - Sh.z0;
    for (const x of [sx0 + 0.02, sx1 - 0.02]) b.box('wood', '#ffffff', [x, Sh.h / 2, szc], [0.04, Sh.h, sd]);
    b.box('col', '#f4ead6', [(sx0 + sx1) / 2, Sh.h / 2, Sh.z0 + 0.01], [sx1 - sx0, Sh.h, 0.02]); b.box('col', '#3d4a66', [(sx0 + sx1) / 2, 0.19, szc + 0.01], [sx1 - sx0 - 0.06, 0.36, sd - 0.02]);
    for (const y of [...Sh.rows, Sh.h - 0.02]) b.box('wood', '#ffffff', [(sx0 + sx1) / 2, y - 0.015, szc], [sx1 - sx0, 0.03, sd]);
    // bin with crumpled film
    const [bxp, bzp] = INSPECT.bin; b.geo('col', G.bucket, '#2a5f9a', [bxp, 0.2, bzp], [0.18, 0.4, 0.18]); for (let k = 0; k < 3; k++) b.geo('col', new THREE.TorusGeometry(0.06, 0.012, 6, 12, 4.5), '#2a2230', [bxp + (k - 1) * 0.06, 0.42 + k * 0.02, bzp + (k % 2) * 0.04], [1, 1, 1], [k * 0.8, k * 1.3, 0.4]);
    const out = b.meshes({...contentMats('#8a6a4a', 12), rug: toonV()}, {ink: {...CONTENT_INK, ...RUG_INK}, cast: ['col', 'wood', 'metal']});
    const strip = drawFilmStrip(10, {seed: 6, marks: mk}), stripM = basicMat(strip, 1.02), lens = frameOf(strip, 8, 10);
    const headM = basicMat(arabicTex(() => drawArabicSign(['الأرشيف'], {w: 512, h: 160, bg: '#2a5f9a', fg: '#fbf3e0', border: '#f2b234'})), 0.95);
    return {out, stripM, lens, headM, L, P, s, magRot: F.rot, magPos: addV(P, F.v, -0.23 * s)};
  }, [key]);
  const T = INSPECT.table, Cn = INSPECT.counter, Sh = INSPECT.shelf;
  return <RoomBase k="inspect" position={position}>
    <Prims o={S.out} />
    <mesh geometry={G.plane} material={S.stripM} position={S.L.at(T.x, 0.0, 0.012)} rotation={S.L.rot} scale={[2.8, 0.35, 1]} />
    <Halo p={S.L.at(T.x, 0, 0.15)} s={3.0} col="#e8f4ff" o={0.38} />
    <Magnifier position={S.magPos} rotation={S.magRot} s={S.s} lens={S.lens} />
    <Counter position={[Cn.x, Cn.y, Z1 + 0.075]} count={count} arabic={arabicDigits} w={Cn.w} h={Cn.h} label={counterLabel} />
    <mesh geometry={G.plane} material={S.headM} position={[(Sh.x0 + Sh.x1) / 2, Sh.h + 0.16, Sh.z1 - 0.02]} scale={[0.95, 0.3, 1]} />
    {Array.from({length: TAPES}, (_, i) => { const p = tapeAt(i), out = pulled === i;
      return <Tape key={i} label={'v' + (i + 1)} col={['#f2992a', '#3f9a8c', '#e8483a', '#f2b234', '#5b7fb5'][i % 5]} s={TAPE_S}
        position={out ? [p[0], p[1] + 0.05, p[2] + 0.3] : p} rotation={out ? [0.25, 0.14, 0.04] : [-0.13, 0, 0]} />; })}
  </RoomBase>;
};

// =================================================================================== JUDGE «الحكم»
export const RoomJudge: React.FC<RoomP & {tvA?: number; tvB?: number; cards?: string[]}> = ({position, tvA = 1, tvB = 1, cards}) => {
  const cv = cards ?? ['١٠', '٩', '٨'], key = cv.join('|');
  const S = useMemo(() => {
    const b = new Build(), J = JUDGE, Pf = J.platform, Bn = J.bench, bzc = (Bn.z0 + Bn.z1) / 2;
    // red carpet runner from the portal to the bench
    const cp = J.carpet; b.box('rug', '#a82a2a', [cp.x, 0.004, -2.25], [cp.w, 0.008, 4.0]); for (const s of [-1, 1]) b.box('rug', '#e8b64a', [cp.x + s * (cp.w / 2 - 0.08), 0.006, -2.25], [0.06, 0.008, 3.9]);
    // platform + bench (front panels, gold trim, top slab)
    b.box('wood', '#ffffff', [0, Pf.h / 2, (Pf.z0 + Pf.z1) / 2], [2 * Pf.hx, Pf.h, Pf.z1 - Pf.z0]); b.box('col', '#8a2a2a', [0, Pf.h + 0.004, (Pf.z0 + Pf.z1) / 2], [2 * Pf.hx - 0.3, 0.008, Pf.z1 - Pf.z0 - 0.3]);
    b.box('wood', '#ffffff', [0, Bn.h / 2, bzc], [2 * Bn.hx, Bn.h, Bn.z1 - Bn.z0]); b.box('col', '#5a3420', [0, Bn.h + 0.025, bzc + 0.03], [2 * Bn.hx + 0.14, 0.05, Bn.z1 - Bn.z0 + 0.16]);
    b.box('gold', '#e8b64a', [0, Bn.h - 0.06, Bn.z1 + 0.012], [2 * Bn.hx - 0.1, 0.04, 0.02]);
    for (const x of [-1.3, 1.3]) b.box('col', '#9a6a42', [x, 0.55, Bn.z1 + 0.012], [1.0, 0.7, 0.025]);
    b.box('col', '#9a6a42', [0, 0.55, Bn.z1 + 0.012], [1.2, 0.7, 0.025]);
    // three high-back chairs (oxblood leather), the middle one taller
    J.seats.forEach((x, i) => { const hb = i === 1 ? 1.5 : 1.25, zb = J.seatZ - 0.4; b.geo('leather', rb(0.66, hb, 0.14, 0.12), '#8a2e2e', [x, Pf.h + 0.45 + hb / 2, zb]); b.box('leather', '#7a2626', [x, Pf.h + 0.44, J.seatZ - 0.15], [0.6, 0.1, 0.5]);
      b.geo('gold', G.sph, '#e8b64a', [x - 0.26, Pf.h + 0.45 + hb, zb], [0.04, 0.04, 0.04]); b.geo('gold', G.sph, '#e8b64a', [x + 0.26, Pf.h + 0.45 + hb, zb], [0.04, 0.04, 0.04]); });
    // TVs on stands (A right, B left), label posts
    const tvs = [J.tvA, J.tvB].map((t) => { const g = new THREE.Matrix4().makeRotationY(t.ry).premultiply(new THREE.Matrix4().makeTranslation(t.x, 0, t.z)); b.base.copy(g);
      b.geo('metal', G.flare, '#3a3a44', [0, 0.03, 0], [0.28, 0.06, 0.28]); b.geo('metal', G.taper, '#4a4a56', [0, J.tv.y / 2, 0], [0.04, J.tv.y, 0.04]);
      b.geo('cam', rb(J.tv.w + 0.1, J.tv.h + 0.1, 0.1, 0.05), '#2a2630', [0, J.tv.y, 0]); b.tube('metal', '#4a4a56', [0, J.tv.y + J.tv.h / 2 + 0.04, -0.02], [0, J.tv.y + J.tv.h / 2 + 0.26, -0.02], 0.014);
      b.box('col', '#e8b64a', [0, J.tv.y + J.tv.h / 2 + 0.46, -0.03], [0.4, 0.4, 0.03]); b.base.identity(); return g; });
    // gavel + sound block (right end of the bench), card holder (left end)
    const [gx, gz] = J.gavel, ty = Bn.h + 0.05; b.geo('wood', G.cyl, '#ffffff', [gx, ty + 0.015, gz], [0.08, 0.03, 0.08]);
    b.geo('wood', G.cyl, '#ffffff', [gx - 0.05, ty + 0.07, gz + 0.02], [0.04, 0.15, 0.04], [0.3, 0.2, Math.PI / 2]); b.geo('gold', G.cyl, '#e8b64a', [gx - 0.05, ty + 0.07, gz + 0.02], [0.042, 0.03, 0.042], [0.3, 0.2, Math.PI / 2]);
    b.tube('wood', '#ffffff', [gx - 0.02, ty + 0.08, gz + 0.03], [gx + 0.2, ty + 0.02, gz + 0.12], 0.013);
    const [hx, hz] = J.cards; b.box('wood', '#ffffff', [hx, ty + 0.04, hz], [0.32, 0.08, 0.12]);
    const out = b.meshes({...contentMats('#8a5a32', 14), leather: toonV({emissive: new THREE.Color('#1a0808')}), gold: toonV({emissive: new THREE.Color('#3a2808')}), cam: toonV({emissive: new THREE.Color('#0c0a10')}), rug: toonV()},
      {ink: {...CONTENT_INK, ...RUG_INK, leather: 1, gold: 0.6, cam: 0.8}, cast: ['col', 'wood', 'metal', 'leather', 'gold', 'cam']});
    const emblemM = basicMat(drawScalesEmblem(), 0.95, {transparent: true, alphaTest: 0.3}), sealM = basicMat(drawScalesEmblem('#e8b64a', '#5a3420'), 0.92, {transparent: true, alphaTest: 0.3});
    const scrM = [new THREE.MeshBasicMaterial({map: drawTVGlow('#ffd9a0', '#f2992a')}), new THREE.MeshBasicMaterial({map: drawTVGlow('#c8f2ea', '#2f9a8c')})];
    const labM = ['أ', 'ب'].map((t) => basicMat(arabicTex(() => drawArabicSign([t], {w: 256, h: 256, bg: '#fbf3e0', fg: '#241726', border: '#e8b64a'})), 0.97));
    return {out, emblemM, sealM, scrM, labM, tvs};
  }, [key]);
  const J = JUDGE, Bn = J.bench, ty = Bn.h + 0.05, lv = [tvA, tvB];
  S.scrM.forEach((m, i) => { const k = 0.35 + 1.0 * Math.max(0, Math.min(1, lv[i])); m.color.setRGB(k, k, k); });
  return <RoomBase k="judge" position={position}>
    <Prims o={S.out} />
    <mesh geometry={G.plane} material={S.emblemM} position={[0, J.emblem.y, Z1 + 0.015]} scale={J.emblem.r * 2} />
    <mesh geometry={G.plane} material={S.sealM} position={[0, 0.58, Bn.z1 + 0.027]} scale={0.46} />
    {[J.tvA, J.tvB].map((t, i) => <group key={i} position={[t.x, 0, t.z]} rotation={[0, t.ry, 0]}>
      <mesh geometry={G.plane} material={S.scrM[i]} position={[0, J.tv.y, 0.052]} scale={[J.tv.w, J.tv.h, 1]} />
      <mesh geometry={G.plane} material={S.labM[i]} position={[0, J.tv.y + J.tv.h / 2 + 0.46, -0.013]} scale={[0.36, 0.36, 1]} />
      <Halo p={[0, J.tv.y, 0.25]} s={1.6} col={i ? '#a8f0e0' : '#ffd090'} o={0.32 * Math.max(0, Math.min(1, lv[i]))} />
    </group>)}
    {cv.map((v, i) => <ScoreCard key={i} value={v} col={['#f2992a', '#3f9a8c', '#e8483a'][i % 3]} s={0.6} position={[J.cards[0] + (1 - i) * 0.13, ty + 0.06, J.cards[1] + (i - 1) * 0.015]} rotation={[-0.08, 0, (i - 1) * 0.2]} />)}
  </RoomBase>;
};
