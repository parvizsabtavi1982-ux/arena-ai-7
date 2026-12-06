// ENGINE look/sky: a gradient sky dome per time of day (LOOK_SKY[tod]: zenith -> horizon stops + an optional low glow band).
// Sets with their own painted sky (e.g. the desert kit's starry night) can skip this; dusk / dawn / golden need it.
import React from 'react';
import * as THREE from 'three';
import {LOOK_SKY, type Tod} from './look';

const cache = new Map<string, THREE.CanvasTexture>();
function skyTex(tod: Tod) {
  let t = cache.get(tod); if (t) return t;
  const S = LOOK_SKY[tod], c = document.createElement('canvas'); c.width = 8; c.height = 512;
  const g = c.getContext('2d')!, H = c.height / 2, gr = g.createLinearGradient(0, 0, 0, H);
  const stops = [...S.stops]; if (S.glow) stops.push([S.glow[0], S.glow[1]]); stops.sort((a, b) => a[0] - b[0]);
  for (const [p, col] of stops) gr.addColorStop(Math.min(1, Math.max(0, p)), col);
  g.fillStyle = gr; g.fillRect(0, 0, c.width, H);
  g.fillStyle = S.stops[S.stops.length - 1][1]; g.fillRect(0, H, c.width, H);   // below the horizon (hidden by the ground)
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cache.set(tod, t); return t;
}
/** sky dome centred on `at` (radius r, below the camera far plane) */
export const SkyDome: React.FC<{tod: Tod; at?: [number, number, number]; r?: number}> = ({tod, at = [0, 0, 0], r = 380}) => {
  const m = React.useMemo(() => new THREE.MeshBasicMaterial({map: skyTex(tod), side: THREE.BackSide, fog: false, depthWrite: false}), [tod]);
  const geo = React.useMemo(() => new THREE.SphereGeometry(r, 48, 24), [r]);
  return <mesh geometry={geo} material={m} position={at} renderOrder={-10} />;
};
