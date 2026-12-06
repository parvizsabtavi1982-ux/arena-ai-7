// ENGINE kit "desert": small story props - SodaCan (generic red, no brand), CigaretteButt, Ashtray (round / car dash),
// Phone (glowing, ringing), Torch (flashlight + beam), JerryCan (sit-on metal can), Stone (low flat rock).
// Sizes are real-world x `s` (cans / butts default slightly oversized so they read at phone size). All inked, night-ready.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawSodaLabel, drawPhoneScreen} from '../../look/draw';
import {Build, G, Prims, Halo, Beam, toonV, toonC, blobMat, rb, rng, INK, type V3} from './kit';
import {JERRY, STONE} from './desertData';

const CACHE = new Map<string, THREE.Object3D[]>();
const built = (key: string, f: () => THREE.Object3D[]) => { let o = CACHE.get(key); if (!o) { o = f(); CACHE.set(key, o); } return o; };
const cloneAll = (o: THREE.Object3D[]) => o.map((x) => x.clone());   // same geometry / materials, own transform

// ---------------- SodaCan ----------------
export type SodaCanP = {p: V3; ry?: number; lying?: boolean; s?: number; butt?: boolean; dent?: number};
/** generic red soda can, 12 cm (x s, default 1.4); lying = on its side; butt = a cigarette butt stuck in the opening */
export const SodaCan: React.FC<SodaCanP> = ({p, ry = 0, lying = false, s = 1.4, butt = false, dent = 0}) => {
  const o = useMemo(() => cloneAll(built('can' + dent.toFixed(2), () => {
    const b = new Build(), H = 0.122, Rr = 0.033;
    const body = new THREE.CylinderGeometry(Rr, Rr, H - 0.02, 20, 4, true); if (dent > 0) { const P = body.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = P.getY(i); const w = Math.max(0, x / Rr) * Math.exp(-(y * y) / 0.0008); P.setX(i, x - w * dent * 0.012); } body.computeVertexNormals(); }
    b.geo('label', body, '#ffffff', [0, H / 2, 0]);
    b.geo('metal', new THREE.CylinderGeometry(Rr * 0.86, Rr, 0.012, 20), '#c9ccd2', [0, H - 0.004, 0]); b.geo('metal', new THREE.CylinderGeometry(Rr, Rr * 0.88, 0.01, 20), '#b8bcc4', [0, 0.005, 0]);
    b.geo('metal', G.cyl, '#d8dbe0', [0, H + 0.0025, 0], [Rr * 0.84, 0.002, Rr * 0.84]); b.box('dark', '#2a2830', [0.008, H + 0.004, 0], [0.012, 0.002, 0.008]); b.box('metal', '#a8acb4', [-0.006, H + 0.005, 0], [0.016, 0.002, 0.01]);
    return b.meshes({label: toonV({map: drawSodaLabel()}), metal: toonV({emissive: new THREE.Color('#14161c')}), dark: toonV()}, {ink: {label: 0.55, metal: 0.4}}); })), [dent]);
  return <group position={p} rotation={[0, ry, 0]} scale={s}>
    <group rotation={lying ? [0, 0, Math.PI / 2] : [0, 0, 0]} position={lying ? [0.061, 0.033, 0] : [0, 0, 0]}><Prims o={o} />
      {butt && <group position={[0.004, 0.128, 0.002]} rotation={[0.3, 0, 0.5]}><Butt lit={0} /></group>}</group>
    <mesh geometry={G.circ} material={blobMat()} rotation={[-Math.PI / 2, 0, 0]} position={[lying ? 0 : 0, 0.002, 0]} scale={lying ? [0.075, 0.04, 1] : [0.045, 0.045, 1]} />
  </group>;
};

// ---------------- CigaretteButt ----------------
const Butt: React.FC<{lit?: number; len?: number}> = ({lit = 0, len = 0.5}) => {
  const o = useMemo(() => cloneAll(built('butt' + len.toFixed(2), () => {
    const b = new Build(), r = 0.0042, f = 0.022, pl = 0.008 + 0.04 * len;
    b.geo('filter', G.cyl, '#d9963e', [0, f / 2, 0], [r, f, r]); b.geo('paper', G.cyl, '#f6f2ea', [0, f + pl / 2, 0], [r * 0.98, pl, r * 0.98]); b.geo('col', G.cyl, '#b8b0a8', [0, f + pl + 0.002, 0], [r * 0.92, 0.004, r * 0.92]);
    b.geo('col', G.cyl, '#f0e6c8', [0, f + 0.0015, 0], [r * 1.02, 0.0012, r * 1.02]);
    return b.meshes({filter: toonV({emissive: new THREE.Color('#2a1404')}), paper: toonV({emissive: new THREE.Color('#202020')}), col: toonV()}, {ink: {filter: 0.35, paper: 0.35}}); })), [len]);
  const tipY = 0.022 + 0.008 + 0.04 * len + 0.003;
  return <group><Prims o={o} />{lit > 0.01 && <><mesh geometry={G.sph} material={new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 0.8, 0.2)})} position={[0, tipY, 0]} scale={0.0045} /><Halo p={[0, tipY, 0]} s={0.08 * lit} col="#ff8a3a" o={0.9} /></>}</group>;
};
export type CigaretteButtP = {p: V3; ry?: number; s?: number; lit?: number; len?: number; upright?: boolean};
/** cigarette butt (default lying on the ground, x1.6); lit = glowing ember; len = 0 short butt .. 1 whole cigarette */
export const CigaretteButt: React.FC<CigaretteButtP> = ({p, ry = 0, s = 1.6, lit = 0, len = 0.3, upright = false}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}><group rotation={upright ? [0, 0, 0] : [0, 0, -Math.PI / 2]} position={upright ? [0, 0, 0] : [-0.02, 0.0042, 0]}><Butt lit={lit} len={len} /></group></group>);

// ---------------- Ashtray ----------------
export type AshtrayP = {p: V3; ry?: number; kind?: 'round' | 'dash'; butts?: number; s?: number; open?: number};
/** round amber-glass ashtray, or a car-dashboard segment with a pull-out tray (open 0..1); butts lie in it */
export const Ashtray: React.FC<AshtrayP> = ({p, ry = 0, kind = 'round', butts = 3, s = 1, open = 1}) => {
  const o = useMemo(() => cloneAll(built('ash' + kind, () => {
    const b = new Build();
    if (kind === 'round') { b.geo('glass', G.bucket, '#e09a3a', [0, 0.018, 0], [0.06, 0.036, 0.06]); b.geo('dark', G.cyl, '#5a3a24', [0, 0.034, 0], [0.047, 0.004, 0.047]);
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; b.box('dark', '#5a3a24', [Math.cos(a) * 0.056, 0.036, Math.sin(a) * 0.056], [0.024, 0.008, 0.012], [0, -a, 0]); } }
    else { b.geo('dark', rb(0.5, 0.18, 0.26, 0.03), '#2e2b33', [0, 0.09, 0]); b.box('dark', '#3a3640', [0, 0.19, -0.02], [0.5, 0.04, 0.24]);
      b.box('col', '#18161c', [0.0, 0.07, 0.131], [0.16, 0.05, 0.01]); for (const x of [-0.17, 0.17]) b.geo('col', G.cyl, '#4a4650', [x, 0.12, 0.13], [0.03, 0.01, 0.03], [Math.PI / 2, 0, 0]);
      b.box('col', '#5ab0c8', [0.0, 0.14, 0.131], [0.12, 0.03, 0.005]); }
    return b.meshes({glass: toonV({emissive: new THREE.Color('#3a1a04')}), dark: toonV(), col: toonV()}, {ink: {glass: 0.6, dark: 0.7}}); })), [kind]);
  const tray = kind === 'dash' ? 0.1 * open : 0, rnd = rng(7);
  const bs = Array.from({length: butts}, (_, i) => { const a = rnd() * 6.28, r = rnd() * 0.022; return {x: Math.cos(a) * r, z: Math.sin(a) * r, ry: rnd() * 6.28, len: rnd() * 0.25}; });
  return <group position={p} rotation={[0, ry, 0]} scale={s}><Prims o={o} />
    {kind === 'dash' && <group position={[0, 0.07, 0.08 + tray]}><mesh geometry={G.box} material={toonC('#3a3640')} position={[0, -0.012, 0]} scale={[0.15, 0.03, 0.11]} castShadow />
      <mesh geometry={G.box} material={toonC('#4a4650')} position={[0, 0.0, 0.056]} scale={[0.16, 0.05, 0.012]} />
      <mesh geometry={G.box} material={toonC('#8a8478')} position={[0, 0.004, 0]} scale={[0.13, 0.004, 0.09]} />
      {bs.map((q, i) => <group key={i} position={[q.x * 1.6, 0.008, q.z * 1.2]} rotation={[0, q.ry, 0]}><CigaretteButt p={[0, 0, 0]} s={1.1} len={q.len} /></group>)}</group>}
    {kind === 'round' && bs.map((q, i) => <group key={i} position={[q.x, 0.037, q.z]} rotation={[0, q.ry, 0.12]}><CigaretteButt p={[0, 0, 0]} s={1.1} len={q.len} /></group>)}
  </group>;
};

// ---------------- Phone ----------------
export type PhoneP = {p: V3; ry?: number; rx?: number; screen?: 'call' | 'on' | 'off'; ringing?: boolean; t?: number; name?: string; s?: number; flat?: boolean};
/** smartphone with a glowing screen; ringing = buzz shake + pulsing ring arcs + glow. flat = lying screen-up */
export const Phone: React.FC<PhoneP> = ({p, ry = 0, rx = 0, screen = 'call', ringing = false, t = 0, name, s = 1.4, flat = false}) => {
  const body = useMemo(() => cloneAll(built('phone', () => { const b = new Build(); b.geo('col', rb(0.076, 0.156, 0.009, 0.011), '#1c1b22'); b.box('col', '#3a3842', [0.039, 0.03, 0], [0.004, 0.025, 0.004]); return b.meshes({col: toonV({emissive: new THREE.Color('#0a0a10')})}, {ink: {col: 0.5}}); })), []);
  const scr = useMemo(() => new THREE.MeshBasicMaterial({map: drawPhoneScreen(screen, name), color: new THREE.Color(1.25, 1.25, 1.25)}), [screen, name]);
  const arc = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.8, 1.4), transparent: true, depthWrite: false}), []);
  const buzz = ringing ? (Math.sin(t * 9) > 0.2 ? 1 : 0) : 0, shake = buzz * 0.06 * Math.sin(t * 95), pulse = (t * 1.6) % 1;
  arc.opacity = ringing ? 1 - pulse : 0;
  return <group position={p} rotation={[flat ? -Math.PI / 2 : rx, ry, 0]} scale={s}>
    <group rotation={[0, 0, shake]}><Prims o={body} />
      <mesh geometry={G.plane} material={scr} position={[0, 0, 0.0051]} scale={[0.068, 0.146, 1]} />
      {screen !== 'off' && <Halo p={[0, 0, 0.02]} s={0.32} col={screen === 'call' ? '#9fe8d8' : '#b8c8ff'} o={0.55} />}
      {ringing && [-1, 1].map((sd) => [0, 1].map((k) => <mesh key={sd + '_' + k} geometry={new THREE.TorusGeometry(0.06 + k * 0.03 + pulse * 0.03, 0.004, 4, 12, 1.2)} material={arc} position={[sd * 0.02, 0.03, 0]} rotation={[0, 0, sd > 0 ? -0.6 : Math.PI - 0.6]} />))}
    </group></group>;
};

// ---------------- Torch ----------------
export type TorchP = {p: V3; aim: V3; on?: boolean; len?: number; r?: number; light?: boolean; s?: number; col?: string};
/** flashlight at p pointing at `aim` (world/local of the parent): body, lens glow, additive beam; light = a real spot light */
export const Torch: React.FC<TorchP> = ({p, aim, on = true, len, r, light = true, s = 1, col = '#fff2d0'}) => {
  const o = useMemo(() => cloneAll(built('torch', () => { const b = new Build(); b.geo('col', G.taper, '#2a2630', [0, -0.1, 0], [0.024, 0.2, 0.024]); b.geo('col', G.flare, '#f2b234', [0, 0.02, 0], [0.042, 0.06, 0.042], [Math.PI, 0, 0]);
    b.box('col', '#c8432a', [0.022, -0.05, 0], [0.008, 0.03, 0.014]); for (let k = 0; k < 4; k++) b.geo('col', G.cyl, '#3a3640', [0, -0.15 + k * 0.02, 0], [0.026, 0.006, 0.026]);
    return b.meshes({col: toonV()}, {ink: {col: 0.6}}); })), []);
  const d = new THREE.Vector3(aim[0] - p[0], aim[1] - p[1], aim[2] - p[2]), L = len ?? d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const tip = new THREE.Vector3(0, 0.052 * s, 0).applyQuaternion(q), tp: V3 = [p[0] + tip.x, p[1] + tip.y, p[2] + tip.z], dn = d.clone().normalize(), end: V3 = [tp[0] + dn.x * L, tp[1] + dn.y * L, tp[2] + dn.z * L];
  const tgt = useMemo(() => new THREE.Object3D(), []); tgt.position.set(...aim);
  return <>
    <group position={p} quaternion={q} scale={s}><Prims o={o} /><mesh geometry={G.circ} material={on ? new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.3, 2.0)}) : toonC('#d8dde4')} position={[0, 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.036} /></group>
    {on && <><Halo p={tp} s={0.45 * s} col={col} o={0.95} /><Beam p={tp} to={end} r={r ?? L * 0.22} col={col} o={0.24} />
      {light && <><primitive object={tgt} /><spotLight position={tp} target={tgt} color={col} intensity={18} distance={Math.max(6, L * 2)} decay={1.2} angle={0.3} penumbra={0.5} userData={{night: true}} /></>}</>}
  </>;
};

// ---------------- JerryCan ----------------
export type JerryCanP = {p: V3; ry?: number; col?: string; s?: number; lying?: boolean};
/** metal fuel / water can, 0.47 m tall (0.35 x 0.17 footprint): X-embossed sides, 3 handles, spout cap. Seat height ~0.47 */
export const JerryCan: React.FC<JerryCanP> = ({p, ry = 0, col = '#4f7a4a', s = 1, lying = false}) => {
  const o = useMemo(() => cloneAll(built('jerry' + col, () => {
    const b = new Build(), {w, h, d} = JERRY, bh = h - 0.05;
    b.geo('paint', rb(w, bh, d, 0.03), col, [0, bh / 2, 0]);
    for (const sd of [-1, 1]) { for (const a of [0.62, -0.62]) b.box('paint', col, [0, bh / 2, sd * (d / 2 + 0.004)], [0.025, Math.hypot(w * 0.8, bh * 0.8) * 0.92, 0.012], [0, 0, a]); b.box('paint', col, [0, bh / 2, sd * (d / 2 + 0.002)], [w * 0.86, bh * 0.86, 0.006]); }
    for (const x of [-0.09, 0, 0.09]) b.geo('dark', new THREE.TorusGeometry(0.03, 0.009, 6, 10, Math.PI), '#2e3a2e', [x, bh, 0], [1, 1.2, 1], [0, Math.PI / 2, 0]);
    b.geo('dark', G.cyl, '#3a3a34', [w / 2 - 0.05, bh + 0.025, 0], [0.026, 0.05, 0.026], [0, 0, -0.35]); b.geo('dark', G.cyl, '#c8432a', [w / 2 - 0.035, bh + 0.05, 0], [0.028, 0.02, 0.028], [0, 0, -0.35]);
    return b.meshes({paint: toonV({emissive: new THREE.Color('#0c100c')}), dark: toonV()}, {ink: {paint: 0.9, dark: 0.6}}); })), [col]);
  return <group position={p} rotation={[0, ry, 0]} scale={s}>
    <mesh geometry={G.circ} material={blobMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[0.26, 0.16, 1]} />
    <group rotation={lying ? [Math.PI / 2, 0, 0] : [0, 0, 0]} position={lying ? [0, JERRY.d / 2, -(JERRY.h - 0.05) / 2] : [0, 0, 0]}><Prims o={o} /></group></group>;
};

// ---------------- Stone ----------------
export type StoneP = {p: V3; ry?: number; s?: number; col?: string; seed?: number};
/** low flat rock, 0.62 x 0.26 x 0.46 m (x s): sittable */
export const Stone: React.FC<StoneP> = ({p, ry = 0, s = 1, col = '#9a8670', seed = 1}) => {
  const o = useMemo(() => cloneAll(built('stone' + col + seed, () => { const b = new Build(), rnd = rng(seed * 5 + 1);
    b.geo('col', G.dode, col, [0, STONE.h * 0.42, 0], [STONE.w / 2, STONE.h * 0.62, STONE.d / 2], [rnd() * 0.2, rnd(), rnd() * 0.2]);
    b.geo('col', G.dode, '#857462', [STONE.w * 0.32, 0.06, STONE.d * 0.2], [0.09, 0.07, 0.08], [rnd(), rnd(), 0]);
    const out = b.meshes({col: toonV()}, {ink: {col: 0.9}}); return out; })), [col, seed]);
  return <group position={p} rotation={[0, ry, 0]} scale={s}><Prims o={o} /></group>;
};
