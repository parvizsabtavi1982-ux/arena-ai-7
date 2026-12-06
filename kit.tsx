// ENGINE kit "desert": shared builders - merged vertex-coloured geometry (like town.tsx), ink hulls (dark warm outline on
// every solid object, no post pass needed), glow sprites / light cones for night practicals, palms + acacias, Arabic font.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {delayRender, continueRender, staticFile} from 'remotion';
import {lookToon} from '../../look/look';
import {drawGlow, drawBeam, drawPalmTrunk, drawFrond} from '../../look/draw';

export const INK = '#241726';
export type V3 = [number, number, number];
export const isBrowser = typeof document !== 'undefined';
/** global ink switch / weight (set KIT_INK.on = false if a post-process ink pass is added later) */
export const KIT_INK = {on: true, w: 1};

// ---------- unit geometries (cylinders: scale = radius) ----------
const flatN = (g: THREE.BufferGeometry) => { const c = g.toNonIndexed(); c.computeVertexNormals(); return c; };
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1), circ: new THREE.CircleGeometry(1, 24),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16), cyl8: new THREE.CylinderGeometry(1, 1, 1, 8), cyl6: flatN(new THREE.CylinderGeometry(1, 1, 1, 6)),
  taper: new THREE.CylinderGeometry(0.58, 1, 1, 12), flare: new THREE.CylinderGeometry(0.42, 1, 1, 12), bucket: new THREE.CylinderGeometry(1, 0.82, 1, 14),
  sph: new THREE.SphereGeometry(1, 16, 12), ico: flatN(new THREE.IcosahedronGeometry(1, 0)), ico1: flatN(new THREE.IcosahedronGeometry(1, 1)), dode: flatN(new THREE.DodecahedronGeometry(1, 0)),
  cone: new THREE.ConeGeometry(1, 1, 12), cone4: flatN(new THREE.ConeGeometry(1, 1, 4)),
  /** square frustum, half-side 1 at the bottom, 0.86 at the top (tapered masonry pillar), flat-shaded */
  sq: flatN(new THREE.CylinderGeometry(0.86, 1, 1, 4, 1).rotateY(Math.PI / 4).scale(Math.SQRT2, 1, Math.SQRT2)),
  sqFlare: flatN(new THREE.CylinderGeometry(0.8, 1, 1, 4, 1).rotateY(Math.PI / 4).scale(Math.SQRT2, 1, Math.SQRT2)),
};
export const rb = (w: number, h: number, d: number, r: number, seg = 2) => {   // rounded box (hero props): extruded rounded rect, centred
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const bv = Math.min(r * 0.5, d * 0.25); const g = new THREE.ExtrudeGeometry(s, {depth: d - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv * 0.8, bevelSegments: seg, curveSegments: 4}); g.translate(0, 0, -(d - 2 * bv) / 2); return g; };

// ---------- builder: geometry merged per material key, vertex colour per part ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
/** uv: 'keep' = geometry uvs (optionally multiplied), number = world planar mapping (metres per texture tile) */
export type UV = 'keep' | number;
function fin(g: THREE.BufferGeometry, col: string, mat: THREE.Matrix4, uv: UV, mul?: [number, number]) {
  const c = g.index ? g.toNonIndexed() : g.clone(); c.applyMatrix4(mat);
  for (const k of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(k)) c.deleteAttribute(k);
  const n = c.attributes.position.count;
  if (!c.attributes.normal) c.computeVertexNormals();
  if (!c.attributes.uv) c.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  const colA = new Float32Array(n * 3); _c.set(col); for (let i = 0; i < n; i++) { colA[i * 3] = _c.r; colA[i * 3 + 1] = _c.g; colA[i * 3 + 2] = _c.b; }
  c.setAttribute('color', new THREE.BufferAttribute(colA, 3));
  const P = c.attributes.position, N = c.attributes.normal, U = c.attributes.uv as THREE.BufferAttribute;
  if (typeof uv === 'number') for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    if (ny > 0.7) U.setXY(i, x / uv, z / uv); else if (nx > Math.abs(N.getZ(i))) U.setXY(i, z / uv, y / uv); else U.setXY(i, x / uv, y / uv); }
  else if (mul) for (let i = 0; i < n; i++) U.setXY(i, U.getX(i) * mul[0], U.getY(i) * mul[1]);
  return c;
}
export class Build {
  B: Record<string, THREE.BufferGeometry[]> = {}; base = new THREE.Matrix4();
  at(p: V3, s: V3 = [1, 1, 1], r: V3 = [0, 0, 0]) { _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2])), new THREE.Vector3(...s)); return this.base.clone().multiply(_m); }
  geo(k: string, g: THREE.BufferGeometry, col: string, p: V3 = [0, 0, 0], s: V3 = [1, 1, 1], r?: V3, uv: UV = 'keep', mul?: [number, number]) { (this.B[k] ??= []).push(fin(g, col, this.at(p, s, r), uv, mul)); return this; }
  box(k: string, col: string, p: V3, s: V3, r?: V3, uv: UV = 1) { return this.geo(k, G.box, col, p, s, r, uv); }
  /** a solid between two points (default round, `g` = any unit geometry along y), radius r (or [rx, rz]) */
  tube(k: string, col: string, a: V3, b: V3, r: number | [number, number], g: THREE.BufferGeometry = G.cyl8, uv: UV = 'keep') {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const rr = typeof r === 'number' ? [r, r] : r; _m.compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(rr[0], L, rr[1]));
    (this.B[k] ??= []).push(fin(g, col, this.base.clone().multiply(_m), uv)); return this; }
  /** build meshes: one per material key (+ an ink hull for keys with ink > 0) */
  meshes(mats: Record<string, THREE.Material>, o: {ink?: Record<string, number> | number; cast?: boolean | string[]; recv?: boolean} = {}) {
    const out: THREE.Object3D[] = [];
    for (const [k, list] of Object.entries(this.B)) { if (!list.length) continue; const geo = mergeGeometries(list)!; const m = new THREE.Mesh(geo, mats[k] ?? mats.col);
      m.castShadow = o.cast === undefined ? true : Array.isArray(o.cast) ? o.cast.includes(k) : o.cast; m.receiveShadow = o.recv ?? true; m.frustumCulled = false; out.push(m);
      const w = typeof o.ink === 'number' ? o.ink : o.ink?.[k] ?? 0; if (w > 0) out.push(hull(geo, w)); }
    return out;
  }
}
/** Builders cache their meshes, so the same Object3D reaches several places: the four wheels of a pickup, two cans,
 *  the live scene and a dissolve's second scene. An Object3D has ONE parent, so each new place took it from the last:
 *  three wheels never showed, and once a dissolve's scene closed it took the car body with it (the body vanished in
 *  scattered frames). Each use now gets its own clones; geometry and materials stay shared, so the cost is small. */
export const Prims: React.FC<{o: THREE.Object3D[]}> = ({o}) => {
  const own = useMemo(() => o.map((x) => x.clone()), [o]);
  return <>{own.map((x, i) => <primitive key={i} object={x} />)}</>;
};

// ---------- ink hull: back faces pushed out along smoothed normals in view space (~6 mm + 1.3 mm per metre of distance) ----------
const inkMats = new Map<number, THREE.Material>();
export function inkMat(w = 1) {
  let m = inkMats.get(w); if (m) return m;
  const mm = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
  mm.onBeforeCompile = (s) => {
    s.uniforms.uInkA = {value: 0.0065 * w}; s.uniforms.uInkB = {value: 0.0014 * w};
    s.vertexShader = 'attribute vec3 inkN;\nuniform float uInkA;\nuniform float uInkB;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = vec4( transformed, 1.0 );
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      vec3 inkV = normalize( normalMatrix * inkN );
      mvPosition.xyz += inkV * min( uInkA + uInkB * max( -mvPosition.z, 0.0 ), 0.07 );
      gl_Position = projectionMatrix * mvPosition;`);
  };
  mm.customProgramCacheKey = () => 'kitInk' + w; inkMats.set(w, mm); return mm;
}
export function inkNormals(geo: THREE.BufferGeometry) {
  if (geo.attributes.inkN) return geo;
  const g = geo.index ? geo.toNonIndexed() : geo; if (g !== geo) { geo.copy(g); }
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, acc = new Map<string, [number, number, number]>(), key = (i: number) => `${Math.round(P.getX(i) * 400)},${Math.round(P.getY(i) * 400)},${Math.round(P.getZ(i) * 400)}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), keys: string[] = new Array(n);
  for (let i = 0; i + 2 < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); const f = b.clone().sub(a).cross(c.clone().sub(a)); if (f.lengthSq() < 1e-14) { keys[i] = key(i); keys[i + 1] = key(i + 1); keys[i + 2] = key(i + 2); continue; } f.normalize();
    for (let j = 0; j < 3; j++) { const k = (keys[i + j] = key(i + j)), s = acc.get(k); if (s) { s[0] += f.x; s[1] += f.y; s[2] += f.z; } else acc.set(k, [f.x, f.y, f.z]); } }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const s = acc.get(keys[i] ?? key(i)); let x = s?.[0] ?? 0, y = s?.[1] ?? 0, z = s?.[2] ?? 0; const l = Math.hypot(x, y, z);
    if (l < 1e-5) { x = N ? N.getX(i) : 0; y = N ? N.getY(i) : 1; z = N ? N.getZ(i) : 0; } else { x /= l; y /= l; z /= l; } out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z; }
  geo.setAttribute('inkN', new THREE.BufferAttribute(out, 3)); return geo;
}
export function hull(geo: THREE.BufferGeometry, w = 1) {
  inkNormals(geo); const m = new THREE.Mesh(geo, inkMat(w * KIT_INK.w)); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.userData.ink = true; m.visible = KIT_INK.on; return m;
}
/** a mesh + its ink hull (geometry must not be shared with non-inked meshes of a different shape; uniform or non-uniform scale is fine) */
export const InkMesh: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: V3 | number; ink?: number; cast?: boolean; recv?: boolean; ro?: number}> = ({g, m, p, r, s, ink = 1, cast = true, recv = true, ro}) => {
  useMemo(() => inkNormals(g), [g]);
  return <group position={p} rotation={r} scale={s as any}>
    <mesh geometry={g} material={m} castShadow={cast} receiveShadow={recv} renderOrder={ro} />
    {ink > 0 && KIT_INK.on && <mesh geometry={g} material={inkMat(ink * KIT_INK.w)} />}
  </group>;
};

// ---------- materials ----------
export const toonV = (o: THREE.MeshToonMaterialParameters = {}) => lookToon({vertexColors: true, ...o});
const MC = new Map<string, THREE.Material>();
/** cached plain toon material by colour */
export const toonC = (col: string, o: THREE.MeshToonMaterialParameters = {}, key = '') => { const k = col + key; let m = MC.get(k); if (!m) { m = lookToon({color: col, ...o}); MC.set(k, m); } return m; };
/** emissive (unlit) colour; k > 1 pushes it past white for night practicals */
export const glowC = (col: string, k = 1.6) => { const key = 'glow' + col + k; let m = MC.get(key); if (!m) { m = new THREE.MeshBasicMaterial({color: new THREE.Color(col).multiplyScalar(k)}); MC.set(key, m); } return m; };
export const blobMat = () => { let m = MC.get('blob'); if (!m) { m = new THREE.MeshBasicMaterial({color: '#0a0610', transparent: true, opacity: 0.32, depthWrite: false}); MC.set('blob', m); } return m; };
let _glowT: THREE.Texture | null = null, _beamT: THREE.Texture | null = null;
export const glowTex = () => (_glowT ??= drawGlow());
export const beamTex = () => (_beamT ??= drawBeam());

// ---------- night practicals: halo sprites + light cones ----------
/** additive glow sprite (always faces the camera) - makes a lamp read as ON without bloom */
export const Halo: React.FC<{p: V3; s: number; col?: string; o?: number}> = ({p, s, col = '#ffd890', o = 0.85}) => {
  const m = useMemo(() => new THREE.SpriteMaterial({map: glowTex(), color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}), [col]);
  m.opacity = o; return <sprite position={p} scale={[s, s, s]} material={m} renderOrder={20} />;
};
const beamG = (() => { const g = new THREE.CylinderGeometry(0.06, 1, 1, 24, 1, true); g.translate(0, -0.5, 0); return g; })();   // apex at origin, opening along -y
/** additive light cone from `p` toward `to` (length = distance, end radius r) */
export const Beam: React.FC<{p: V3; to: V3; r: number; col?: string; o?: number}> = ({p, to, r, col = '#ffe7b0', o = 0.22}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: beamTex(), color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}), [col]);
  m.opacity = o; const d = new THREE.Vector3(to[0] - p[0], to[1] - p[1], to[2] - p[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
  return <mesh geometry={beamG} material={m} position={p} quaternion={q} scale={[r, L, r]} renderOrder={21} />;
};

// ---------- nature builders (into a Build): date palm, acacia, shrub, stone ----------
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
export const rng = R;
/** date palm: curved trunk of leaf-base segments ('trunk'), 2 tiers of fronds ('frond', alpha, no ink), date clusters ('col') */
export function palm(b: Build, x: number, z: number, h = 6, seed = 1, o: {y?: number; dates?: boolean} = {}) {
  const rnd = R(seed * 97 + 13), lean = (rnd() - 0.5) * 0.5, la = rnd() * Math.PI * 2, y0 = o.y ?? 0, n = 5;
  const pt = (t: number): V3 => [x + Math.cos(la) * lean * h * t * t * 0.5, y0 + h * t, z + Math.sin(la) * lean * h * t * t * 0.5];
  for (let i = 0; i < n; i++) { const a = pt(i / n), c = pt((i + 1) / n), r0 = 0.27 - 0.07 * (i / n); b.tube('trunk', '#ffffff', a, c, r0, G.cyl8, 'keep'); }
  b.geo('trunk', G.flare, '#ffffff', [x, y0 + 0.25, z], [0.42, 0.5, 0.42]);
  const top = pt(1); b.geo('col', G.ico1, '#6b4a2c', [top[0], top[1] - 0.1, top[2]], [0.36, 0.42, 0.36]);
  const NF = 15;
  for (let i = 0; i < NF; i++) { const tier = i % 3 === 0 ? 0 : 1, az = (i / NF) * Math.PI * 2 + rnd() * 0.3, el = tier ? -0.05 + rnd() * 0.4 : 0.75 + rnd() * 0.3, L = 2.3 + rnd() * 0.9 - (tier ? 0 : 0.5), droop = tier ? 1.3 + rnd() * 0.6 : 0.5;
    frond(b, top, az, el, L, droop, i % 2 ? '#ffffff' : '#d8e6b0'); }
  if (o.dates !== false) for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; b.geo('col', G.ico1, k % 2 ? '#e8902a' : '#d8682a', [top[0] + Math.cos(a) * 0.38, top[1] - 0.45, top[2] + Math.sin(a) * 0.38], [0.2, 0.32, 0.2]);
    b.tube('col', '#c8a050', [top[0] + Math.cos(a) * 0.2, top[1] - 0.05, top[2] + Math.sin(a) * 0.2], [top[0] + Math.cos(a) * 0.38, top[1] - 0.3, top[2] + Math.sin(a) * 0.38], 0.03); }
}
function frond(b: Build, o: V3, az: number, el: number, L: number, droop: number, col: string) {
  const S = 7, W = 0.62, dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)), side = new THREE.Vector3(-Math.sin(az), 0, Math.cos(az));
  const pos: number[] = [], uv: number[] = [];
  const P = (t: number) => new THREE.Vector3(o[0], o[1], o[2]).addScaledVector(dir, L * t).add(new THREE.Vector3(0, -droop * t * t, 0));
  for (let i = 0; i < S; i++) { const t0 = i / S, t1 = (i + 1) / S, a = P(t0), c = P(t1);
    for (const sg of [-1, 1]) { const fold = new THREE.Vector3(0, 0.22, 0);   // V-fold: the leaflet comb rises toward the edges
      const e0 = a.clone().addScaledVector(side, sg * W / 2).add(fold), e1 = c.clone().addScaledVector(side, sg * W / 2).add(fold), u = sg < 0 ? 0 : 1;
      pos.push(...a.toArray(), ...e0.toArray(), ...c.toArray(), ...e0.toArray(), ...e1.toArray(), ...c.toArray()); uv.push(0.5, t0, u, t0, 0.5, t1, u, t0, u, t1, 0.5, t1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  b.geo('frond', g, col);
}
/** umbrella acacia: forked tapered trunk ('bark'), flat layered canopy ('leaf') */
export function acacia(b: Build, x: number, z: number, s = 1, seed = 1, y0 = 0) {
  const rnd = R(seed * 31 + 7), H = 2.4 * s, fork: V3 = [x + (rnd() - 0.5) * 0.4 * s, y0 + H * 0.45, z + (rnd() - 0.5) * 0.4 * s];
  b.tube('bark', '#6a4a34', [x, y0 - 0.1, z], fork, [0.16 * s, 0.16 * s], G.taper);
  const tops: V3[] = [];
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd(), r = (0.9 + rnd() * 0.7) * s, t: V3 = [fork[0] + Math.cos(a) * r, y0 + H * (0.92 + rnd() * 0.2), fork[2] + Math.sin(a) * r]; tops.push(t); b.tube('bark', '#6a4a34', fork, t, 0.08 * s, G.cyl6); }
  for (const t of tops) { b.geo('leaf', G.ico1, rnd() < 0.5 ? '#6f8f3e' : '#5f7f36', [t[0], t[1] + 0.25 * s, t[2]], [1.25 * s, 0.38 * s, 1.15 * s], [0, rnd() * 3, 0]); }
  b.geo('leaf', G.ico1, '#7a9a46', [fork[0], y0 + H * 1.16, fork[2]], [1.9 * s, 0.42 * s, 1.7 * s], [0, rnd() * 3, 0]);
}
export function shrub(b: Build, x: number, z: number, s = 1, seed = 1, y0 = 0) {
  const rnd = R(seed * 53 + 3), cols = ['#8a8a48', '#9a8a52', '#7a7a3e', '#a89058'];
  for (let i = 0; i < 4; i++) { const a = rnd() * 6.28, r = rnd() * 0.25 * s; b.geo('leaf', G.ico, cols[Math.floor(rnd() * 4)], [x + Math.cos(a) * r, y0 + 0.14 * s + rnd() * 0.1 * s, z + Math.sin(a) * r], [0.26 * s * (0.7 + rnd() * 0.5), 0.2 * s, 0.26 * s * (0.7 + rnd() * 0.5)], [rnd(), rnd() * 3, 0]); }
}
export function stone(b: Build, x: number, z: number, s = 1, seed = 1, y0 = 0, key = 'col') {
  const rnd = R(seed * 71 + 5), cols = ['#9a8670', '#857462', '#a8927a', '#76685c'];
  b.geo(key, G.dode, cols[Math.floor(rnd() * 4)], [x, y0 + 0.04 * s, z], [s * (0.8 + rnd() * 0.5), s * (0.35 + rnd() * 0.25), s * (0.7 + rnd() * 0.4)], [rnd() * 0.3, rnd() * 3, rnd() * 0.3]);
}
let _natM: Record<string, THREE.Material> | null = null;
/** shared materials for the nature keys + 'col' */
export const natMats = () => (_natM ??= (() => {
  const tr = drawPalmTrunk(); tr.repeat.set(3, 2);
  return {col: toonV(), trunk: toonV({map: tr}), frond: toonV({map: drawFrond(), side: THREE.DoubleSide, alphaTest: 0.5}), bark: toonV(), leaf: toonV()} as Record<string, THREE.Material>;
})());
export const NAT_INK = {col: 1, trunk: 1, bark: 1, leaf: 0.9};

// ---------- Arabic font (public/fonts/NotoSansArabic.ttf): textures made before it loads are re-painted afterwards ----------
const AR: {tex: THREE.Texture; make: () => THREE.Texture}[] = [];
let arState: 'idle' | 'loading' | 'ready' = 'idle';
export function arabicTex(make: () => THREE.Texture) { const t = make(); if (arState !== 'ready') AR.push({tex: t, make}); return t; }
/** call in every component that shows Arabic canvas text: holds the frame (delayRender) until the font is loaded */
export function useArabicFont() {
  const [h] = useState(() => { if (!isBrowser || arState !== 'idle') return null; arState = 'loading'; return delayRender('Noto Sans Arabic'); });
  useEffect(() => {
    if (h === null) return;
    const ff = new FontFace('Noto Sans Arabic', `url(${staticFile('fonts/NotoSansArabic.ttf')})`);
    const done = () => { arState = 'ready'; for (const a of AR.splice(0)) { const n = a.make(); a.tex.image = n.image; a.tex.needsUpdate = true; } continueRender(h); };
    ff.load().then((f) => { (document.fonts as any).add(f); return document.fonts.ready; }).then(done).catch(done);
  }, [h]);
}
