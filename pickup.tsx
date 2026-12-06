// ENGINE kit "desert": modern single-cab pickup (Hilux-like silhouette, no brand): lower body + greenhouse, open bed with a
// hinged tailgate and its two chains, spinning wheels, headlights (lens glow, halos, beams, optional real spot lights),
// optional front dent, subtle dried stains in the bed / on the chain, optional driver card in the cab.
// Local frame = engine CarP: front = +x = world (cos ry, -sin ry), driver on the left = -z; origin = ground under the wheelbase centre.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawGrille, drawPlate, drawStain, drawScratch} from '../../look/draw';
import {Build, G, Prims, Halo, Beam, toonV, toonC, blobMat, rb, glowTex, INK, type V3} from './kit';
import {PICKUP} from './desertData';
export {PICKUP};

export type PickupP = {
  p: V3; ry?: number; col?: string;
  /** wheel angle (rad, e.g. CarP.spin) - or give speed (m/s) and t (s) */
  spin?: number; speed?: number; t?: number;
  headlights?: boolean; beams?: boolean; lightCast?: boolean;   // lens glow + taillights / additive cones / real spot lights
  dent?: number; dentSide?: 1 | -1;          // front bumper dent 0..1 (dentSide +1 = local +z / passenger side)
  bloodStains?: number;                      // 0..1 dried dark stains in the bed + tailgate + chain (subtle)
  tailgate?: number;                         // 0 closed .. 1 open (horizontal)
  driver?: boolean | string;                 // cut-out driver in the cab (string = thobe colour)
  butts?: number;                            // cigarette butts in the dash ashtray (visible through the windshield in close-ups)
  dust?: number;                             // 0..1 sand puffs behind the wheels (needs t)
  cam?: THREE.Vector3;                       // for the driver card to face the camera
};
const R = PICKUP.wheelR, AX = [PICKUP.axleF, PICKUP.axleR], WZ = PICKUP.wheelZ;
const arch = (cx: number, r: number, y0: number, back2front: boolean, n = 9): [number, number][] => {
  const a0 = Math.asin(Math.max(-1, Math.min(1, (y0 - R) / r))), o: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const u = back2front ? 1 - i / n : i / n, a = a0 + (Math.PI - 2 * a0) * u; o.push([cx + r * Math.cos(a), R + r * Math.sin(a)]); } return o; };
const extrude = (pts: [number, number][], depth: number, bevel: number) => {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const q of pts.slice(1)) s.lineTo(...q); s.closePath();
  return new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2, curveSegments: 4});
};
const glassTex = () => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#6f8fc0'); gr.addColorStop(1, '#2a3a5e'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(70, 0); g.lineTo(96, 0); g.lineTo(40, 128); g.lineTo(14, 128); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.moveTo(104, 0); g.lineTo(112, 0); g.lineTo(56, 128); g.lineTo(48, 128); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const driverTex = (thobe: string) => { const c = document.createElement('canvas'); c.width = 300; c.height = 360; const g = c.getContext('2d')!; g.lineJoin = g.lineCap = 'round';
  const f = (col: string, lw = 9) => { g.save(); g.translate(4, 6); g.fillStyle = INK; g.fill(); g.restore(); g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
  g.beginPath(); g.moveTo(40, 360); g.quadraticCurveTo(46, 236, 150, 226); g.quadraticCurveTo(254, 236, 260, 360); g.closePath(); f(thobe);
  g.beginPath(); g.ellipse(150, 150, 78, 76, 0, 0, 7); f('#fdf9f6');
  g.beginPath(); g.moveTo(60, 270); g.quadraticCurveTo(58, 150, 82, 100); g.quadraticCurveTo(150, 40, 218, 100); g.quadraticCurveTo(242, 150, 240, 270); g.lineTo(214, 262); g.quadraticCurveTo(220, 160, 196, 118); g.quadraticCurveTo(150, 96, 104, 118); g.quadraticCurveTo(80, 160, 86, 262); g.closePath();
  g.save(); f('#f6f1ea'); g.clip(); g.strokeStyle = 'rgba(200,50,40,.85)'; g.lineWidth = 6; for (let k = -300; k < 300; k += 22) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 300, 300); g.stroke(); g.beginPath(); g.moveTo(k + 300, 0); g.lineTo(k, 300); g.stroke(); } g.restore();
  g.beginPath(); g.ellipse(150, 92, 74, 18, 0, 0, 7); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; for (const d of [-26, 26]) { g.beginPath(); g.ellipse(150 + d, 158, 8, 12, 0, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(132, 196); g.quadraticCurveTo(150, 190, 166, 194); g.lineWidth = 6; g.stroke();
  g.lineWidth = 12; for (const d of [-26, 26]) { g.beginPath(); g.moveTo(150 + d - 18, 132 - (d > 0 ? 2 : 6)); g.lineTo(150 + d + 16, 132 - (d > 0 ? 6 : 2)); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

type Parts = {body: THREE.Object3D[]; wheel: THREE.Object3D[]; tail: THREE.Object3D[]; mats: Record<string, THREE.Material>};
const CACHE = new Map<string, Parts>();
function build(col: string, dent: number, ds: number, lit: boolean): Parts {
  const key = `${col}|${dent.toFixed(2)}|${ds}|${lit}`; const hit = CACHE.get(key); if (hit) return hit;
  const b = new Build(), DK = '#3a3640', TR = '#2b2830';
  // ---- lower body (side profile with the front wheel arch, hood dipping to the grille, belt line) ----
  const low: [number, number][] = [[-0.64, 0.5], ...arch(AX[0], 0.46, 0.5, true), [2.08, 0.5], [2.14, 0.64], [2.14, 0.92], [2.06, 0.99], [1.6, 1.035], [0.98, 1.065], [-0.58, 1.1], [-0.64, 1.05]];
  const lg = extrude(low, 1.62, 0.05); lg.translate(0, 0, -0.81); b.geo('paint', lg, col);
  // ---- greenhouse: roof slab, pillars, cab back ----
  const roof = extrude([[0.55, 1.59], [0.32, 1.68], [-0.42, 1.7], [-0.6, 1.63], [-0.6, 1.57], [0.5, 1.555]], 1.46, 0.04); roof.translate(0, 0, -0.73); b.geo('paint', roof, col);
  for (const s of [-1, 1]) { b.tube('paint', col, [0.97, 1.08, s * 0.77], [0.54, 1.59, s * 0.73], [0.045, 0.035], G.box); b.box('paint', col, [-0.6, 1.34, s * 0.75], [0.1, 0.52, 0.08]); }
  b.box('paint', col, [-0.62, 1.34, 0], [0.06, 0.5, 1.5]);
  // ---- bed: floor, side walls (profile with the rear arch), rail caps, taillights ----
  b.box('dark', '#4a4650', [-1.44, 0.56, 0], [1.44, 0.12, 1.56]);
  const side: [number, number][] = [[-0.7, 0.5], ...arch(AX[1], 0.46, 0.5, false), [-2.1, 0.5], [-2.18, 0.62], [-2.18, 1.04], [-2.12, 1.1], [-0.72, 1.1], [-0.7, 1.05]];
  for (const s of [-1, 1]) { const sg = extrude(side, 0.06, 0.02); sg.translate(0, 0, s > 0 ? 0.78 : -0.84); b.geo('paint', sg, col);
    b.box('dark', TR, [-1.44, 1.125, s * 0.8], [1.42, 0.04, 0.14]); b.box('lampR', '#ffffff', [-2.2, 0.86, s * 0.8], [0.04, 0.26, 0.1]); }
  // ---- underbody, bumpers, grille, lights, mirrors, flares, seams ----
  b.box('dark', TR, [0, 0.4, 0], [4.0, 0.16, 1.3]);
  b.box('dark', '#55525c', [-2.2, 0.43, 0], [0.18, 0.15, 1.62]);
  b.box('dark', TR, [2.12, 0.37, 0], [0.2, 0.08, 1.5]);
  b.box('grille', '#ffffff', [2.165, 0.8, 0], [0.06, 0.28, 1.0], undefined, 'keep');
  for (const s of [-1, 1]) { const hit = dent > 0.05 && s === ds, push = hit ? 0.06 * dent : 0;
    b.geo('dark', rb(0.32, 0.15, 0.08, 0.04), DK, [2.19 - push, 0.86 - push * 0.4, s * 0.64], [1, 1, 1], [0, Math.PI / 2 + (hit ? 0.25 * s : 0), hit ? -0.12 : 0]);
    b.geo(lit && !hit ? 'lamp' : 'lens', G.box, hit ? '#7a7f8a' : '#ffffff', [2.235 - push, 0.86 - push * 0.4, s * 0.64], [0.02, 0.1, 0.26], [0, hit ? 0.25 * s : 0, hit ? -0.12 : 0]);
    if (hit) { b.tube('seam', INK, [2.25 - push, 0.83, s * 0.56], [2.25 - push, 0.9, s * 0.7], 0.005); b.tube('seam', INK, [2.25 - push, 0.9, s * 0.6], [2.25 - push, 0.84, s * 0.72], 0.005); }
    b.geo('dark', new THREE.CylinderGeometry(0.42, 0.42, 0.16, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), '#4a4650', [AX[1], R, s * 0.69]);   // wheel well inside the bed
    b.box('dark', TR, [0.86, 1.18, s * 0.92], [0.05, 0.03, 0.1]); b.geo('dark', rb(0.16, 0.13, 0.05, 0.03), TR, [0.84, 1.22, s * 0.99], [1, 1, 1], [0, 0, 0]);
    for (const x of AX) b.geo('dark', new THREE.TorusGeometry(0.47, 0.05, 6, 14, Math.PI), TR, [x, R, s * 0.86], [1, 1, 1]);
    b.box('seam', INK, [-0.56, 0.8, s * 0.862], [0.012, 0.58, 0.01]); b.box('seam', INK, [0.98, 0.79, s * 0.862], [0.012, 0.5, 0.01]); b.box('dark', TR, [-0.38, 0.97, s * 0.87], [0.12, 0.03, 0.02]); }
  // interior seen through the glass: dash, seats, wheel, ashtray slot
  b.box('dark', '#2e2b33', [0.78, 1.06, 0], [0.34, 0.12, 1.44]); for (const z of [-0.3, 0.3]) b.box('dark', '#4a4552', [-0.45, 1.02, z], [0.12, 0.62, 0.48]);
  b.geo('dark', new THREE.TorusGeometry(0.15, 0.022, 6, 16), '#1e1c22', [0.6, 1.17, -0.3], [1, 1, 1], [0, Math.PI / 2, 0.45]); b.box('dark', '#18161c', [0.74, 0.985, 0.02], [0.1, 0.03, 0.12]);
  // ---- front bumper (dentable: subdivided, pushed in around the dent centre) ----
  const bb = new THREE.BoxGeometry(0.2, 0.28, 1.78, 4, 6, 28); b.geo('paint', bb, col, [2.16, 0.51, 0]);
  if (dent > 0.01) { const g = b.B.paint[b.B.paint.length - 1], P = g.attributes.position, zc = ds * PICKUP.dent[2], yc = PICKUP.dent[1];
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (x < 2.1) continue; const w = Math.exp(-((z - zc) ** 2) / 0.07 - ((y - yc) ** 2) / 0.05);
      P.setX(i, x - dent * w * (0.2 + 0.04 * Math.sin(z * 37 + y * 21))); P.setY(i, y - dent * w * 0.035 * Math.sin(z * 25)); P.setZ(i, z - dent * w * 0.03 * Math.sign(z - zc) * -1); }
    g.computeVertexNormals();
    b.tube('seam', INK, [2.02, 1.0, ds * 0.36], [1.78, 1.04, ds * 0.6], 0.008); b.tube('seam', INK, [2.13, 0.92, ds * 0.42], [2.04, 0.99, ds * 0.58], 0.008); }
  // ---- materials + meshes ----
  const glowW = new THREE.Color(2.2, 2.0, 1.6), glowR = new THREE.Color(1.8, 0.25, 0.2);
  const mats: Record<string, THREE.Material> = {
    paint: toonV({emissive: new THREE.Color('#0c0c14')}), dark: toonV(), seam: new THREE.MeshBasicMaterial({vertexColors: true}),
    grille: toonV({map: drawGrille()}), lens: toonV({color: '#e8eef6', emissive: new THREE.Color('#202838')}), lamp: new THREE.MeshBasicMaterial({color: glowW, vertexColors: true}),
    lampR: lit ? new THREE.MeshBasicMaterial({color: glowR, vertexColors: true}) : toonV({color: '#b02a24'}),
  };
  const body = b.meshes(mats, {ink: {paint: 1.1, dark: 0.9, grille: 0.8}, cast: ['paint', 'dark', 'grille']});
  // wheel (axis along z): tyre, sidewall, rim, 6 spokes, hub
  const w = new Build(); w.geo('tyre', G.cyl, '#2a2630', [0, 0, 0], [R, 0.26, R], [Math.PI / 2, 0, 0]); w.geo('tyre', G.cyl, '#3a3640', [0, 0, 0], [R * 0.82, 0.265, R * 0.82], [Math.PI / 2, 0, 0]);
  w.geo('rim', G.cyl, '#c9ccd4', [0, 0, 0], [0.22, 0.27, 0.22], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; for (const s of [-1, 1]) w.box('rim', '#6a6e78', [Math.cos(a) * 0.12, Math.sin(a) * 0.12, s * 0.137], [0.16, 0.035, 0.01], [0, 0, a]); }
  for (const s of [-1, 1]) w.geo('rim', G.cyl, '#8a8e98', [0, 0, s * 0.138], [0.05, 0.01, 0.05], [Math.PI / 2, 0, 0]);
  const wheel = w.meshes({tyre: toonV(), rim: toonV({emissive: new THREE.Color('#151820')})}, {ink: {tyre: 1}});
  // tailgate (local to its hinge at (-2.19, 0.5)): panel, handle, crease, plate
  const t = new Build(); t.box('paint', col, [0, 0.28, 0], [0.08, 0.56, 1.56]); t.box('dark', TR, [-0.045, 0.47, 0], [0.02, 0.05, 0.3]); t.box('seam', INK, [-0.042, 0.36, 0], [0.01, 0.012, 1.4]);
  t.box('plate', '#ffffff', [-0.044, 0.17, 0], [0.012, 0.13, 0.42], undefined, 'keep');
  const tail = t.meshes({...mats, plate: toonV({map: drawPlate()})}, {ink: {paint: 1.1, dark: 0.8}, cast: ['paint']});
  const parts = {body, wheel, tail, mats}; CACHE.set(key, parts); return parts;
}
let _gl: {glass: THREE.Material; plate: THREE.Material; stain: THREE.Material[]; scratch: THREE.Material; chain: THREE.Material; chainS: THREE.Material; link: THREE.BufferGeometry; driver: Map<string, THREE.Material>; dust: THREE.SpriteMaterial[]} | null = null;
const GL = () => (_gl ??= {
  glass: new THREE.MeshBasicMaterial({map: glassTex(), transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide}),
  plate: lookToon({map: drawPlate()}), stain: [7, 19, 33].map((s) => lookToon({map: drawStain(s), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3})),
  scratch: lookToon({map: drawScratch(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3}),
  chain: lookToon({color: '#a8aeb8', emissive: new THREE.Color('#14161c')}), chainS: lookToon({color: '#5e2a24'}),
  link: new THREE.TorusGeometry(0.016, 0.0045, 5, 10).scale(1, 1.55, 1), driver: new Map(),
  dust: Array.from({length: 20}, () => new THREE.SpriteMaterial({map: glowTex(), color: '#d8b888', transparent: true, depthWrite: false, opacity: 0.6})),
});
const winShape = (() => { const s = new THREE.Shape(); s.moveTo(0.94, 1.1); s.lineTo(0.55, 1.565); s.lineTo(-0.55, 1.565); s.lineTo(-0.55, 1.1); s.closePath(); return new THREE.ShapeGeometry(s); })();
const shieldGeo = (() => { const g = new THREE.BufferGeometry(), a: V3 = [0.96, 1.085, -0.74], b2: V3 = [0.555, 1.585, -0.7], c: V3 = [0.555, 1.585, 0.7], d: V3 = [0.96, 1.085, 0.74];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b2, ...c, ...a, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0], 2)); g.computeVertexNormals(); return g; })();

/** chain from A to B (local), length L: links along a sagging curve */
const Chain: React.FC<{a: V3; b: V3; L: number; stained: number}> = ({a, b, L, stained}) => {
  const M = GL(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = A.distanceTo(B), sag = Math.sqrt(Math.max(0, L * L - d * d)) * 0.5;
  const ctrl = A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, -sag * 1.6, 0)), curve = new THREE.QuadraticBezierCurve3(A, ctrl, B), n = Math.round(L / 0.026);
  return <>{Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n, p = curve.getPoint(u), tg = curve.getTangent(u), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i % 2 ? Math.PI / 2 : 0));
    const st = stained > 0.05 && u > 0.25 && u < 0.25 + 0.5 * stained && i % 3 !== 1; return <mesh key={i} geometry={M.link} material={st ? M.chainS : M.chain} position={p} quaternion={q} castShadow />; })}</>;
};

export const Pickup: React.FC<PickupP> = (c) => {
  const col = c.col ?? '#f4f1ea', dent = c.dent ?? 0, ds = c.dentSide ?? 1, lit = !!c.headlights, P = useMemo(() => build(col, dent, ds, lit), [col, dent, ds, lit]), M = GL();
  const spin = c.spin ?? ((c.speed ?? 0) * (c.t ?? 0)) / R, tg = Math.min(1, Math.max(0, c.tailgate ?? 0)) * Math.PI / 2, bl = c.bloodStains ?? 0;
  const tip = (z: number): V3 => [-2.19 - 0.54 * Math.sin(tg), 0.5 + 0.54 * Math.cos(tg), z];
  const drv = typeof c.driver === 'string' ? c.driver : '#f6f3ec'; let drvM: THREE.Material | null = null;
  if (c.driver) { drvM = M.driver.get(drv) ?? null; if (!drvM) { drvM = new THREE.MeshBasicMaterial({map: driverTex(drv), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}); M.driver.set(drv, drvM); } }
  const seat = PICKUP.seatDriver, dryaw = c.cam ? Math.atan2(c.cam.x - c.p[0], c.cam.z - c.p[2]) - (c.ry ?? 0) : 0;
  const ry = c.ry ?? 0, dust = c.dust ?? 0, tt = c.t ?? 0;
  return (
    <group position={c.p} rotation={[0, ry, 0]}>
      <mesh geometry={G.circ} material={blobMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[2.5, 1.05, 1]} />
      <Prims o={P.body} />
      {/* glass: windshield, side windows, rear window */}
      <mesh geometry={shieldGeo} material={M.glass} renderOrder={5} />
      {[-1, 1].map((s) => <mesh key={s} geometry={winShape} material={M.glass} position={[0, 0, s * 0.775]} renderOrder={5} />)}
      <mesh geometry={G.plane} material={M.glass} position={[-0.655, 1.36, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[1.2, 0.36, 1]} renderOrder={5} />
      <mesh geometry={G.plane} material={M.plate} position={[2.28, 0.47, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.42, 0.13, 1]} />
      {/* wheels */}
      {AX.map((x) => [-1, 1].map((s) => <group key={x + '_' + s} position={[x, R, s * WZ]} rotation={[0, 0, -spin]}><Prims o={P.wheel} /></group>))}
      {/* tailgate + chains */}
      <group position={[-2.19, 0.5, 0]} rotation={[0, 0, tg]}><Prims o={P.tail} />
        {bl > 0.02 && <mesh geometry={G.plane} material={M.stain[2]} position={[0.042, 0.3, 0.2]} rotation={[0, Math.PI / 2, 0]} scale={[0.7, 0.42, 1]} />}</group>
      {[-1, 1].map((s) => <Chain key={s} a={[-2.1, 1.0, s * 0.72]} b={tip(s * 0.72)} L={0.82} stained={s > 0 ? bl : bl * 0.4} />)}
      {/* dried stains in the bed (subtle) */}
      {bl > 0.02 && [[-1.7, 0.15, 0.9, 0.3, 0], [-1.15, -0.25, 0.7, -0.6, 1], [-2.0, -0.35, 0.5, 1.2, 2]].map(([x, z, s, r, k], i) => {
        const m = M.stain[k as number] as THREE.MeshToonMaterial; m.opacity = Math.min(1, bl * 1.1);
        return <mesh key={i} geometry={G.plane} material={m} position={[x as number, 0.623, z as number]} rotation={[-Math.PI / 2, 0, r as number]} scale={[s as number, (s as number) * 0.8, 1]} renderOrder={4} />; })}
      {dent > 0.05 && <mesh geometry={G.plane} material={M.scratch} position={[2.265 - dent * 0.16, 0.55, ds * 0.48]} rotation={[0, Math.PI / 2, 0]} scale={[0.6, 0.3, 1]} renderOrder={4} />}
      {/* cigarette butts in the dash ashtray */}
      {(c.butts ?? 0) > 0 && Array.from({length: c.butts!}, (_, i) => <mesh key={'b' + i} geometry={G.cyl8} material={i % 2 ? toonC('#e0a050') : toonC('#f2ede2')} position={[0.74 + (i % 2) * 0.02, 1.01, 0.02 + (i - 1) * 0.025]} rotation={[0, 0, Math.PI / 2 + i * 0.4]} scale={[0.006, 0.05, 0.006]} />)}
      {/* driver card */}
      {drvM && <mesh geometry={G.plane} material={drvM} position={[seat[0], 1.1, seat[2]]} rotation={[0, dryaw, 0]} scale={[0.56, 0.67, 1]} />}
      {/* headlights ON: halos, beams, optional real lights; taillight halos */}
      {lit && PICKUP.headlights.map(([x, y, z], i) => (dent > 0.05 && Math.sign(z) === ds) ? null : <React.Fragment key={i}>
        <Halo p={[x + 0.08, y, z]} s={1.0} col="#fff1cf" o={0.95} />
        {c.beams !== false && <Beam p={[x + 0.05, y, z]} to={[x + 9, -0.4, z * 1.6]} r={1.7} o={0.2} />}
        {c.lightCast && <SpotL p={[x + 0.05, y, z]} to={[x + 10, 0, z * 1.3]} />}
      </React.Fragment>)}
      {lit && [-1, 1].map((s) => <Halo key={'t' + s} p={[-2.24, 0.86, s * 0.8]} s={0.5} col="#ff4a3a" o={0.7} />)}
      {/* dust puffs behind the wheels */}
      {dust > 0.01 && AX.flatMap((x, xi) => [-1, 1].map((s, si) => Array.from({length: 5}, (_, k) => { const u = ((tt * 1.6 + k / 5 + (x > 0 ? 0.3 : 0)) % 1);
        const m = M.dust[xi * 10 + si * 5 + k]; m.opacity = dust * 0.55 * (1 - u); return <sprite key={x + '_' + s + '_' + k} material={m} position={[x - 0.3 - u * 1.8, 0.2 + u * 0.8, s * (WZ + 0.1 + u * 0.4)]} scale={[0.5 + u * 1.4, 0.4 + u * 1.1, 1]} />; })))}
    </group>
  );
};
const SpotL: React.FC<{p: V3; to: V3}> = ({p, to}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []); tgt.position.set(...to);
  return <><primitive object={tgt} /><spotLight position={p} target={tgt} color="#ffe9c4" intensity={40} distance={22} decay={1.3} angle={0.48} penumbra={0.65} userData={{night: true}} /></>;
};
