// ENGINE kit "desert": open night desert (dunes to the horizon, ripple sand, stones, shrubs, acacias, a farm fence line,
// night sky + moon), track decals (tyre tracks, shoe / bare-foot prints, each can glow when the tracker reads it) and the FarmGate set.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawSand, drawTread, drawShoePrint, drawBareFoot, drawNightSky, drawMoon, drawChainLink, drawTrackBed, drawBlockWall, drawPlaster, drawGatePanel, drawLitWindow, drawArabicSign} from '../../look/draw';
import {Build, G, Prims, Halo, toonV, natMats, NAT_INK, palm, acacia, shrub, stone, rng, glowTex, arabicTex, useArabicFont, type V3} from './kit';
import {DESERT_FLAT, DESERT_TREES, groundY, MOON_DIR, GATE, FARM_PALMS, type TrackP, type PrintP, type XZ} from './desertData';

// ======================================================================= DESERT
export type DesertP = {
  position?: V3; seed?: number;
  /** flat play zones [x, z, r] (local) - y = 0 inside; default DESERT_FLAT */
  flat?: [number, number, number][];
  radius?: number;            // ground radius (default 300)
  scatter?: number;           // stones / shrubs density 0..1.5 (default 1)
  trees?: [number, number, number?][];   // acacias [x, z, scale] (default: a few around the flat zone)
  clear?: [number, number, number][];    // circles [x, z, r] kept free of stones / shrubs (paths, sets)
  fence?: {z: number; x0: number; x1: number} | null;   // farm chain-link fence line along x
  sky?: boolean; moon?: boolean; farLights?: boolean;
  tracks?: TrackP[]; prints?: PrintP[];
};
export {DESERT_TREES};
export const Desert: React.FC<DesertP> = (P) => {
  const flat = P.flat ?? DESERT_FLAT, seed = P.seed ?? 3, R0 = P.radius ?? 300;
  const objs = useMemo(() => {
    const out: THREE.Object3D[] = [], rnd = rng(seed), [cx, , cz] = [flat[0][0], 0, flat[0][1]];
    // ---- ground: polar mesh (dense near the play zone), faceted dunes ----
    const NR = 70, NA = 160, pos: number[] = [], col: number[] = [], uv: number[] = [], ix: number[] = [], c = new THREE.Color();
    for (let i = 0; i <= NR; i++) { const r = i === 0 ? 0 : R0 * Math.pow(i / NR, 1.75);
      for (let j = 0; j < NA; j++) { const a = (j / NA) * Math.PI * 2, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = groundY(x, z, flat);
        pos.push(x, y, z); uv.push(x / 4, z / 4); const k = 0.93 + 0.07 * Math.sin(x * 0.21 + z * 0.17) + Math.min(0.06, y * 0.012); c.setRGB(k, k * 0.985, k * 0.96); col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA, d = (i + 1) * NA + j, e = (i + 1) * NA + (j + 1) % NA; ix.push(a, b, d, b, e, d); }
    let gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(ix);
    gg = gg.toNonIndexed(); gg.computeVertexNormals();
    const sand = lookToon({map: drawSand(), vertexColors: true}); const ground = new THREE.Mesh(gg, sand); ground.receiveShadow = true; ground.frustumCulled = false; out.push(ground);
    // ---- scatter: stones, shrubs, acacias ----
    const b = new Build(), clear = P.clear ?? [], k = P.scatter ?? 1;
    const free = (x: number, z: number) => clear.every(([qx, qz, qr]) => Math.hypot(x - qx, z - qz) > qr);
    for (let n = 0; n < 340 * k; n++) { const a = rnd() * Math.PI * 2, r = 3 + Math.pow(rnd(), 0.8) * 110, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!free(x, z)) continue;
      const big = rnd() < 0.12, y = groundY(x, z, flat); stone(b, x, z, big ? 0.2 + rnd() * 0.2 : 0.06 + rnd() * 0.1, n, y - 0.02); }
    for (let n = 0; n < 130 * k; n++) { const a = rnd() * Math.PI * 2, r = 5 + Math.pow(rnd(), 0.7) * 120, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!free(x, z)) continue; shrub(b, x, z, 0.7 + rnd() * 0.9, n, groundY(x, z, flat)); }
    (P.trees ?? DESERT_TREES).forEach(([x, z, s], i) => acacia(b, x, z, s ?? 1, i + seed, groundY(x, z, flat) - 0.05));
    // ---- farm fence line (chain-link on tapered posts + two barbed strands) ----
    let fenceMesh: THREE.Mesh | null = null;
    if (P.fence) { const {z, x0, x1} = P.fence, n = Math.max(1, Math.round((x1 - x0) / 3)), fp: number[] = [], fu: number[] = [];
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = groundY(x, z, flat);
        b.geo('col', G.taper, '#8a8f98', [x, y + 1.0, z], [0.045, 2.0, 0.045]); b.geo('col', G.flare, '#6a6e78', [x, y + 0.08, z], [0.1, 0.16, 0.1]);
        if (i < n) { const xb = x0 + ((x1 - x0) * (i + 1)) / n, yb = groundY(xb, z, flat), u0 = (x - x0) / 0.6, u1 = (xb - x0) / 0.6;
          fp.push(x, y + 0.05, z, xb, yb + 0.05, z, xb, yb + 1.82, z, x, y + 0.05, z, xb, yb + 1.82, z, x, y + 1.82, z); fu.push(u0, 0, u1, 0, u1, 3, u0, 0, u1, 3, u0, 3);
          b.tube('col', '#8a8f98', [x, y + 1.84, z], [xb, yb + 1.84, z], 0.022); for (const h of [1.96, 2.08]) b.tube('col', '#5a5e68', [x, y + h, z], [xb, yb + h, z], 0.006); } }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fg.computeVertexNormals();
      fenceMesh = new THREE.Mesh(fg, lookToon({map: drawChainLink(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide})); fenceMesh.castShadow = true; fenceMesh.frustumCulled = false; }
    out.push(...b.meshes(natMats(), {ink: NAT_INK})); if (fenceMesh) out.push(fenceMesh);
    // ---- night sky dome + moon + far farm lights ----
    if (P.sky !== false) { const st = drawNightSky(); st.repeat.set(4, 1);
      const sky = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 40, R0 + 40, 300, 48, 1, true), new THREE.MeshBasicMaterial({map: st, side: THREE.BackSide, fog: false, depthWrite: false}));
      sky.position.set(cx, 118, cz); sky.renderOrder = -10; out.push(sky);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(R0 + 40, 48), new THREE.MeshBasicMaterial({color: '#0e1638', side: THREE.DoubleSide, fog: false, depthWrite: false})); cap.rotation.x = Math.PI / 2; cap.position.set(cx, 268, cz); cap.renderOrder = -10; out.push(cap);
      if (P.moon !== false) { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: drawMoon(), transparent: true, depthWrite: false, fog: false})); const d = new THREE.Vector3(...MOON_DIR).normalize().multiplyScalar(R0 - 10);
        m.position.set(cx + d.x, d.y, cz + d.z); m.scale.setScalar(46); m.renderOrder = -9; out.push(m); }
      if (P.farLights !== false) for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2, r = R0 * (0.62 + rnd() * 0.25), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex(), color: rnd() < 0.7 ? '#ffcf8a' : '#cfe4ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); s.position.set(x, groundY(x, z, flat) + 0.6, z); s.scale.setScalar(2.2 + rnd() * 2); out.push(s); } }
    return out;
  }, [seed, R0, P.scatter, P.sky, P.moon, P.farLights, JSON.stringify(flat), JSON.stringify(P.trees ?? null), JSON.stringify(P.clear ?? null), JSON.stringify(P.fence ?? null)]);
  return <group position={P.position}>
    <Prims o={objs} />
    {P.tracks?.map((t, i) => <TyreTracks key={'t' + i} {...t} />)}
    {P.prints && <Prints list={P.prints} />}
  </group>;
};

// ======================================================================= TRACK DECALS
/** glowing variant of an imprint texture: lighter imprint parts -> bright glow, darker tread lines stay darker (pattern still reads) */
function glowify(t: THREE.Texture) {
  const src = t.image as HTMLCanvasElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d')!; g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const a = p[i + 3] / 255; if (a < 0.04) { p[i + 3] = 0; continue; } const lum = (p[i] + p[i + 1] + p[i + 2]) / 765, k = Math.min(1, 0.35 + lum * 1.9);
    p[i] = 255 * k; p[i + 1] = 244 * k; p[i + 2] = 214 * k; p[i + 3] = 255 * Math.min(1, a * 1.2); }
  g.putImageData(d, 0, 0); const o = new THREE.CanvasTexture(c); o.colorSpace = THREE.SRGBColorSpace; o.wrapS = t.wrapS; o.wrapT = t.wrapT; return o;
}
let _dm: {tread: THREE.Texture; shoe: THREE.Texture; bare: THREE.Texture; gTread: THREE.Texture; gShoe: THREE.Texture; gBare: THREE.Texture} | null = null;
const decalTex = () => (_dm ??= (() => { const tread = drawTread(), shoe = drawShoePrint(), bare = drawBareFoot(); return {tread, shoe, bare, gTread: glowify(tread), gShoe: glowify(shoe), gBare: glowify(bare)}; })());
const decalMat = (map: THREE.Texture) => lookToon({map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
const glowMat = (map: THREE.Texture, gc: string) => new THREE.MeshBasicMaterial({map, color: new THREE.Color(gc).lerp(new THREE.Color('#ffffff'), 0.35).multiplyScalar(1.2), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: false});
const haloMat = (gc: string) => new THREE.MeshBasicMaterial({map: glowTex(), color: gc, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false});
function ribbon(pts: THREE.Vector3[], off: number, w: number, tile: number, y: number, uvMode: 'tread' | 'halo') {
  const pos: number[] = [], uv: number[] = []; let s = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const n = (k: number) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], d = b.clone().sub(a).setY(0).normalize(); return new THREE.Vector3(-d.z, 0, d.x); };
    const a = pts[i], b = pts[i + 1], na = n(i), nb = n(i + 1), L = a.distanceTo(b);
    const A0 = a.clone().addScaledVector(na, off - w / 2), A1 = a.clone().addScaledVector(na, off + w / 2), B0 = b.clone().addScaledVector(nb, off - w / 2), B1 = b.clone().addScaledVector(nb, off + w / 2);
    for (const v of [A0, A1, B0, A1, B1, B0]) pos.push(v.x, y, v.z);   // wound to face +y
    const v0 = s / tile, v1 = (s + L) / tile; s += L;
    if (uvMode === 'tread') uv.push(0, v0, 1, v0, 0, v1, 1, v0, 1, v1, 0, v1); else uv.push(0, 0.5, 1, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 0, 0.5);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
/** tyre tracks: two tread bands along a smooth curve through pts (local x, z); glow 0..1 lights them up */
export const TyreTracks: React.FC<TrackP & {position?: V3}> = ({pts, gauge = 1.54, band = 0.24, glow = 0, glowColor = '#ffcf5a', y = 0.006, position}) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), n = Math.max(4, Math.ceil(curve.getLength() / 0.12)), sp = curve.getSpacedPoints(n);
    return {bands: [-1, 1].map((s) => ribbon(sp, (s * gauge) / 2, band, 0.5, y, 'tread')), halos: [-1, 1].map((s) => ribbon(sp, (s * gauge) / 2, band + 0.7, 1, y - 0.002, 'halo'))};
  }, [JSON.stringify(pts), gauge, band, y]);
  const M = useMemo(() => ({mat: decalMat(decalTex().tread), gm: glowMat(decalTex().gTread, glowColor), hm: haloMat(glowColor)}), [glowColor]);
  M.gm.opacity = Math.min(1, glow) * 0.9; M.hm.opacity = glow * 0.7;
  return <group position={position}>
    {glow > 0.01 && geo.halos.map((g, i) => <mesh key={'h' + i} geometry={g} material={M.hm} renderOrder={1} />)}
    {geo.bands.map((g, i) => <mesh key={i} geometry={g} material={M.mat} receiveShadow renderOrder={2} />)}
    {glow > 0.01 && geo.bands.map((g, i) => <mesh key={'g' + i} geometry={g} material={M.gm} renderOrder={3} />)}
  </group>;
};
/** footprints (shoe = zig-zag sole, bare = toes + heel); each print can glow (its own glow or the list's) */
export const Prints: React.FC<{list: PrintP[]; position?: V3; glow?: number; glowColor?: string; y?: number}> = ({list, position, glow = 0, glowColor = '#ffcf5a', y = 0.008}) => {
  const M = useMemo(() => { const t = decalTex(); return {shoe: decalMat(t.shoe), bare: decalMat(t.bare), lit: new Map<string, THREE.Material>()}; }, [glowColor]);
  const lit = (kind: string, gl: number) => { const k = kind + Math.round(gl * 20); let m = M.lit.get(k) as THREE.MeshBasicMaterial; if (!m) { m = kind === 'halo' ? haloMat(glowColor) : glowMat(kind === 'shoe' ? decalTex().gShoe : decalTex().gBare, glowColor); m.opacity = kind === 'halo' ? gl * 0.4 : Math.min(1, gl); M.lit.set(k, m); } return m; };
  return <group position={position}>{list.map((q, i) => { const gl = Math.max(glow, q.glow ?? 0), s = q.s ?? 1, L = q.kind === 'shoe' ? 0.32 : 0.29, W = q.kind === 'shoe' ? 0.13 : 0.12, sx = W * s * (q.side === 'L' ? -1 : 1);
    return <group key={i} position={[q.p[0], y, q.p[1]]} rotation={[0, q.ry, 0]}>
      <mesh geometry={G.plane} material={M[q.kind]} rotation={[-Math.PI / 2, 0, 0]} scale={[sx, L * s, 1]} receiveShadow renderOrder={2} />
      {gl > 0.01 && <><mesh geometry={G.plane} material={lit(q.kind, gl)} rotation={[-Math.PI / 2, 0, 0]} scale={[sx, L * s, 1]} renderOrder={3} />
        <mesh geometry={G.plane} material={lit('halo', gl)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} scale={[0.36 * s, 0.56 * s, 1]} renderOrder={1} /></>}
    </group>; })}</group>;
};

// ======================================================================= FARM GATE
export type FarmGateP = {
  position?: V3;
  open?: number;            // 0 closed .. 1 both leaves swung into the farm (~83 deg)
  lamps?: boolean;          // pillar globes + booth lamp ON (default true)
  booth?: boolean; pen?: boolean; palms?: boolean; track?: boolean;
  wallLen?: number;         // wall length on each side of the posts (default 24)
};
const GATE_COL = '#2a6f68', GOLD = '#e2ad44';
function leafGeo(L: number) {   // one leaf, hinge at the origin, extending +x
  const b = new Build(), top = (x: number) => 2.2 + 0.42 * Math.sin((Math.PI / 2) * (x / L));
  b.box('col', GATE_COL, [L / 2, 0.08, 0], [L, 0.09, 0.07]); b.box('col', GATE_COL, [L / 2, 0.96, 0], [L, 0.08, 0.07]);
  b.box('col', GATE_COL, [0.05, top(0) / 2, 0], [0.1, top(0), 0.09]); b.box('col', GATE_COL, [L - 0.045, top(L) / 2, 0], [0.09, top(L), 0.08]);
  const S = 10; for (let i = 0; i < S; i++) { const x0 = (L * i) / S, x1 = (L * (i + 1)) / S; b.tube('col', GATE_COL, [x0, top(x0), 0], [x1, top(x1), 0], [0.045, 0.035], G.box); }
  for (let x = 0.19; x < L - 0.1; x += 0.17) { const t = top(x); b.box('col', GATE_COL, [x, (0.96 + t + 0.14) / 2, 0], [0.032, t + 0.14 - 0.96, 0.032]); b.geo('gold', G.cone4, GOLD, [x, t + 0.22, 0], [0.05, 0.16, 0.05]); }
  for (let x = 0.275; x < L - 0.15; x += 0.34) b.geo('gold', new THREE.TorusGeometry(0.075, 0.018, 6, 14), GOLD, [x, 1.62, 0], [1, 1, 1]);
  b.box('panel', '#ffffff', [L / 2, 0.52, 0], [L - 0.14, 0.82, 0.035], undefined, 'keep');
  b.geo('gold', G.sph, GOLD, [L - 0.12, 1.12, 0.06], [0.04, 0.04, 0.04]);
  return b;
}
export const FarmGate: React.FC<FarmGateP> = ({position, open = 0, lamps = true, booth = true, pen = true, palms = true, track = true, wallLen = GATE.wallLen}) => {
  useArabicFont();
  const S = useMemo(() => {
    const b = new Build(), Gt = GATE, rnd = rng(17);
    // ---- pillars ----
    for (const s of [-1, 1]) { const x = s * Gt.postX;
      b.geo('col', G.sqFlare, '#b07a50', [x, 0.2, 0], [0.56, 0.4, 0.56]);
      b.geo('wall', G.sq, '#f0d2a8', [x, 0.4 + 1.25, 0], [0.42, 2.5, 0.42], undefined, 1);
      b.box('col', '#c48c5c', [x, 1.65, 0.385], [0.44, 1.5, 0.05]); b.geo('gold', G.cone4, GOLD, [x, 1.65, 0.42], [0.13, 0.26, 0.04], [Math.PI / 2, 0, 0]);
      b.box('col', '#f2e3c0', [x, 2.98, 0], [1.0, 0.16, 1.0]); b.box('col', '#e2cfa6', [x, 3.1, 0], [0.82, 0.1, 0.82]); b.geo('col', G.flare, '#3a3440', [x, 3.2, 0], [0.12, 0.12, 0.12]);
      b.geo(lamps ? 'lamp' : 'col', G.sph, lamps ? '#ffffff' : '#e8e0c8', [x, 3.42, 0], [0.2, 0.2, 0.2]);
      b.geo('col', G.cyl8, '#2e2a33', [s * 2.42, 1.2, 0], [0.03, 2.2, 0.03]); }   // hinge pins
    // ---- walls with pilasters + cap ----
    for (const s of [-1, 1]) { const x0 = Gt.wallX0, x1 = x0 + wallLen, cx = s * (x0 + x1) / 2;
      b.box('wall', '#ffffff', [cx, Gt.wallH / 2, 0], [wallLen, Gt.wallH, Gt.wallT]); b.box('col', '#b88a5a', [cx, 0.15, 0], [wallLen, 0.3, Gt.wallT + 0.06]); b.box('col', '#b5653a', [cx, Gt.wallH + 0.06, 0], [wallLen + 0.1, 0.12, Gt.wallT + 0.12]);
      for (let x = x0 + 4; x <= x1 + 0.01; x += 4) { b.box('wall', '#f4dcb8', [s * x, 1.3, 0], [0.46, 2.6, 0.44]); b.box('col', '#b5653a', [s * x, 2.66, 0], [0.56, 0.12, 0.54]); } }
    // ---- guard booth (outside, right of the gate) ----
    if (booth) { const [bx, , bz] = Gt.booth;
      b.box('plaster', '#ffffff', [bx, 1.25, bz], [1.9, 2.5, 1.9]); b.box('col', '#2f7a72', [bx, 0.13, bz], [1.96, 0.26, 1.96]); b.box('col', '#2f7a72', [bx, 2.36, bz], [1.96, 0.2, 1.96]);
      b.box('col', '#e8dcc4', [bx, 2.6, bz], [2.4, 0.16, 2.4]); b.box('col', '#cfc2a8', [bx, 2.72, bz], [2.0, 0.08, 2.0]);
      b.box('col', '#3a3a48', [bx - 0.4, 1.45, bz + 0.96], [0.86, 0.76, 0.06]); b.box('col', '#3a3a48', [bx - 0.96, 1.45, bz], [0.06, 0.76, 0.86]);
      b.box('col', '#7a5236', [bx + 0.45, 1.0, bz + 0.96], [0.66, 2.0, 0.06]); b.geo('col', G.sph, '#e2ad44', [bx + 0.22, 1.0, bz + 1.0], [0.035, 0.035, 0.035]);
      b.box('col', '#3a3a48', [bx - 0.4, 1.05, bz + 1.02], [0.95, 0.06, 0.12]);
      b.box('col', '#dcdcd6', [bx + 1.08, 1.9, bz - 0.2], [0.26, 0.46, 0.76]); for (let k = 0; k < 4; k++) b.box('col', '#5a5e68', [bx + 1.22, 1.76 + k * 0.08, bz - 0.2], [0.02, 0.025, 0.66]);
      b.tube('col', '#2e2a33', [bx + 0.45, 2.15, bz + 0.97], [bx + 0.45, 2.2, bz + 1.25], 0.02); b.geo('col', G.cone, '#2e2a33', [bx + 0.45, 2.24, bz + 1.27], [0.11, 0.1, 0.11]);
      b.geo(lamps ? 'lamp' : 'col', G.sph, lamps ? '#ffffff' : '#e8e0c8', [bx + 0.45, 2.15, bz + 1.27], [0.065, 0.065, 0.065]);
      // white plastic chair by the door
      const cx = bx - 1.35, cz = bz + 1.15; b.box('col', '#f2f0ea', [cx, 0.45, cz], [0.46, 0.05, 0.44]); b.box('col', '#f2f0ea', [cx - 0.21, 0.72, cz], [0.05, 0.5, 0.44], [0, 0, 0.1]);
      for (const [dx, dz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) b.tube('col', '#f2f0ea', [cx + dx, 0.44, cz + dz], [cx + dx * 1.15, 0, cz + dz * 1.15], 0.022); }
    // ---- palms: two outside the gate + the farm rows (irrigation basins under the farm ones) ----
    if (palms) { Gt.palmsOut.forEach(([x, z], i) => palm(b, x, z, 6.4 + i * 0.8, 40 + i));
      FARM_PALMS.forEach(([x, z], i) => { palm(b, x, z, 5.2 + rnd() * 2.4, i + 3); b.geo('basin', G.circ, '#a8805a', [x, 0.004, z], [1.15, 1.15, 1], [-Math.PI / 2, 0, 0]); }); }
    // ---- gazelle pen: wooden posts, wire mesh, shade roof, trough, hay ----
    let penMesh: THREE.Mesh | null = null;
    if (pen) { const Pn = Gt.pen, fp: number[] = [], fu: number[] = [];
      const run = (a: XZ, c: XZ) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / 2.2));
        for (let i = 0; i <= n; i++) { const x = a[0] + (c[0] - a[0]) * i / n, z = a[1] + (c[1] - a[1]) * i / n; b.geo('col', G.taper, '#8a5e3a', [x, 0.62, z], [0.06, 1.24, 0.06]); }
        b.tube('col', '#8a5e3a', [a[0], 1.18, a[1]], [c[0], 1.18, c[1]], 0.03);
        fp.push(a[0], 0.04, a[1], c[0], 0.04, c[1], c[0], 1.12, c[1], a[0], 0.04, a[1], c[0], 1.12, c[1], a[0], 1.12, a[1]); fu.push(0, 0, L / 0.55, 0, L / 0.55, 2, 0, 0, L / 0.55, 2, 0, 2); };
      run([Pn.x0, Pn.z1], [Pn.x1, Pn.z1]); run([Pn.x1, Pn.z1], [Pn.x1, Pn.z0]); run([Pn.x1, Pn.z0], [Pn.x0, Pn.z0]); run([Pn.x0, Pn.z0], [Pn.x0, Pn.gapZ[0]]); run([Pn.x0, Pn.gapZ[1]], [Pn.x0, Pn.z1]);
      const sx = Pn.x1 - 1.65, sz = Pn.z0 + 1.65; for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) b.geo('col', G.taper, '#7a5234', [sx + dx, 1.1, sz + dz], [0.07, 2.2, 0.07]);
      b.box('col', '#c8a25e', [sx, 2.28, sz], [3.3, 0.14, 3.3], [0.05, 0, 0.04]); for (let k = 0; k < 7; k++) b.box('col', '#a8823e', [sx - 1.5 + k * 0.5, 2.37, sz], [0.06, 0.05, 3.3]);
      b.box('col', '#c8ccd2', [Pn.x0 + 2.4, 0.17, Pn.z1 - 0.8], [1.2, 0.34, 0.42]); b.box('water', '#ffffff', [Pn.x0 + 2.4, 0.33, Pn.z1 - 0.8], [1.08, 0.02, 0.32]);
      for (let k = 0; k < 5; k++) b.geo('col', G.ico, k % 2 ? '#e2c060' : '#d0a84a', [sx - 0.6 + k * 0.28, 0.16, sz + 0.4 + (k % 2) * 0.3], [0.32, 0.2, 0.3], [0, k, 0]);
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); pg.computeVertexNormals();
      penMesh = new THREE.Mesh(pg, lookToon({map: drawChainLink(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide})); penMesh.castShadow = true; penMesh.frustumCulled = false; }
    // ---- materials ----
    const wallT = drawBlockWall('#e2bf90'); const pl = drawPlaster('#f3eee4');
    const M: Record<string, THREE.Material> = {...natMats(), wall: toonV({map: wallT}), plaster: toonV({map: pl}), panel: toonV({map: drawGatePanel(GATE_COL, GOLD)}),
      gold: toonV({emissive: new THREE.Color('#3a2a08')}), lamp: new THREE.MeshBasicMaterial({color: new THREE.Color(2.0, 1.75, 1.25), vertexColors: true}), basin: toonV(),
      water: new THREE.MeshBasicMaterial({color: '#4f86b8', vertexColors: true})};
    const out = b.meshes(M, {ink: {...NAT_INK, wall: 1, plaster: 1, panel: 1, gold: 0.7}, cast: ['col', 'wall', 'plaster', 'panel', 'gold', 'trunk', 'frond', 'bark', 'leaf']});
    if (penMesh) out.push(penMesh);
    // track bed
    if (track) { const [z0, z1] = Gt.trackZ, L = z0 - z1, tg = new THREE.PlaneGeometry(Gt.trackW, L); const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * L / 3.2);
      const tb = drawTrackBed(); const tm = new THREE.Mesh(tg, lookToon({map: tb, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1})); tm.rotation.x = -Math.PI / 2; tm.position.set(0, 0.003, (z0 + z1) / 2); tm.receiveShadow = true; tm.renderOrder = 1; out.push(tm); }
    // leaves
    const L = Gt.w / 2 - 0.02, lb = leafGeo(L), leafM = {col: toonV(), gold: M.gold, panel: M.panel};
    const leaf = () => lb.meshes(leafM, {ink: {col: 1, gold: 0.7, panel: 1}});
    const glass = toonV({map: drawLitWindow(5), emissive: new THREE.Color('#ffffff'), emissiveMap: drawLitWindow(5), emissiveIntensity: 1});
    const sign = new THREE.MeshBasicMaterial({map: arabicTex(() => drawArabicSign(['الحراسة'], {w: 512, h: 160, bg: '#1f6b4a'})), color: new THREE.Color(0.95, 0.95, 0.95)});
    return {out, left: leaf(), right: leaf(), glass, sign};
  }, [lamps, booth, pen, palms, track, wallLen]);
  const th = Math.min(1, Math.max(0, open)) * 1.45, [bx, , bz] = GATE.booth;
  return <group position={position}>
    <Prims o={S.out} />
    <group position={[-GATE.w / 2, 0, 0]} rotation={[0, th, 0]}><Prims o={S.left} /></group>
    <group position={[GATE.w / 2, 0, 0]} rotation={[0, -th, 0]} scale={[-1, 1, 1]}><Prims o={S.right} /></group>
    {booth && <>
      <mesh geometry={G.plane} material={S.glass} position={[bx - 0.4, 1.45, bz + 0.995]} scale={[0.74, 0.64, 1]} />
      <mesh geometry={G.plane} material={S.glass} position={[bx - 0.995, 1.45, bz]} rotation={[0, -Math.PI / 2, 0]} scale={[0.74, 0.64, 1]} />
      <mesh geometry={G.plane} material={S.sign} position={[bx - 0.4, 2.0, bz + 0.995]} scale={[0.9, 0.28, 1]} />
      {lamps && <Halo p={[bx + 0.45, 2.12, bz + 1.32]} s={1.3} col="#ffd38a" o={0.9} />}
    </>}
    {lamps && [-1, 1].map((s) => <Halo key={s} p={[s * GATE.postX, 3.42, 0]} s={2.2} col="#ffe2a8" o={0.95} />)}
  </group>;
};
