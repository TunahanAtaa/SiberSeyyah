/**
 * recording.json: yerel test uygulamasında yapılmış gerçek bir taramanın sunucu
 * mesajları. Laboratuvarla aynı reducer'dan geçirilir; her mesaj bir karedir.
 */

import { buildFindingItems, type FindingItem } from "../../scan/findings.ts";
import type { ServerMessage } from "../../scan/protocol.ts";
import { IDLE_STATE, scanReducer, type Moment, type ScanState } from "../../scan/state.ts";
import data from "./recording.json";

const messages = data.messages as unknown as [number, ServerMessage][];

function buildFrames(): ScanState[] {
  const startedAt = new Date(2026, 0, 1).getTime(); // Kayıtta saat 00:00:00'dan başlar
  let state = scanReducer(IDLE_STATE, {
    type: "start",
    now: startedAt,
    targetUrl: data.target,
    useTor: false,
    withAuth: true,
  });
  return messages.map(([ms, message]) => {
    state = scanReducer(state, { type: "message", now: startedAt + ms, message });
    return state;
  });
}

export const FRAMES = buildFrames();
export const LAST_FRAME = FRAMES.length - 1;
export const DURATION: number = data.duration;
export const FINAL: ScanState = FRAMES[LAST_FRAME]!;

export type FoundItem = Moment & { item: FindingItem };

/** Bulunma sırasıyla, konumu bilinen bulgular. */
export function getFound(scan: ScanState): FoundItem[] {
  return buildFindingItems(scan.results)
    .flatMap((item) => {
      const moment = scan.foundAt[item.id];
      return moment ? [{ ...moment, item }] : [];
    })
    .sort((a, b) => a.at - b.at);
}
