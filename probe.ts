// PROBE: print the camera, the setup and every person (position, action, head point) at chosen seconds.
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/probe.ts 28.13,28.5,30
import {camAt, setupAt, charPts} from '../camera/camera';
import {stage, velocities} from '../core/staging';
const f3 = (a: number[]) => a.map((x) => x.toFixed(2)).join(',');
for (const t of (process.argv[2] ?? '0').split(',').map(Number)) {
  const c = camAt(t), s = setupAt(t), st = stage(t * 30), v = velocities(t * 30, st);
  console.log(`${t.toFixed(2)}s  take ${s.shot} key ${s.k}${s.moving ? ' (moving)' : ''}  sub ${s.s.sub.join('+')} ${s.s.size}  cam ${f3(c.p.toArray())}  aim ${f3(c.anchor.toArray())}  fov ${c.fov.toFixed(1)}`);
  st.people.forEach((p, i) => { const q = charPts(p, t * 30, c.p, v[i]); console.log(`    ${p.who.padEnd(9)} at ${f3(p.p)}  ${p.act ?? 'idle'}  head ${f3(q.head.toArray())}`); });
}
