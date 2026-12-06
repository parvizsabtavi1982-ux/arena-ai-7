// ENGINE kit "studio": the whole «سوّيها ستوديو» at its default layout - the corridor + the five rooms at their portals
// (STUDIO-local frame, see studioData.ts). Use the pieces directly for a custom layout (each takes `position`).
import React from 'react';
import {type V3} from '../desert/kit';
import {CORRIDOR, ROOM, ROOM_KEYS, roomX, type RoomKey} from './studioData';
import {Corridor} from './corridor';
import {RoomMeasure, RoomTeam, RoomDirector, RoomInspect, RoomJudge} from './rooms';

export type StudioP = {
  position?: V3; length?: number; rooms?: RoomKey[];
  signOn?: number; front?: boolean; ends?: boolean;
  /** RoomInspect: counter value, archive tape pulled out (0-based index, v1 = 0), filmstrip marks (1 ✓, 2 ✗) */
  count?: number; pulled?: number | null; marks?: number[];
  /** RoomJudge: screen brightness of TV «أ» / «ب» (0..1), the three score paddles on the bench */
  tvA?: number; tvB?: number; cards?: string[];
  /** RoomMeasure: the three numbers on the stats board (right to left) */
  vals?: string[];
};
export const Studio: React.FC<StudioP> = (P) => {
  const L = P.length ?? CORRIDOR.len, ks = (P.rooms ?? ROOM_KEYS).filter((k) => roomX(k) + ROOM.portal.px1 <= L), at = (k: RoomKey): V3 => [roomX(k), 0, 0];
  return <group position={P.position}>
    <Corridor signOn={P.signOn} length={L} front={P.front} ends={P.ends} rooms={ks} />
    {ks.includes('measure') && <RoomMeasure position={at('measure')} vals={P.vals} />}
    {ks.includes('team') && <RoomTeam position={at('team')} />}
    {ks.includes('director') && <RoomDirector position={at('director')} />}
    {ks.includes('inspect') && <RoomInspect position={at('inspect')} count={P.count} pulled={P.pulled} marks={P.marks} />}
    {ks.includes('judge') && <RoomJudge position={at('judge')} tvA={P.tvA} tvB={P.tvB} cards={P.cards} />}
  </group>;
};
