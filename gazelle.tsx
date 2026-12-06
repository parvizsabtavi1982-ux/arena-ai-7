// ENGINE kit "desert": Arabian sand gazelle as a flat cut-out (same style as the cast: canvas-painted parts, brush-weight ink
// heavier on the lower edge, unlit cards tinted like the characters). Parts: torso (+tail), neck/head (+horns, ears), 4 legs x 2 segments.
// Poses: stand, graze (head down), run (bounding gallop, needs t), fallen (lying, head on the sand, eye closed - cartoon, no blood).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {G, blobMat, INK, type V3} from './kit';

export type GazelleP = {
  p: V3; dir?: 1 | -1;        // +1 faces screen-right (+x of the card), -1 faces left
  run?: number; graze?: number; fallen?: number;   // 0..1 blends (fallen wins)
  t?: number;                 // seconds (run cycle, ear / tail flicks)
  cam?: THREE.Vector3;        // card turns to face the camera (else ry)
  ry?: number; s?: number;    // fixed yaw if no cam; scale (1 = ~1.05 m long, shoulder 0.68 m)
  tint?: THREE.ColorRepresentation; seed?: number;
};
const COAT = '#e8c795', LIGHT = '#f4deb4', BELLY = '#fbf7ee', STRIPE = '#8a5a34', DARK = '#3a2a22', LEGC = '#ecd3a8';
type Pt = {tex: THREE.Texture; w: number; h: number; cx: number; cy: number};
const PPM = 640;
function part(x0: number, y0: number, x1: number, y1: number, draw: (g: CanvasRenderingContext2D) => void): Pt {
  const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * PPM); c.height = Math.ceil((y1 - y0) * PPM);
  const g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; g.translate(-x0 * PPM, y1 * PPM); g.scale(PPM, -PPM); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return {tex: t, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2};
}
/** brush ink: shape shifted down/back in ink under the fill (heavier lower edge) + a thinner top outline */
const inkFill = (g: CanvasRenderingContext2D, path: () => void, col: string, lw = 0.011) => {
  g.save(); g.translate(-0.003, -0.005); g.beginPath(); path(); g.lineWidth = lw * 1.15; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fill(); g.restore();
  g.beginPath(); path(); g.fillStyle = col; g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke(); };
const capsule = (g: CanvasRenderingContext2D, wt: number, wb: number, L: number) => {   // pointing down from (0,0) to (0,-L)
  g.moveTo(-wt / 2, 0); g.lineTo(-wb / 2, -L); g.quadraticCurveTo(0, -L - wb * 0.7, wb / 2, -L); g.lineTo(wt / 2, 0); g.quadraticCurveTo(0, wt * 0.7, -wt / 2, 0); };

let _P: Record<string, Pt> | null = null;
const PARTS = () => (_P ??= (() => {
  const torsoPath = (g: CanvasRenderingContext2D) => { g.moveTo(-0.44, -0.02); g.bezierCurveTo(-0.47, 0.1, -0.36, 0.155, -0.22, 0.135); g.bezierCurveTo(-0.05, 0.115, 0.15, 0.12, 0.3, 0.155);
    g.bezierCurveTo(0.43, 0.15, 0.48, 0.04, 0.45, -0.06); g.bezierCurveTo(0.43, -0.15, 0.3, -0.195, 0.15, -0.18); g.bezierCurveTo(0.0, -0.16, -0.18, -0.2, -0.3, -0.165); g.bezierCurveTo(-0.42, -0.135, -0.45, -0.08, -0.44, -0.02); g.closePath(); };
  const torso = part(-0.6, -0.26, 0.52, 0.22, (g) => {
    inkFill(g, () => { g.moveTo(-0.41, 0.09); g.quadraticCurveTo(-0.53, 0.06, -0.53, -0.07); g.quadraticCurveTo(-0.49, -0.1, -0.45, -0.04); g.closePath(); }, COAT, 0.009);
    g.beginPath(); g.ellipse(-0.525, -0.07, 0.018, 0.03, 0.3, 0, 7); g.fillStyle = DARK; g.fill();
    inkFill(g, () => torsoPath(g), COAT);
    g.save(); g.beginPath(); torsoPath(g); g.clip();
    g.beginPath(); g.moveTo(-0.5, -0.085); g.bezierCurveTo(-0.2, -0.035, 0.1, -0.06, 0.5, -0.03); g.lineTo(0.5, -0.3); g.lineTo(-0.5, -0.3); g.closePath(); g.fillStyle = BELLY; g.fill();
    g.beginPath(); g.moveTo(-0.38, -0.075); g.bezierCurveTo(-0.2, -0.03, 0.1, -0.055, 0.34, -0.035); g.lineWidth = 0.032; g.strokeStyle = STRIPE; g.stroke();
    g.beginPath(); g.ellipse(-0.43, 0.0, 0.07, 0.1, 0.2, 0, 7); g.fillStyle = BELLY; g.fill();
    g.beginPath(); g.ellipse(0.02, 0.09, 0.22, 0.04, -0.02, 0, 7); g.fillStyle = 'rgba(255,240,210,.35)'; g.fill(); g.restore();
    g.beginPath(); torsoPath(g); g.lineWidth = 0.0075; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(-0.24, 0.08); g.quadraticCurveTo(-0.3, -0.04, -0.22, -0.12); g.lineWidth = 0.004; g.strokeStyle = 'rgba(36,23,38,.45)'; g.stroke();
  });
  const head = (open: boolean) => part(-0.12, -0.1, 0.44, 0.8, (g) => {
    const horn = (dx: number, col: string) => { g.beginPath(); g.moveTo(0.12 + dx, 0.42); g.bezierCurveTo(0.02 + dx, 0.55, 0.0 + dx, 0.66, 0.08 + dx, 0.77); g.lineWidth = 0.036; g.strokeStyle = INK; g.stroke(); g.lineWidth = 0.022; g.strokeStyle = col; g.stroke();
      for (let k = 0; k < 6; k++) { const u = 0.15 + k * 0.12, x = 0.12 + dx + (-0.12 + 0.08 * u) * u * 3 * (1 - u) - 0.0, y = 0.42 + u * 0.33; g.beginPath(); g.moveTo(x - 0.012, y); g.lineTo(x + 0.01, y + 0.006); g.lineWidth = 0.004; g.strokeStyle = 'rgba(255,235,200,.45)'; g.stroke(); } };
    horn(0.025, '#2a1e1a'); g.beginPath(); g.ellipse(0.02, 0.5, 0.03, 0.085, 0.55, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(0.025, 0.5, 0.022, 0.075, 0.55, 0, 7); g.fillStyle = '#c9a676'; g.fill();
    inkFill(g, () => { g.moveTo(-0.07, -0.05); g.bezierCurveTo(-0.02, 0.12, 0.03, 0.28, 0.06, 0.38); g.lineTo(0.2, 0.3); g.bezierCurveTo(0.14, 0.18, 0.1, 0.05, 0.08, -0.07); g.closePath(); }, COAT);
    g.beginPath(); g.moveTo(0.06, -0.06); g.bezierCurveTo(0.1, 0.08, 0.13, 0.2, 0.18, 0.3); g.lineTo(0.2, 0.3); g.bezierCurveTo(0.14, 0.18, 0.1, 0.05, 0.08, -0.07); g.closePath(); g.fillStyle = BELLY; g.fill();
    const hp = () => { g.moveTo(0.06, 0.4); g.bezierCurveTo(0.1, 0.46, 0.2, 0.45, 0.26, 0.38); g.bezierCurveTo(0.31, 0.33, 0.37, 0.3, 0.39, 0.27); g.quadraticCurveTo(0.39, 0.235, 0.35, 0.235); g.bezierCurveTo(0.28, 0.24, 0.17, 0.25, 0.1, 0.29); g.quadraticCurveTo(0.04, 0.33, 0.06, 0.4); g.closePath(); };
    inkFill(g, hp, LIGHT);
    g.save(); g.beginPath(); hp(); g.clip(); g.beginPath(); g.moveTo(0.14, 0.43); g.bezierCurveTo(0.22, 0.41, 0.3, 0.35, 0.4, 0.29); g.lineWidth = 0.03; g.strokeStyle = BELLY; g.stroke();
    g.beginPath(); g.moveTo(0.18, 0.355); g.bezierCurveTo(0.24, 0.33, 0.3, 0.3, 0.36, 0.265); g.lineWidth = 0.02; g.strokeStyle = '#a8703e'; g.stroke(); g.restore();
    g.beginPath(); hp(); g.lineWidth = 0.0075; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.ellipse(0.383, 0.265, 0.014, 0.012, 0, 0, 7); g.fillStyle = DARK; g.fill();
    horn(0, '#3a2a22');
    inkFill(g, () => g.ellipse(0.06, 0.5, 0.032, 0.095, 0.5, 0, 7), COAT, 0.008);
    g.beginPath(); g.ellipse(0.065, 0.5, 0.014, 0.06, 0.5, 0, 7); g.fillStyle = '#e8b0a0'; g.fill();
    if (open) { g.beginPath(); g.ellipse(0.19, 0.375, 0.024, 0.017, -0.25, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(0.198, 0.381, 0.006, 0, 7); g.fillStyle = '#fff'; g.fill();
      g.beginPath(); g.moveTo(0.165, 0.395); g.quadraticCurveTo(0.19, 0.405, 0.215, 0.39); g.lineWidth = 0.007; g.strokeStyle = INK; g.stroke(); }
    else { g.beginPath(); g.moveTo(0.168, 0.378); g.quadraticCurveTo(0.19, 0.365, 0.214, 0.372); g.lineWidth = 0.009; g.strokeStyle = INK; g.stroke(); }
  });
  const leg = (wt: number, wb: number, L: number, col: string, hoof: boolean) => part(-0.085, -L - 0.05, 0.085, 0.085, (g) => {
    inkFill(g, () => capsule(g, wt, wb, L), col, 0.008);
    if (hoof) { inkFill(g, () => { g.moveTo(-wb * 0.62, -L + 0.035); g.lineTo(wb * 0.75, -L + 0.035); g.lineTo(wb * 0.95, -L - 0.012); g.lineTo(-wb * 0.62, -L - 0.012); g.closePath(); }, DARK, 0.006); } });
  return {torso, head: head(true), headC: head(false), hU: leg(0.13, 0.042, 0.27, COAT, false), hL: leg(0.042, 0.03, 0.3, LEGC, true), fU: leg(0.07, 0.036, 0.25, COAT, false), fL: leg(0.034, 0.028, 0.31, LEGC, true)};
})());
const MATS = new Map<string, THREE.MeshBasicMaterial>(); const TINT = new THREE.Color('#ffffff');
/** global tint for every gazelle card (the night look calls this like setCharTint) */
export function setGazelleTint(c: THREE.ColorRepresentation) { TINT.set(c); MATS.forEach((m, k) => m.color.copy(TINT).multiplyScalar(k.endsWith('#far') ? 0.72 : 1)); }
const matOf = (k: string, far = false) => { const key = k + (far ? '#far' : ''); let m = MATS.get(key); if (!m) { m = new THREE.MeshBasicMaterial({map: PARTS()[k].tex, alphaTest: 0.5, side: THREE.DoubleSide}); m.color.copy(TINT).multiplyScalar(far ? 0.72 : 1); MATS.set(key, m); } return m; };
const Card: React.FC<{k: string; far?: boolean; z?: number; tint?: THREE.Color | null}> = ({k, far, z = 0, tint}) => { const P = PARTS()[k], m = matOf(k, far);
  if (tint) m.color.copy(tint).multiplyScalar(far ? 0.72 : 1); return <mesh geometry={G.plane} material={m} position={[P.cx, P.cy, z]} scale={[P.w, P.h, 1]} />; };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Gazelle: React.FC<GazelleP> = ({p, dir = 1, run = 0, graze = 0, fallen = 0, t = 0, cam, ry, s = 1, tint, seed = 0}) => {
  const tc = useMemo(() => (tint !== undefined ? new THREE.Color(tint) : null), [tint]);
  const yaw = cam ? Math.atan2(cam.x - p[0], cam.z - p[2]) : ry ?? 0, f = Math.min(1, Math.max(0, fallen)), r = Math.min(1, Math.max(0, run)) * (1 - f), gz = Math.min(1, Math.max(0, graze)) * (1 - r) * (1 - f);
  const ph = 2 * Math.PI * (t * 2.5 + seed * 0.37), sn = Math.sin(ph);
  // leg angles [upper, lower-relative]: rest -> run (bound: hind pair together, front pair half a cycle later)
  const hind = (o: number): [number, number] => { const q = Math.sin(ph + o); return [lerp(0.22, 0.25 + 0.8 * q, r), lerp(-0.42, -0.45 - 0.75 * Math.max(0, Math.cos(ph + o)), r)]; };
  const front = (o: number): [number, number] => { const q = Math.sin(ph + Math.PI + o); return [lerp(-0.04, -0.05 + 0.85 * q, r), lerp(0.04, -0.95 * Math.max(0, Math.sin(ph + Math.PI + o + 1.2)), r)]; };
  let hN = hind(0), hF = hind(0.35), fN = front(0), fF = front(0.35);
  const FL = {hN: [-1.3, 0.25], hF: [-1.15, 0.35], fN: [1.35, -0.15], fF: [1.2, -0.05]};   // lying: hind legs out back, front legs out forward
  const mix = (a: [number, number], b: number[]): [number, number] => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  hN = mix(hN, FL.hN); hF = mix(hF, FL.hF); fN = mix(fN, FL.fN); fF = mix(fF, FL.fF);
  const HIP: [number, number] = [-0.3, -0.04], SH: [number, number] = [0.3, -0.06], drop = (a: [number, number], L1: number, L2: number) => L1 * Math.cos(a[0]) + L2 * Math.cos(a[0] + a[1]);
  const stand = Math.max(-HIP[1] + drop(hN, 0.27, 0.3), -SH[1] + drop(fN, 0.25, 0.31)) + 0.012;
  const bodyY = lerp(stand + r * 0.06 * Math.max(0, Math.sin(2 * ph)), 0.2, f), pitch = lerp(r * 0.1 * sn, -0.06, f);
  const neck = lerp(lerp(lerp(0, -1.45, gz), -0.45, r), -1.05, f) + (1 - r) * (1 - f) * 0.04 * Math.sin(t * 1.3 + seed), tumble = Math.sin(Math.PI * f) * 0.35;
  const Leg: React.FC<{at: [number, number]; a: [number, number]; up: string; lo: string; L: number; far?: boolean; z: number}> = ({at, a, up, lo, L, far, z}) => (
    <group position={[at[0], at[1], z]} rotation={[0, 0, a[0]]}><Card k={up} far={far} tint={tc} /><group position={[0, -L, 0.002]} rotation={[0, 0, a[1]]}><Card k={lo} far={far} tint={tc} /></group></group>);
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      <mesh geometry={G.circ} material={blobMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[0.62 + f * 0.1, 0.24, 1]} />
      <group scale={[dir, 1, 1]} rotation={[0, 0, -tumble * dir * 0]}>
        <group position={[0, bodyY, 0]} rotation={[0, 0, pitch + tumble * 0.15]}>
          <Leg at={HIP} a={hF} up="hU" lo="hL" L={0.27} far z={-0.03} /><Leg at={SH} a={fF} up="fU" lo="fL" L={0.25} far z={-0.03} />
          <Leg at={HIP} a={hN} up="hU" lo="hL" L={0.27} z={-0.012} /><Leg at={SH} a={fN} up="fU" lo="fL" L={0.25} z={-0.012} />
          <Card k="torso" tint={tc} />
          <group position={[0.3, 0.08, -0.006]} rotation={[0, 0, neck]}><Card k={f > 0.6 ? 'headC' : 'head'} tint={tc} /></group>
        </group>
      </group>
    </group>
  );
};
