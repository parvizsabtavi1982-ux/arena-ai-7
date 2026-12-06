// ENGINE kit "studio": the CORRIDOR (STUDIO-local frame, see studioData.ts) - polished resin floor with teal inlay lines and
// fake reflections of the ceiling strips, cream walls with an orange dado, the back wall opened by the five room portals,
// framed film posters between them, ceiling strip lights, glass entrance doors (daylight) at x = 0, and the big neon
// «سوّيها ستوديو» on the lobby wall (signOn 0..1: dark glass tubes -> glowing warm white + halo + a warm wash on wall and floor).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawStudioWall, drawPolishedFloor, drawNeonSign, drawFilmPoster, drawDay, drawCeilingTiles} from '../../look/draw';
import {Build, G, Prims, Halo, toonV, rb, glowTex, arabicTex, useArabicFont, type V3} from '../desert/kit';
import {CORRIDOR, ROOM, ROOM_KEYS, roomX, type RoomKey} from './studioData';
import {basicMat} from './shell';

/** the neon's two lines (top line biggest) */
export const SIGN_TEXT = ['سوّيها', 'ستوديو'];
const NEON_ASPECT = 1300 / 2048;
export type CorridorP = {position?: V3; signOn?: number; length?: number; front?: boolean; ends?: boolean; lights?: boolean; posters?: boolean; sheen?: boolean;
  /** which rooms' portals are open (default all five); a closed portal becomes plain wall */ rooms?: RoomKey[]};
export const Corridor: React.FC<CorridorP> = ({position, signOn = 1, length, front = true, ends = true, lights = true, posters = true, sheen = true, rooms}) => {
  useArabicFont();
  const C = CORRIDOR, L = length ?? C.len, open = (rooms ?? ROOM_KEYS).join(',');
  const S = useMemo(() => {
    const b = new Build(), H = C.h, W = C.w, T = C.backT, P = ROOM.portal.px1, D = C.door;
    // ---- floor: polished resin, teal inlay lines near both walls ----
    b.box('floor', '#ffffff', [L / 2, -0.05, (W - T) / 2], [L + 0.4, 0.1, W + T], undefined, 2.0);
    for (const z of [0.45, W - 0.45]) b.box('paint', '#2f8f80', [L / 2, 0.003, z], [L - 0.5, 0.004, 0.11]);
    b.box('paint', '#f2992a', [L / 2, 0.003, W - 0.62], [L - 0.5, 0.004, 0.05]);
    // ---- back wall pieces between the open portals ----
    const xs = ROOM_KEYS.filter((k) => open.includes(k)).map(roomX).filter((x) => x + P <= L); let x0 = 0;
    const piece = (a: number, c: number) => b.box('wall', '#ffffff', [(a + c) / 2, H / 2, -T / 2], [c - a, H, T], undefined, 3.4);
    for (const x of xs) { if (x - P > x0 + 0.01) piece(x0, x - P); x0 = x + P; } if (L > x0 + 0.01) piece(x0, L);
    // ---- front wall (one-sided: seen from the corridor only, so a camera behind it looks straight through) + ceiling ----
    if (front) b.geo('wallIn', G.plane, '#ffffff', [L / 2, H / 2, W], [L, H, 1], [0, Math.PI, 0], 'keep', [L / 3.4, 1]);
    b.geo('ceil', G.plane, '#ffffff', [L / 2, H, (W - T) / 2], [L, W + T, 1], [Math.PI / 2, 0, 0], 'keep', [L / 1.2, (W + T) / 1.2]);
    // ---- ends: entrance wall with glass double doors (x = 0), plain end wall (x = L) ----
    if (ends) { const z0 = D.z - D.w / 2, z1 = D.z + D.w / 2, ew = (a: number, c: number, y0: number, y1: number) => b.box('wall', '#ffffff', [-0.1, (y0 + y1) / 2, (a + c) / 2], [0.2, y1 - y0, c - a], undefined, 3.4);
      ew(-T, z0, 0, H); ew(z1, W + 0.2, 0, H); ew(z0, z1, D.h, H);
      for (const z of [z0, z1, D.z]) b.box('metal', '#3a4650', [0.02, D.h / 2, z], [0.1, D.h, z === D.z ? 0.05 : 0.09]); b.box('metal', '#3a4650', [0.02, D.h + 0.04, D.z], [0.1, 0.09, D.w + 0.09]);
      for (const s of [-1, 1]) { b.box('metal', '#c9ccd2', [0.1, 1.05, D.z + s * 0.2], [0.04, 0.04, 0.3]); b.box('metal', '#c9ccd2', [0.08, 1.05, D.z + s * 0.06], [0.04, 0.08, 0.03]); }
      b.box('wall', '#ffffff', [L + 0.1, H / 2, (W - T) / 2], [0.2, H, W + T + 0.2], undefined, 3.4); }
    // ---- ceiling strip lights ----
    const lx: number[] = []; if (lights) for (let x = 1.6; x < L - 0.8; x += C.lightStep) { lx.push(x); b.box('fix', '#f4f0e6', [x, H - 0.03, C.lightZ], [1.7, 0.06, 0.32]); b.box('lampOn', '#ffffff', [x, H - 0.068, C.lightZ], [1.55, 0.03, 0.2]); }
    // ---- posters: frames ----
    const px = posters ? C.posters.filter((x) => x + 0.6 < L) : []; for (const x of px) b.box('col', '#2a2238', [x, 1.65, 0.03], [1.14, 1.6, 0.05]);
    const fx = posters && front ? C.frontPosters.filter((x) => x + 0.6 < L) : []; for (const x of fx) b.box('fix', '#2a2238', [x, 1.65, W - 0.03], [1.14, 1.6, 0.05]);   // no shadow: the one-sided wall behind them casts none either
    // ---- neon sign backing panel + standoffs ----
    const N = C.sign; b.geo('panel', rb(N.w, N.h, 0.08, 0.14), '#1f4a52', [N.x, N.y, N.z]); for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.geo('metal', G.cyl, '#c9ccd2', [N.x + sx * (N.w / 2 - 0.16), N.y + sy * (N.h / 2 - 0.14), N.z + 0.05], [0.03, 0.03, 0.03], [Math.PI / 2, 0, 0]);
    // ---- lobby plant in the corner by the sign ----
    b.geo('col', G.bucket, '#d0532f', [0.55, 0.22, 0.55], [0.24, 0.44, 0.24]); b.geo('col', G.cyl, '#5a3a24', [0.55, 0.43, 0.55], [0.21, 0.02, 0.21]);
    for (const [dx, dy, dz, s] of [[0, 0.85, 0, 0.36], [-0.12, 0.62, 0.1, 0.26], [0.14, 0.66, -0.05, 0.25], [0.02, 1.12, 0.03, 0.24]]) b.geo('leaf', G.ico1, dy > 1 ? '#7a9a46' : '#5f8f3e', [0.55 + dx, dy, 0.55 + dz], [s, s * 1.05, s]);
    // ---- materials ----
    const wt = drawStudioWall('#f4e6cc', '#f2992a', {pattern: 'plain', rail: '#2f6f73', skirt: '#2f6f73', dado: 0.9, seed: 3});
    const wf = wt.clone(); wf.needsUpdate = true;
    const M: Record<string, THREE.Material> = {floor: toonV({map: drawPolishedFloor('#d9c8aa', {seed: 5})}), wall: toonV({map: wt}), wallIn: toonV({map: wf}), ceil: toonV({map: drawCeilingTiles()}), col: toonV(), fix: toonV(), leaf: toonV(),
      paint: toonV({emissive: new THREE.Color('#1a1a1a')}), metal: toonV({emissive: new THREE.Color('#14161c')}), panel: toonV({emissive: new THREE.Color('#0c1a1c')}),
      lampOn: new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.9, 1.8), vertexColors: true})};
    const out = b.meshes(M, {ink: {wall: 0.9, col: 1, fix: 0.8, metal: 0.7, panel: 1, leaf: 0.9}, cast: ['col', 'metal', 'leaf']});
    const posterM = [...px, ...fx].map((_, i) => lookToon({map: arabicTex(() => drawFilmPoster(i % 5)), emissive: new THREE.Color('#3a3430')}));
    const glassM = basicMat(drawDay(), 1.05);
    const neon = {off: basicMat(arabicTex(() => drawNeonSign(SIGN_TEXT, 'off')), 0.9, {transparent: true, alphaTest: 0.08}),
      on: new THREE.MeshBasicMaterial({map: arabicTex(() => drawNeonSign(SIGN_TEXT, 'on')), color: new THREE.Color(1.75, 1.65, 1.5), transparent: true, depthWrite: false}),
      glow: new THREE.MeshBasicMaterial({map: arabicTex(() => drawNeonSign(SIGN_TEXT, 'glow')), color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})};
    const sheenM = new THREE.MeshBasicMaterial({map: glowTex(), color: '#fff2dc', transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending});
    const washM = new THREE.MeshBasicMaterial({map: glowTex(), color: '#ffb070', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending});
    return {out, posterM, px, fx, glassM, neon, lx, sheenM, washM};
  }, [L, front, ends, lights, posters, open]);
  const N = C.sign, on = Math.max(0, Math.min(1, signOn)), D = C.door;
  S.neon.on.opacity = on; S.neon.glow.opacity = on * 0.9; S.washM.opacity = on * 0.22;
  return <group position={position}>
    <Prims o={S.out} />
    {S.px.map((x, i) => <mesh key={x} geometry={G.plane} material={S.posterM[i]} position={[x, 1.65, 0.058]} scale={[1.0, 1.45, 1]} />)}
    {S.fx.map((x, i) => <mesh key={'f' + x} geometry={G.plane} material={S.posterM[S.px.length + i]} position={[x, 1.65, C.w - 0.058]} rotation={[0, Math.PI, 0]} scale={[1.0, 1.45, 1]} />)}
    {ends && [-1, 1].map((s) => <mesh key={s} geometry={G.plane} material={S.glassM} position={[0.015, D.h / 2, D.z + s * D.w / 4]} rotation={[0, Math.PI / 2, 0]} scale={[D.w / 2 - 0.07, D.h - 0.08, 1]} />)}
    {sheen && S.lx.map((x) => <mesh key={x} geometry={G.plane} material={S.sheenM} position={[x, 0.004, C.lightZ - 0.3]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.0, 1.3, 1]} renderOrder={5} />)}
    {/* neon: unlit tubes, lit cores (opacity = signOn), soft text-shaped glow, a warm wash on the wall + floor */}
    <mesh geometry={G.plane} material={S.neon.off} position={[N.x, N.y, N.z + 0.045]} scale={[N.w - 0.24, (N.w - 0.24) * NEON_ASPECT, 1]} />
    {on > 0.01 && <>
      <mesh geometry={G.plane} material={S.neon.on} position={[N.x, N.y, N.z + 0.05]} scale={[N.w - 0.24, (N.w - 0.24) * NEON_ASPECT, 1]} renderOrder={6} />
      <mesh geometry={G.plane} material={S.neon.glow} position={[N.x, N.y, N.z + 0.06]} scale={[(N.w - 0.24) * 1.14, (N.w - 0.24) * NEON_ASPECT * 1.14, 1]} renderOrder={7} />
      <mesh geometry={G.plane} material={S.washM} position={[N.x, N.y, N.z - 0.0]} scale={[N.w * 2.0, N.h * 2.6, 1]} renderOrder={4} />
      <mesh geometry={G.plane} material={S.washM} position={[N.x, 0.005, 1.0]} rotation={[-Math.PI / 2, 0, 0]} scale={[N.w * 1.5, 2.2, 1]} renderOrder={4} />
      <Halo p={[N.x, N.y, N.z + 0.4]} s={5.5} col="#ffc890" o={0.3 * on} />
    </>}
  </group>;
};
