// ENGINE kit "desert": the Saudi police station - StationRoom (interior: two-tone walls, long wooden bench, grey metal desk,
// ceiling fan, tube light, door, barred night window, notice board, Arabic sign «مركز الشرطة», coffee corner) and StationYard
// (night exterior: white single-storey building, lit doorway + canopy sign, floodlight pole, painted bays on tarmac).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawRoomWall, drawTerrazzo, drawWood, drawNotice, drawPapers, drawClock, drawNightWindow, drawArabicSign, drawPlaster, drawAsphalt, drawSidewalk, drawLitDoor, drawLitWindow, drawFloral} from '../../look/draw';
import {Build, G, Prims, Halo, Beam, toonV, natMats, NAT_INK, palm, rb, arabicTex, useArabicFont, type V3} from './kit';
import {ROOM, YARD} from './desertData';

const IRON = '#2e2a33', SIGN = ['مركز الشرطة'];
const lathe = (pts: [number, number][], seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// ======================================================================= STATION ROOM
export type StationRoomP = {position?: V3; door?: number; t?: number; fan?: boolean; front?: boolean; ceiling?: boolean; lamp?: boolean; tube?: boolean};
export const StationRoom: React.FC<StationRoomP> = ({position, door = 0, t = 0, fan = true, front = false, ceiling = true, lamp = true, tube = true}) => {
  useArabicFont();
  const S = useMemo(() => {
    const b = new Build(), R = ROOM, hx = R.w / 2, hz = R.d / 2, T = R.wallT, H = R.h, W = R.window, D = R.door;
    // ---- shell ----
    b.box('floor', '#ffffff', [0, -0.05, 0], [R.w + 0.4, 0.1, R.d + 0.4], undefined, 1.2);
    const wx0 = W.x - W.w / 2, wx1 = W.x + W.w / 2, wy0 = W.y - W.h / 2, wy1 = W.y + W.h / 2;
    const back = (x0: number, x1: number, y0: number, y1: number) => b.box('wall', '#ffffff', [(x0 + x1) / 2, (y0 + y1) / 2, -hz - T / 2], [x1 - x0, y1 - y0, T]);
    back(-hx - T, wx0, 0, H); back(wx1, hx + T, 0, H); back(wx0, wx1, 0, wy0); back(wx0, wx1, wy1, H);
    const dz0 = D.z - D.w / 2, dz1 = D.z + D.w / 2, left = (z0: number, z1: number, y0: number, y1: number) => b.box('wallS', '#ffffff', [-hx - T / 2, (y0 + y1) / 2, (z0 + z1) / 2], [T, y1 - y0, z1 - z0]);
    left(-hz - T, dz0, 0, H); left(dz1, hz + T, 0, H); left(dz0, dz1, D.h, H);
    b.box('wallS', '#ffffff', [hx + T / 2, H / 2, 0], [T, H, R.d + 2 * T]);
    // front wall + ceiling are one-sided planes (seen from inside only) -> cameras outside / above see straight in (cutaway)
    if (front) b.geo('wallIn', G.plane, '#ffffff', [0, H / 2, hz], [R.w, H, 1], [0, Math.PI, 0], 'keep', [R.w, 1]);
    if (ceiling) { b.geo('ceil', G.plane, '#ece6d8', [0, H, 0], [R.w, R.d, 1], [Math.PI / 2, 0, 0]); b.box('col', '#d8d0bc', [0, H - 0.04, -hz + 0.04], [R.w, 0.08, 0.08]); }
    // window: frame, sill, bars
    b.box('col', '#f2ece0', [W.x, wy0 - 0.04, -hz + 0.06], [W.w + 0.3, 0.06, 0.16]);
    for (const [x, y, w, h] of [[W.x, wy1, W.w + 0.12, 0.07], [W.x, wy0, W.w + 0.12, 0.07], [wx0, W.y, 0.07, W.h], [wx1, W.y, 0.07, W.h], [W.x, W.y, 0.04, W.h]]) b.box('col', '#f2ece0', [x, y, -hz - 0.02], [w, h, 0.1]);
    for (let i = 1; i < 6; i++) b.geo('col', G.cyl8, IRON, [wx0 + (W.w * i) / 6, W.y, -hz + 0.03], [0.012, W.h, 0.012]);
    b.box('col', IRON, [W.x, wy0 + 0.25, -hz + 0.03], [W.w, 0.025, 0.025]); b.box('col', IRON, [W.x, wy1 - 0.25, -hz + 0.03], [W.w, 0.025, 0.025]);
    // door frame + corridor beyond
    for (const z of [dz0 - 0.05, dz1 + 0.05]) b.box('wood', '#8a5a34', [-hx + 0.02, D.h / 2, z], [0.2, D.h, 0.1]); b.box('wood', '#8a5a34', [-hx + 0.02, D.h + 0.05, D.z], [0.2, 0.1, D.w + 0.2]);
    b.box('col', '#4a4452', [-hx - 2.2, H / 2, D.z], [0.1, H, 3]); b.box('col', '#5a5460', [-hx - 1.1, -0.04, D.z], [2.2, 0.08, 3]); b.box('col', '#4a4452', [-hx - 1.1, H / 2, D.z - 1.4], [2.2, H, 0.1]);
    // ---- bench (wood slats on tapered iron frames) ----
    const Bn = R.bench, bc = (Bn.x0 + Bn.x1) / 2, bl = Bn.x1 - Bn.x0, bz = (Bn.z0 + Bn.z1) / 2;
    for (let k = 0; k < 3; k++) b.box('wood', '#b8743a', [bc, Bn.seatY - 0.02, Bn.z0 + 0.08 + k * 0.15], [bl, 0.045, 0.13]);
    for (const [y, dz] of [[0.66, 0.0], [0.84, -0.02]]) b.box('wood', '#b8743a', [bc, y, Bn.z0 + 0.02 + dz], [bl, 0.13, 0.04], [-0.12, 0, 0]);
    for (const x of [Bn.x0 + 0.15, bc, Bn.x1 - 0.15]) { b.tube('col', IRON, [x, 0, bz + 0.18], [x, Bn.seatY - 0.05, bz + 0.15], 0.022); b.tube('col', IRON, [x, 0, Bn.z0 + 0.04], [x, 0.92, Bn.z0 + 0.0], 0.022); b.box('col', IRON, [x, Bn.seatY - 0.06, bz], [0.04, 0.03, Bn.z1 - Bn.z0]); }
    // ---- desk (grey metal) + chair + things ----
    const Dk = R.desk, dx = (Dk.x0 + Dk.x1) / 2, dzc = (Dk.z0 + Dk.z1) / 2, dw = Dk.x1 - Dk.x0, dd = Dk.z1 - Dk.z0;
    b.box('metal', '#9aa0a8', [dx, Dk.h - 0.02, dzc], [dw + 0.06, 0.04, dd + 0.06]); b.box('metal', '#7e848e', [dx, Dk.h / 2 + 0.05, Dk.z1 - 0.02], [dw, Dk.h - 0.14, 0.03]);
    b.box('metal', '#868c96', [Dk.x1 - 0.22, (Dk.h - 0.04) / 2, dzc], [0.42, Dk.h - 0.04, dd - 0.04]); for (let k = 0; k < 3; k++) { b.box('col', IRON, [Dk.x1 - 0.22, 0.17 + k * 0.22, Dk.z0 - 0.0], [0.34, 0.01, 0.01]); b.box('col', '#c8ccd4', [Dk.x1 - 0.22, 0.24 + k * 0.22, Dk.z0 - 0.01], [0.1, 0.02, 0.02]); }
    b.box('metal', '#868c96', [Dk.x0 + 0.03, (Dk.h - 0.04) / 2, dzc], [0.04, Dk.h - 0.04, dd - 0.04]);
    const [ox, oz] = R.officer; b.box('col', '#2e3a4a', [ox, 0.48, oz], [0.48, 0.08, 0.46]); b.box('col', '#2e3a4a', [ox, 0.82, oz - 0.24], [0.46, 0.55, 0.07], [0.1, 0, 0]); b.geo('col', G.cyl8, IRON, [ox, 0.24, oz], [0.03, 0.44, 0.03]);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; b.tube('col', IRON, [ox, 0.05, oz], [ox + Math.cos(a) * 0.28, 0.03, oz + Math.sin(a) * 0.28], 0.018); }
    // folders, pen cup, desk phone, lamp
    for (let k = 0; k < 3; k++) b.box('col', ['#c8432a', '#2f6f73', '#e9b64a'][k], [Dk.x0 + 0.22, Dk.h + 0.012 + k * 0.024, Dk.z0 + 0.22], [0.32, 0.022, 0.24], [0, 0.08 * k, 0]);
    b.geo('col', G.cyl, '#2f6f73', [Dk.x1 - 0.18, Dk.h + 0.06, Dk.z1 - 0.18], [0.04, 0.1, 0.04]); for (let k = 0; k < 3; k++) b.tube('col', ['#c8432a', '#2a5f9a', IRON][k], [Dk.x1 - 0.18 + (k - 1) * 0.012, Dk.h + 0.08, Dk.z1 - 0.18], [Dk.x1 - 0.18 + (k - 1) * 0.03, Dk.h + 0.2, Dk.z1 - 0.17], 0.005);
    b.box('col', '#2a2830', [Dk.x1 - 0.42, Dk.h + 0.04, Dk.z1 - 0.2], [0.2, 0.06, 0.22], [0, -0.2, 0]); b.box('col', '#3a3840', [Dk.x1 - 0.42, Dk.h + 0.085, Dk.z1 - 0.2], [0.22, 0.04, 0.07], [0, -0.2, 0]);
    const lx = Dk.x0 + 0.3, lz = Dk.z1 - 0.25; b.geo('col', G.flare, IRON, [lx, Dk.h + 0.02, lz], [0.08, 0.04, 0.08]); b.tube('col', IRON, [lx, Dk.h + 0.04, lz], [lx + 0.05, Dk.h + 0.36, lz - 0.03], 0.012); b.tube('col', IRON, [lx + 0.05, Dk.h + 0.36, lz - 0.03], [lx + 0.2, Dk.h + 0.4, lz + 0.02], 0.012);
    b.geo('shade', G.cone, '#1f6b4a', [lx + 0.24, Dk.h + 0.36, lz + 0.03], [0.09, 0.12, 0.09], [0, 0, -0.5]);
    // ---- side table: thermos + dallah + cups on a tray ----
    const [tx, tz] = R.sideTable; b.box('wood', '#8a5a34', [tx, 0.55, tz], [0.5, 0.04, 0.44]); for (const [ax, az] of [[-0.2, -0.17], [0.2, -0.17], [-0.2, 0.17], [0.2, 0.17]]) b.geo('wood', G.taper, '#7a4a2a', [tx + ax, 0.27, tz + az], [0.025, 0.54, 0.025]);
    b.geo('col', G.cyl, '#c9ccd2', [tx - 0.02, 0.58, tz + 0.02], [0.2, 0.012, 0.2]);
    b.geo('floral', new THREE.CylinderGeometry(0.06, 0.068, 0.3, 16), '#ffffff', [tx - 0.1, 0.74, tz - 0.05]); b.geo('col', new THREE.CylinderGeometry(0.035, 0.055, 0.05, 14), '#d8d2c4', [tx - 0.1, 0.915, tz - 0.05]); b.geo('col', G.cyl, '#c8432a', [tx - 0.1, 0.95, tz - 0.05], [0.03, 0.03, 0.03]);
    b.geo('brass', lathe([[0.0, 0], [0.07, 0.01], [0.085, 0.06], [0.06, 0.13], [0.03, 0.17], [0.035, 0.22], [0.05, 0.25], [0.0, 0.27]]), '#e0b04a', [tx + 0.1, 0.59, tz + 0.02]);
    b.tube('brass', '#e0b04a', [tx + 0.16, 0.66, tz + 0.02], [tx + 0.25, 0.82, tz + 0.02], [0.012, 0.012]); b.geo('brass', G.sph, '#e0b04a', [tx + 0.1, 0.87, tz + 0.02], [0.018, 0.025, 0.018]);
    for (let k = 0; k < 3; k++) b.geo('col', new THREE.CylinderGeometry(0.022, 0.016, 0.035, 10), '#fbf6ea', [tx - 0.02 + (k - 1) * 0.06, 0.605, tz + 0.13], [1, 1, 1]);
    // ---- filing cabinet, split AC, clock, bin ----
    const [cx, cz] = R.cabinet; b.box('metal', '#8a909a', [cx, 0.66, cz], [0.5, 1.32, 0.54]); for (let k = 0; k < 4; k++) { b.box('col', IRON, [cx, 0.32 * k + 0.33, cz + 0.272], [0.46, 0.008, 0.005]); b.box('col', '#c8ccd4', [cx, 0.32 * k + 0.2, cz + 0.28], [0.12, 0.025, 0.02]); }
    b.geo('col', rb(0.9, 0.3, 0.22, 0.06), '#f4f2ec', [hx - 0.12, 2.55, -0.6], [1, 1, 1], [0, Math.PI / 2, 0]); b.box('col', '#5a5e68', [hx - 0.235, 2.45, -0.6], [0.01, 0.03, 0.72]); b.geo('led', G.sph, '#ffffff', [hx - 0.235, 2.6, -0.92], [0.012, 0.012, 0.012]);
    b.geo('col', G.bucket, '#2f6f73', [Dk.x0 - 0.25, 0.17, Dk.z1 - 0.1], [0.13, 0.34, 0.13]);
    // ---- frames for the sign + notice ----
    b.box('wood', '#5a3420', [R.sign.x, R.sign.y, -hz + 0.02], [R.sign.w + 0.1, R.sign.h + 0.1, 0.04]);
    b.box('wood', '#6a3a22', [R.notice.x, R.notice.y, -hz + 0.015], [R.notice.w + 0.06, R.notice.h + 0.06, 0.03]);
    // ---- ceiling fan + tube light fixture ----
    b.geo('col', G.cyl8, '#f2ece0', [R.fan[0], H - 0.1, R.fan[2]], [0.02, 0.2, 0.02]); b.geo('col', G.cyl, '#f2ece0', [R.fan[0], H - 0.22, R.fan[2]], [0.11, 0.1, 0.11]); b.geo('col', G.cyl, '#d8d0c0', [R.fan[0], H - 0.3, R.fan[2]], [0.06, 0.05, 0.06]);
    b.box('col', '#f4f0e6', [R.tube[0], H - 0.05, R.tube[2]], [1.3, 0.06, 0.18]); b.geo(tube ? 'tubeOn' : 'col', G.cyl8, '#ffffff', [R.tube[0], H - 0.11, R.tube[2]], [0.03, 1.2, 0.03], [0, 0, Math.PI / 2]);
    // ---- materials ----
    const wt = drawRoomWall('#efe4c8', '#3f8a80'); wt.repeat.set(1, 1 / 3); const ws = drawRoomWall('#efe4c8', '#3f8a80', {seed: 9}); ws.repeat.set(1, 1 / 3); const wf = drawRoomWall('#efe4c8', '#3f8a80', {seed: 13});
    const M: Record<string, THREE.Material> = {
      col: toonV(), wallIn: toonV({map: wf}), ceil: toonV(), floor: toonV({map: drawTerrazzo()}), wall: toonV({map: wt}), wallS: toonV({map: ws}), wood: toonV({map: drawWood('#c8844a', {planks: 3, seed: 11})}), metal: toonV({emissive: new THREE.Color('#101218')}),
      shade: toonV({side: THREE.DoubleSide}), brass: toonV({emissive: new THREE.Color('#3a2808')}), floral: toonV({map: drawFloral('#c8432a')}),
      tubeOn: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 2.0, 1.85), vertexColors: true}), led: new THREE.MeshBasicMaterial({color: new THREE.Color(0.5, 2.2, 0.8), vertexColors: true}),
    };
    const out = b.meshes(M, {ink: {col: 1, wall: 0.9, wallS: 0.9, wood: 1, metal: 1, shade: 0.8, brass: 0.6, floral: 0.6}, cast: ['col', 'wood', 'metal', 'shade', 'brass', 'floral']});
    // door leaf (hinge at the front edge of the opening, closed leaf runs toward -z)
    const dl = new Build(); dl.box('wood', '#7a4a2a', [0.03, D.h / 2 - 0.01, -D.w / 2], [0.05, D.h - 0.04, D.w - 0.04]);
    for (const [y, h] of [[0.55, 0.7], [1.5, 0.8]]) dl.box('wood', '#6a3e22', [0.06, y, -D.w / 2], [0.02, h, D.w - 0.3]);
    dl.box('col', '#d8b04a', [0.09, 1.05, -D.w + 0.1], [0.04, 0.03, 0.12]); dl.box('col', '#f2ece0', [0.065, 1.95, -D.w / 2], [0.01, 0.14, 0.4]);
    const doorO = dl.meshes(M, {ink: {wood: 1, col: 0.8}});
    const blades = new Build(); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; blades.box('wood', '#8a5a34', [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42], [0.62, 0.012, 0.13], [0, -a, 0.06]); }
    const fanO = blades.meshes(M, {ink: {wood: 0.7}});
    const signM = new THREE.MeshBasicMaterial({map: arabicTex(() => drawArabicSign(SIGN, {w: 1024, h: 272, bg: '#1f6b4a'})), color: new THREE.Color(0.92, 0.92, 0.92)});
    const noteM = lookToon({map: drawNotice(), emissive: new THREE.Color('#1a1410')}), paperM = [3, 8, 13].map((s) => lookToon({map: drawPapers(s), emissive: new THREE.Color('#141414')}));
    const clockM = lookToon({map: drawClock()}), nightM = new THREE.MeshBasicMaterial({map: drawNightWindow()});
    const plaqueM = new THREE.MeshBasicMaterial({map: arabicTex(() => drawArabicSign(['الضابط المناوب'], {w: 512, h: 128, bg: '#f2e3c0', fg: '#241726', border: '#b2391f'})), color: new THREE.Color(0.85, 0.85, 0.85)});
    return {out, doorO, fanO, signM, noteM, paperM, clockM, nightM, plaqueM};
  }, [front, ceiling, tube]);
  const R = ROOM, hz = R.d / 2, Dk = R.desk, lx = Dk.x0 + 0.3, lz = Dk.z1 - 0.25;
  return <group position={position}>
    <Prims o={S.out} />
    <group position={[-R.w / 2 + 0.0, 0, R.door.hingeZ]} rotation={[0, -Math.min(1, Math.max(0, door)) * 1.45, 0]}><Prims o={S.doorO} /></group>
    {fan && <group position={[R.fan[0], R.h - 0.27, R.fan[2]]} rotation={[0, -t * 5.5, 0]}><Prims o={S.fanO} /></group>}
    <mesh geometry={G.plane} material={S.signM} position={[R.sign.x, R.sign.y, -hz + 0.045]} scale={[R.sign.w, R.sign.h, 1]} />
    <mesh geometry={G.plane} material={S.noteM} position={[R.notice.x, R.notice.y, -hz + 0.035]} scale={[R.notice.w, R.notice.h, 1]} />
    <mesh geometry={G.circ} material={S.clockM} position={[-R.w / 2 + 0.02, 2.35, -1.0]} rotation={[0, Math.PI / 2, 0]} scale={0.2} />
    <mesh geometry={G.plane} material={S.nightM} position={[R.window.x, R.window.y, -hz - 0.1]} scale={[R.window.w, R.window.h, 1]} />
    {S.paperM.map((m, i) => <mesh key={i} geometry={G.plane} material={m} position={[Dk.x0 + 0.62 + i * 0.12, Dk.h + 0.003 + i * 0.002, (Dk.z0 + Dk.z1) / 2 + 0.02 - i * 0.03]} rotation={[-Math.PI / 2, 0, -0.2 + i * 0.22]} scale={[0.24, 0.3, 1]} />)}
    <mesh geometry={G.plane} material={S.plaqueM} position={[(Dk.x0 + Dk.x1) / 2, Dk.h - 0.16, Dk.z1 + 0.012]} scale={[0.5, 0.125, 1]} />
    {lamp && <><mesh geometry={G.sph} material={new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.8, 1.1)})} position={[lx + 0.25, Dk.h + 0.31, lz + 0.03]} scale={0.035} /><Halo p={[lx + 0.25, Dk.h + 0.3, lz + 0.03]} s={0.9} col="#ffcf80" o={0.85} /></>}
    {tube && <Halo p={[R.tube[0], R.h - 0.13, R.tube[2]]} s={1.6} col="#e8f6ff" o={0.6} />}
  </group>;
};

// ======================================================================= STATION YARD
export type StationYardP = {position?: V3; lights?: boolean; beams?: boolean; lightCast?: boolean; palms?: boolean};
export const StationYard: React.FC<StationYardP> = ({position, lights = true, beams = true, lightCast = false, palms = true}) => {
  useArabicFont();
  const Y = YARD, S = useMemo(() => {
    const b = new Build(), hw = Y.bw / 2, D = Y.door;
    // ---- building ----
    b.box('plaster', '#ffffff', [0, Y.bh / 2, -Y.bd / 2], [Y.bw, Y.bh, Y.bd]);
    b.box('col', '#8a8a92', [0, 0.2, 0.01], [Y.bw + 0.04, 0.4, 0.04]); b.box('col', '#1f6b4a', [0, Y.bh - 0.35, 0.02], [Y.bw + 0.04, 0.2, 0.04]);
    b.box('plaster', '#f4f1ea', [0, Y.bh + Y.parapet / 2, -Y.bd / 2], [Y.bw + 0.12, Y.parapet, Y.bd + 0.12]); b.box('col', '#d8d4ca', [0, Y.bh + Y.parapet + 0.03, -Y.bd / 2], [Y.bw + 0.2, 0.06, Y.bd + 0.2]);
    b.geo('col', G.cyl, '#f4f2ec', [-4.6, Y.bh + 1.3, -5], [0.75, 1.3, 0.75]); b.geo('col', G.cyl, '#2a5f9a', [-4.6, Y.bh + 1.98, -5], [0.76, 0.08, 0.76]); for (const [x, z] of [[-5.1, -5.5], [-4.1, -5.5], [-5.1, -4.5], [-4.1, -4.5]]) b.box('col', IRON, [x, Y.bh + 0.33, z], [0.08, 0.66, 0.08]);
    for (const x of [3.5, 5.2]) { b.box('col', '#e8e6e0', [x, Y.bh + 0.75, -6.5], [1.0, 0.6, 0.5]); b.geo('col', G.cyl, '#5a5e68', [x, Y.bh + 0.75, -6.24], [0.2, 0.02, 0.2], [Math.PI / 2, 0, 0]); }
    // ---- entrance: frame, canopy on tapered columns, steps ----
    b.box('col', '#3a3640', [0, D.h + 0.06, 0.03], [D.w + 0.24, 0.12, 0.1]); for (const s of [-1, 1]) b.box('col', '#3a3640', [s * (D.w / 2 + 0.06), D.h / 2, 0.03], [0.12, D.h, 0.1]); b.box('col', '#3a3640', [0, D.h / 2, 0.035], [0.05, D.h, 0.08]);
    const C = Y.canopy; b.box('col', '#f4f1ea', [0, C.y + 0.12, C.d / 2], [C.w, 0.24, C.d]); b.box('col', '#1f6b4a', [0, C.y + 0.12, C.d + 0.005], [C.w + 0.02, 0.26, 0.04]);
    for (const s of [-1, 1]) { b.geo('col', G.taper, '#f4f1ea', [s * 1.55, C.y / 2, 1.5], [0.12, C.y, 0.12]); b.geo('col', G.flare, '#c8c4ba', [s * 1.55, 0.12, 1.5], [0.2, 0.24, 0.2]); }
    b.box('col', '#c8c4ba', [0, 0.04, 0.7], [3.0, 0.08, 1.4]);
    // ---- windows: lit (warm) and dark, frames + grilles; split-AC outdoor units ----
    [-6, -3.6, 3.6, 6].forEach((x, i) => { for (const [dx, dy, w, h] of [[0, 1.85, 1.44, 0.08], [0, 0.65, 1.5, 0.1], [-0.68, 1.25, 0.08, 1.2], [0.68, 1.25, 0.08, 1.2]]) b.box('col', '#3a3640', [x + dx, dy, 0.04], [w, h, 0.08]);
      for (let k = 1; k < 5; k++) b.geo('col', G.cyl8, IRON, [x - 0.65 + k * 0.26, 1.25, 0.09], [0.012, 1.18, 0.012]); b.box('col', IRON, [x, 1.25, 0.09], [1.3, 0.02, 0.02]);
      if (i % 2 === 0) { b.box('col', '#ecebe6', [x, 0.32, 0.22], [0.8, 0.5, 0.36]); b.geo('col', G.cyl, '#5a5e68', [x - 0.12, 0.32, 0.405], [0.17, 0.01, 0.17], [Math.PI / 2, 0, 0]); } });
    // ---- sconces by the door ----
    for (const s of [-1, 1]) { b.box('col', IRON, [s * 1.35, 2.25, 0.06], [0.1, 0.2, 0.12]); b.geo(lights ? 'lamp' : 'col', G.sph, lights ? '#ffffff' : '#e8e0c8', [s * 1.35, 2.25, 0.16], [0.07, 0.09, 0.07]); }
    // ---- ground: sidewalk, tarmac, bay lines, hatched walkway ----
    b.box('walk', '#ffffff', [0, 0.025, Y.walkZ / 2], [Y.bw + 3, 0.05, Y.walkZ], undefined, 1.4); b.box('col', '#d8d4ca', [0, 0.035, Y.walkZ], [Y.bw + 3, 0.07, 0.14]);
    const [tx0, tx1] = Y.tarmac.x, [tz0, tz1] = Y.tarmac.z; b.box('tar', '#ffffff', [(tx0 + tx1) / 2, -0.01, (tz0 + tz1) / 2], [tx1 - tx0, 0.04, tz1 - tz0], undefined, 5);   // top at y 0.01 (above the desert floor)
    const [sz0, sz1] = Y.slotZ, edges = new Set<number>(); Y.slots.forEach((x) => { edges.add(+(x - Y.slotW / 2).toFixed(2)); edges.add(+(x + Y.slotW / 2).toFixed(2)); });
    edges.forEach((x) => b.box('paint', '#f4f1ea', [x, 0.014, (sz0 + sz1) / 2], [0.1, 0.008, sz1 - sz0]));
    for (let k = 0; k < 6; k++) b.box('paint', '#f2c23a', [-1.1 + k * 0.44, 0.014, (sz0 + sz1) / 2], [0.12, 0.008, sz1 - sz0 - 0.4], [0, 0.5, 0]);
    // ---- floodlight pole ----
    const [px, , pz] = Y.pole, ph = Y.poleH; b.geo('col', G.taper, '#6a6e78', [px, ph / 2, pz], [0.12, ph, 0.12]); b.geo('col', G.flare, '#5a5e68', [px, 0.25, pz], [0.28, 0.5, 0.28]);
    b.box('col', '#5a5e68', [px, ph - 0.05, pz], [1.4, 0.08, 0.1], [0, 0.78, 0]);
    const heads = [[-0.5, 0.5], [0.5, -0.5]].map(([dx, dz]) => [px + dx * 0.7, ph - 0.15, pz + dz * 0.7] as V3);
    for (const h of heads) { b.box('col', '#3a3e46', h, [0.5, 0.18, 0.36], [0.5, 0.78, 0]); b.geo(lights ? 'lamp' : 'col', G.box, lights ? '#ffffff' : '#d8dde4', [h[0] - 0.05, h[1] - 0.1, h[2] - 0.05], [0.42, 0.02, 0.3], [0.5, 0.78, 0]); }
    if (palms) Y.palms.forEach(([x, z], i) => palm(b, x, z, 6.2 + i * 0.7, 60 + i));
    // ---- materials ----
    const M: Record<string, THREE.Material> = {...natMats(), col: toonV(), plaster: toonV({map: drawPlaster('#f3efe6', 21)}), walk: toonV({map: drawSidewalk('#c4bcae')}), tar: toonV({map: drawAsphalt('#4a4c58')}),
      paint: toonV({emissive: new THREE.Color('#202020')}), lamp: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.0, 1.6), vertexColors: true})};
    const out = b.meshes(M, {ink: {...NAT_INK, col: 1, plaster: 1}, cast: ['col', 'plaster', 'trunk', 'frond', 'bark', 'leaf']});
    const doorM = new THREE.MeshBasicMaterial({map: drawLitDoor(), color: new THREE.Color(1.15, 1.1, 1.05)});
    const litW = [2, 7].map((s) => new THREE.MeshBasicMaterial({map: drawLitWindow(s), color: new THREE.Color(1.1, 1.05, 1)})), darkW = new THREE.MeshBasicMaterial({color: '#28385a'});
    const signM = new THREE.MeshBasicMaterial({map: arabicTex(() => drawArabicSign(SIGN, {w: 1024, h: 200, bg: '#1f6b4a'})), color: new THREE.Color(1.2, 1.2, 1.2)});
    return {out, doorM, litW, darkW, signM, heads};
  }, [lights, palms]);
  const C = Y.canopy;
  return <group position={position}>
    <Prims o={S.out} />
    <mesh geometry={G.plane} material={S.doorM} position={[0, Y.door.h / 2, 0.012]} scale={[Y.door.w, Y.door.h, 1]} />
    {[-6, -3.6, 3.6, 6].map((x, i) => <mesh key={x} geometry={G.plane} material={i === 1 ? S.darkW : S.litW[i % 2]} position={[x, 1.25, 0.012]} scale={[1.3, 1.16, 1]} />)}
    <mesh geometry={G.plane} material={S.signM} position={[0, C.y + 0.12, C.d + 0.03]} scale={[C.w - 0.1, 0.62, 1]} />
    {lights && <>
      {[-1, 1].map((s) => <Halo key={s} p={[s * 1.35, 2.25, 0.22]} s={1.4} col="#ffd38a" o={0.9} />)}
      <Halo p={[0, Y.door.h * 0.6, 0.3]} s={3.2} col="#ffcf80" o={0.35} />
      <Halo p={[0, C.y + 0.12, C.d + 0.2]} s={3.0} col="#9fe8b8" o={0.25} />
      {S.heads.map((h, i) => <React.Fragment key={i}><Halo p={[h[0], h[1] - 0.15, h[2]]} s={2.6} col="#fff1d8" o={0.95} />
        {beams && <Beam p={[h[0], h[1] - 0.15, h[2]]} to={[Y.pickupBay[0] + (i ? 2.5 : -1.5), 0, Y.pickupBay[2] - (i ? 1 : -1.5)]} r={2.4} col="#fff1d8" o={0.12} />}
        {lightCast && <PoleLight p={[h[0], h[1] - 0.2, h[2]]} to={[Y.pickupBay[0], 0, Y.pickupBay[2]]} />}</React.Fragment>)}
    </>}
  </group>;
};
const PoleLight: React.FC<{p: V3; to: V3}> = ({p, to}) => { const tgt = useMemo(() => new THREE.Object3D(), []); tgt.position.set(...to);
  return <><primitive object={tgt} /><spotLight position={p} target={tgt} color="#fff1d8" intensity={260} distance={30} decay={1.4} angle={0.62} penumbra={0.5} castShadow userData={{night: true}} /></>; };
