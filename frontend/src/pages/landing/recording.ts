/**
 * recording.json: yerel test uygulamasında yapılmış gerçek bir taramanın sunucu
 * mesajları. Panelle aynı reducer'dan geçirilir; sayfadaki her veri buradan gelir.
 */

import { buildFindingItems, toMethod, type FindingItem } from "../../scan/findings.ts";
import type { ServerMessage } from "../../scan/protocol.ts";
import { IDLE_STATE, scanReducer, type ScanState } from "../../scan/state.ts";
import data from "./recording.json";

const messages = data.messages as unknown as [number, ServerMessage][];
const startedAt = new Date(2026, 0, 1).getTime(); // Kayıtta saat 00:00:00'dan başlar

export const DURATION: number = data.duration;

export const FINAL: ScanState = messages.reduce(
  (state, [ms, message]) => scanReducer(state, { type: "message", now: startedAt + ms, message }),
  scanReducer(IDLE_STATE, { type: "start", now: startedAt, targetUrl: data.target, useTor: false, withAuth: true }),
);

/** Bulunma sırasıyla. */
export const FOUND: FindingItem[] = buildFindingItems(FINAL.results).toSorted(
  (a, b) => (FINAL.foundAt[a.id]?.at ?? 0) - (FINAL.foundAt[b.id]?.at ?? 0),
);

/** Motorun kanıt cümlesinden, okunacak kısımlar: gönderilen metin ve durum kodları. */
export function getProofParts({ result }: FindingItem): { tried: string; before?: string; after?: string; marker?: string } {
  const evidence = result.evidence ?? "";
  const pick = (pattern: RegExp) => pattern.exec(evidence)?.[1];
  const before = pick(/baseline durum: (\d+)/);

  switch (toMethod(result.detection_method)) {
    case "auth_bypass":
      return { tried: pick(/^'(.+)' kullanıcı/) ?? "", before, after: pick(/payload durum: (\d+)/) };
    case "error_based":
      return { tried: pick(/^Payload '(.+)' ->/) ?? "", before, after: pick(/HTTP (\d+)/) };
    case "union_based": {
      const marker = pick(/enjekte edilen '(\w+)'/);
      return { tried: marker ? `${pick(/prefix="([^"]*)"/) ?? ""} UNION SELECT '${marker}' …`.trim() : "", marker };
    }
    case "dom_execution_reflected":
      return { tried: pick(/^Payload \((.+?)\) alan/) ?? "" };
    case "dom_execution": {
      const { search, hash } = new URL(result.target.url);
      return { tried: decodeURIComponent(search + hash) };
    }
    default:
      return { tried: "" };
  }
}
