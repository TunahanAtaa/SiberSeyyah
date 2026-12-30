/** Ekran okuyucuya durum ve bulgu sayısını duyurur; günlük satırları duyurulmaz. */

import { usePreferences } from "../../app/preferences.context.tsx";
import type { MessageKey } from "../../i18n/index.ts";
import { countResults } from "../../scan/findings.ts";
import type { Phase, ScanState, ScanStatus } from "../../scan/state.ts";

const PHASES: Record<Phase, MessageKey> = { crawl: "phaseCrawl", sqli: "phaseSqli", xss: "phaseXss" };
const ENDINGS: Partial<Record<ScanStatus, MessageKey>> = {
  completed: "statusCompleted",
  stopped: "stoppedNote",
  failed: "failedNote",
  disconnected: "disconnectedNote",
};

export default function ScanAnnouncer({ scan }: { scan: ScanState }) {
  const { t } = usePreferences();
  const { vulnerable } = countResults(scan.results);
  const ending = ENDINGS[scan.status];
  return (
    <div className="sr-only">
      <p role="status">
        {scan.status === "scanning" ? t("announcePhase", { phase: t(PHASES[scan.phase]) }) : ending ? t(ending) : ""}
      </p>
      <p role="status">{vulnerable > 0 ? t("announceFindings", { n: vulnerable }) : ""}</p>
    </div>
  );
}
