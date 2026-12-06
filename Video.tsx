// RENDER: the light story rig + set + characters + vignette, dissolves between takes, flashes, word-by-word captions (Arabic aware).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {rigAt, type Rig} from '../look/look';
import * as STORY_LOOK from '@story/look';
const TOD = STORY_LOOK.TOD;
/** a video's look.ts can export CAPTIONS = false (e.g. a wide video whose captions are laid over later) */
const CAPTIONS = (STORY_LOOK as {CAPTIONS?: boolean}).CAPTIONS !== false;
import {TOTAL, warp} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, flashAt, Cam, TAKES, CUTS} from '../camera/camera';
import {Character, setCharTint} from '../chars/rig';
import {WORDS, CAPS} from '@story/timeline';
import {AUDIO, SetBefore, SetAfter, useSetData} from '@story/set';
export {TOTAL};

const Rig: React.FC<{c: Cam}> = ({c}) => { const {camera} = useThree(); camera.layers.enableAll(); applyCam(camera as THREE.PerspectiveCamera, c); return null; };   // characters live on a separate layer (NOINK)

/** one key light (sun or moon, casts shadows) + sky fill + a little ambient — see references/07_LIGHT.md.
 *  The rig comes from the video's light story (look.ts TOD → engine/look LOOK_PRESETS, blended). */
const Lights: React.FC<{at: THREE.Vector3; L: Rig}> = ({at, L}) => {
  const target = React.useMemo(() => new THREE.Object3D(), []);
  target.position.set(at.x, 0, at.z);
  return (<>
    <primitive object={target} />
    <ambientLight intensity={L.ambI} color={L.amb} />
    <hemisphereLight args={[L.skyFill, L.groundFill, L.hemiI]} />
    <directionalLight position={[at.x + L.sunOff[0], L.sunOff[1], at.z + L.sunOff[2]]} target={target} intensity={L.sunI} color={L.sun} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-0.0004} />
  </>);
};

/** captions: 1-3 words, white heavy + black outline, centred at 70 % height (measured on the reference: 70.6 %).
 *  Arabic (any RTL script) is detected per caption: Noto Sans Arabic, right-to-left, tashkeel and punctuation hidden on
 *  screen (the voice script keeps its tashkeel so the voice reads names right). Latin keeps the original Impact look. */
const RTL = /[֐-ࣿ]/;
const ARABIC_FONT = 'StudioArabic, "Noto Sans Arabic", Tahoma, sans-serif';
let arabicFont: Promise<void> | null = null;
const loadArabic = () => (arabicFont ??= new FontFace('StudioArabic', `url(${staticFile('fonts/NotoSansArabic.ttf')})`, {weight: '100 900'})
  .load().then((ff) => { (document.fonts as any).add(ff); }).catch(() => undefined));
const onScreen = (s: string) => s.replace(/[ً-ْٰ]/g, '').replace(/[.,،؛:!?؟"«»…]/g, '').trim();
const Caption: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]][1] <= t) ci = i;
  if (ci < 0) return null;
  const [a, b] = CAPS[ci], end = WORDS[b][2] + 0.6, next = CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]][1] : 1e9;
  if (t > Math.min(end, next)) return null;
  const raw = WORDS.slice(a, b + 1).map((w) => w[0]).join(' '), rtl = RTL.test(raw), k = width / 1080;
  const txt = rtl ? onScreen(raw) : raw.toLowerCase();
  return <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.7, transform: 'translateY(-50%)', textAlign: 'center', direction: rtl ? 'rtl' : 'ltr',
    fontFamily: rtl ? ARABIC_FONT : 'Impact, "Arial Black", sans-serif', fontWeight: rtl ? 800 : 400,
    fontSize: (rtl ? 78 : 74) * k, color: '#fff', WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', padding: `0 ${50 * k}px`}}>{txt}</div>;
};

/** the 3D picture at real time rt (camera, light, set, people) */
const Scene: React.FC<{rt: number; width: number; height: number}> = ({rt, width, height}) => {
  const f = warp(rt) * 30, d = useSetData(), st = stage(f), cc = camAt(rt), cam = cc.p, vel = velocities(f, st);
  const {rig, tod} = rigAt(TOD, rt);
  setCharTint(new THREE.Color(rig.tint));   // flat character cards take the light's colour (the last Scene rendered wins: the live one)
  return (<AbsoluteFill>
    <ThreeCanvas width={width} height={height} shadows camera={{fov: 38, near: 0.05, far: 450}}>
      <color attach="background" args={[rig.bg]} />
      <Rig c={cc} />
      <Lights at={cc.anchor} L={rig} />
      <SetBefore d={d} f={f} st={st} cam={cam} vel={vel} tod={tod} />
      {st.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} vel={vel[i]} />)}
      <SetAfter d={d} f={f} st={st} cam={cam} vel={vel} tod={tod} />
    </ThreeCanvas>
    {rig.vignette > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 55%, rgba(8,6,20,${rig.vignette}) 100%)`}} />}
  </AbsoluteFill>);
};

/** EDITS (measured on the reference: ~13 short cross-dissolves per Short at place / time changes, ~1 hard cut).
 *  A take with `edit: 'dissolve'` is entered by a DISSOLVE-frame cross-fade centred on its cut: before the cut the next
 *  take's first frame fades in over the live picture, after the cut the last frame of the old take fades out. */
const DISSOLVE = 5 / 30;
const DIS_CUTS = TAKES.map((t, i) => ({t, i})).filter(({t, i}) => i > 0 && (t as {edit?: string}).edit === 'dissolve').map(({i}) => CUTS[i - 1]);
const ghostAt = (rt: number): {at: number; a: number} | null => {
  for (const tc of DIS_CUTS) { const h = DISSOLVE / 2, s = (u: number) => u * u * (3 - 2 * u);
    if (rt >= tc - h - 1e-6 && rt < tc - 1e-6) return {at: tc + 1e-4, a: 0.5 * s((rt - (tc - h)) / h)};
    if (rt >= tc - 1e-6 && rt < tc + h) return {at: tc - 1 / 30, a: 0.5 * s(1 - (rt - tc) / h)}; }
  return null;
};

export const Video: React.FC = () => {
  const fr = useCurrentFrame(), {width, height} = useVideoConfig(), rt = fr / 30;
  const [fontWait] = React.useState(() => (RTL.test(WORDS.map((w) => w[0]).join(' ')) ? delayRender('arabic caption font') : null));
  React.useEffect(() => { if (fontWait !== null) loadArabic().then(() => continueRender(fontWait)); }, [fontWait]);
  const fl = flashAt(rt), g = ghostAt(rt);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {AUDIO.voice && <Audio src={staticFile(AUDIO.voice)} />}
      {AUDIO.bed && <Audio src={staticFile(AUDIO.bed)} volume={(AUDIO as {bedVolume?: number}).bedVolume ?? 1} />}
      {g && g.a > 0.01 && <AbsoluteFill style={{opacity: g.a, zIndex: 2}}><Scene rt={g.at} width={width} height={height} /></AbsoluteFill>}
      <AbsoluteFill style={{zIndex: 1}}><Scene rt={rt} width={width} height={height} /></AbsoluteFill>
      {fl > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: fl, zIndex: 3}} />}
      {CAPTIONS && <AbsoluteFill style={{zIndex: 4}}><Caption f={fr} width={width} height={height} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
