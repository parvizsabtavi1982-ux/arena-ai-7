// LOOK: flat toon materials, the light story (LOOK_PRESETS per time of day, blended by rigAt) and one sky per time of day.
import * as THREE from 'three';

/** experiment switch kept for compatibility (always off in the kit) */
export const X = (_k: string) => false;
export const V5 = false;
export type Tod = 'day' | 'golden' | 'workshop' | 'indoor' | 'dusk' | 'night' | 'blue' | 'dawn';

/** 3-step hard toon ramp: shadow / mid / lit */
export const LOOK_RAMP = (() => {
  const d = new Uint8Array([110, 110, 130, 255, 190, 190, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();

/** one simple rig: warm key sun from the front-side (~40° up), cool sky fill, a little ambient */
export const LOOK_LIGHT = {sun: '#fff3e0', sunI: 3.5, sunOff: [8, 9, 7] as [number, number, number], skyFill: '#a9c4ee', groundFill: '#c9a983', hemiI: 0.9, amb: '#ffffff', ambI: 0.25};

type Sky = {stops: [number, string][]; cap: string; skyline: [string, string]; cloud: string; cloudShade: string; glow?: [number, string]};
const SKY: Sky = {stops: [[0, '#4a86d8'], [0.6, '#9cc4ee'], [1, '#e8eff4']], cap: '#4a86d8', skyline: ['rgba(160,184,220,.7)', 'rgba(140,164,206,.75)'], cloud: 'rgba(255,255,255,.95)', cloudShade: 'rgba(170,182,220,.45)'};
const sky = (a: string, b: string, c: string, haze: string, cloud: string, glow?: [number, string]): Sky =>
  ({stops: [[0, a], [0.6, b], [1, c]], cap: a, skyline: [haze, haze], cloud, cloudShade: 'rgba(40,40,80,.35)', glow});
/** one sky per time of day (a set's sky dome reads LOOK_SKY[tod]; the renderer's background reads LOOK_PRESETS[tod].bg) */
export const LOOK_SKY: Record<Tod, Sky> = {day: SKY, workshop: SKY, indoor: SKY,
  golden: sky('#5d86cc', '#f2b880', '#ffd9a0', 'rgba(210,150,120,.6)', 'rgba(255,226,196,.9)', [0.82, '#ffd08a']),
  dusk: sky('#2e3768', '#a0628a', '#f0a070', 'rgba(120,90,130,.6)', 'rgba(240,170,170,.75)', [0.88, '#ff9a5a']),
  night: sky('#0d1630', '#1c2c55', '#33467a', 'rgba(40,55,95,.7)', 'rgba(120,140,190,.35)', [0.15, '#e8eeff']),
  blue: sky('#081028', '#12224c', '#21386c', 'rgba(30,45,90,.7)', 'rgba(90,110,170,.3)', [0.15, '#dfe8ff']),
  dawn: sky('#6d8fd0', '#f0b8a0', '#ffe0b8', 'rgba(220,170,150,.6)', 'rgba(255,236,220,.9)', [0.86, '#ffe0a0'])};

/** LIGHT THAT FOLLOWS THE STORY (measured on the reference: the palette swings between the thirds, e.g. warm → blue
 *  night at the climax → warm). Each preset is a whole light rig + the background colour; a video's look.ts lists
 *  [seconds, preset] in TOD and the renderer blends from one preset to the next over BLEND seconds. */
/** tint = colour multiplied into the flat (unlit) character and animal cards so they sit in the same light as the set */
export type Rig = {sun: string; sunI: number; sunOff: [number, number, number]; skyFill: string; groundFill: string; hemiI: number; amb: string; ambI: number; bg: string; vignette: number; tint: string; practical: number};
export const LOOK_PRESETS: Record<Tod, Rig> = {
  day: {...LOOK_LIGHT, bg: '#4a86d8', vignette: 0.18, tint: '#ffffff', practical: 0},
  golden: {sun: '#ffc68a', sunI: 3.1, sunOff: [10, 5, 6], skyFill: '#a2b7e6', groundFill: '#d9a06c', hemiI: 0.85, amb: '#fff0de', ambI: 0.25, bg: '#f0a25a', vignette: 0.22, tint: '#fff1dc', practical: 0.2},
  workshop: {...LOOK_LIGHT, bg: '#4a86d8', vignette: 0.2, tint: '#ffffff', practical: 0.5},
  indoor: {sun: '#ffe6c2', sunI: 2.3, sunOff: [3, 10, 6], skyFill: '#ead8bb', groundFill: '#a88a66', hemiI: 0.95, amb: '#fff2dc', ambI: 0.38, bg: '#3b3125', vignette: 0.26, tint: '#fff2e2', practical: 1},
  dusk: {sun: '#ffb070', sunI: 2.4, sunOff: [-9, 4, 6], skyFill: '#5f6fb5', groundFill: '#b07a58', hemiI: 0.8, amb: '#c9a6b8', ambI: 0.3, bg: '#2e3768', vignette: 0.3, tint: '#f4dcd4', practical: 0.45},
  night: {sun: '#a9c0ff', sunI: 1.5, sunOff: [-6, 12, 8], skyFill: '#3b578f', groundFill: '#2c3149', hemiI: 0.8, amb: '#62739f', ambI: 0.36, bg: '#111c38', vignette: 0.36, tint: '#aab4dc', practical: 1},
  // blue: the cold one (a flashback, a threat). Kept a step less saturated than it looks right: whites must stay white
  // (v2 first render: the white pickup read as lavender)
  blue: {sun: '#c2cdf2', sunI: 1.45, sunOff: [-4, 12, 9], skyFill: '#5068b0', groundFill: '#2a2c44', hemiI: 0.8, amb: '#7282b2', ambI: 0.4, bg: '#0a1532', vignette: 0.4, tint: '#a8b2dc', practical: 1},
  dawn: {sun: '#ffcf96', sunI: 2.8, sunOff: [12, 3, 5], skyFill: '#9fb2e2', groundFill: '#dca878', hemiI: 0.85, amb: '#ffe9d6', ambI: 0.28, bg: '#e6a27a', vignette: 0.22, tint: '#ffeadc', practical: 0.1},
};
export const BLEND = 0.6;
const mixHex = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
/** the light rig at time t (seconds) for a [seconds, preset, blend?] list. blend = seconds to fade in from the
 *  previous preset (default BLEND); 0 = change on the cut (use 0 when the camera cuts to another place). */
export const rigAt = (tod: readonly (readonly [number, Tod, number?])[], t: number): {rig: Rig; tod: Tod} => {
  let i = 0; while (i + 1 < tod.length && tod[i + 1][0] <= t) i++;
  const cur = LOOK_PRESETS[tod[i][1]], prev = i > 0 ? LOOK_PRESETS[tod[i - 1][1]] : cur, bl = tod[i][2] ?? BLEND;
  const k = i > 0 && bl > 0 ? Math.min(1, (t - tod[i][0]) / bl) : 1, e = k * k * (3 - 2 * k);
  if (e >= 1) return {rig: cur, tod: tod[i][1]};
  return {tod: tod[i][1], rig: {sun: mixHex(prev.sun, cur.sun, e), sunI: mixN(prev.sunI, cur.sunI, e), sunOff: [0, 1, 2].map((j) => mixN(prev.sunOff[j], cur.sunOff[j], e)) as [number, number, number],
    skyFill: mixHex(prev.skyFill, cur.skyFill, e), groundFill: mixHex(prev.groundFill, cur.groundFill, e), hemiI: mixN(prev.hemiI, cur.hemiI, e),
    amb: mixHex(prev.amb, cur.amb, e), ambI: mixN(prev.ambI, cur.ambI, e), bg: mixHex(prev.bg, cur.bg, e), vignette: mixN(prev.vignette, cur.vignette, e),
    tint: mixHex(prev.tint, cur.tint, e), practical: mixN(prev.practical, cur.practical, e)}};
};

/** colours are used as given (no harmonising) */
export const lookPal = (c: string) => c;
export const lookColor = (c: THREE.ColorRepresentation) => new THREE.Color(c);
export const lookHex = (c: string) => '#' + new THREE.Color(c).getHexString();
export const lookToon = (o: THREE.MeshToonMaterialParameters, _gloss = 0) => new THREE.MeshToonMaterial({...o, gradientMap: LOOK_RAMP});

/** ground colours + shadow-map size used by the kits */
export const LOOK_PREM = {shadow: {extent: 20, mapSize: 2048, dist: 40, far: 90}, asphalt: '#5c5e6c', sidewalk: '#b9b3a8'};
export const todAt = (_f: number): Tod => 'day';
