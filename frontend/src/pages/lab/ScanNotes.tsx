/** Sonucun nasıl okunması gerektiğini değiştiren durumlar. */

import { usePreferences } from "../../app/preferences.context.tsx";
import type { MessageKey } from "../../i18n/index.ts";
import { countResults } from "../../scan/findings.ts";
import type { ScanState } from "../../scan/state.ts";
import Button from "../../ui/Button.tsx";
import Notice from "../../ui/Notice.tsx";

const ENDED: Partial<Record<ScanState["status"], { key: MessageKey; tone: "warning" | "danger" }>> = {
  stopped: { key: "stoppedNote", tone: "warning" },
  failed: { key: "failedNote", tone: "danger" },
  disconnected: { key: "disconnectedNote", tone: "danger" },
};

export default function ScanNotes({ scan }: { scan: ScanState }) {
  const { t } = usePreferences();
  const { untested } = countResults(scan.results);
  const ended = ENDED[scan.status];
  if (!ended && untested === 0) return null;
  return (
    <div className="shrink-0 space-y-3 border-b border-line px-4 py-3">
      {ended && <Notice tone={ended.tone}>{t(ended.key)}</Notice>}
      {untested > 0 && <Notice tone="warning">{t("untestedNote", { n: untested })}</Notice>}
    </div>
  );
}

/** 401/403 alan istekler; metin, taramanın girişli olup olmadığına göre değişir. */
export function AuthNote({ scan, onEditLogin }: { scan: ScanState; onEditLogin: () => void }) {
  const { t } = usePreferences();
  const { status, authBlocked, withAuth } = scan;
  if (status === "scanning" || authBlocked.length === 0) return null;
  return (
    <div className="px-4 pb-6 lg:px-5">
      <Notice>
        <p>{t(withAuth ? "authDeniedNote" : "authBlockedNote", { n: authBlocked.length })}</p>
        <ul className="mt-1 font-mono text-xs text-muted">
          {authBlocked.slice(0, 3).map(({ method, url, status: code }) => (
            <li key={`${method} ${url}`} className="truncate" title={url}>{code} {method} {url}</li>
          ))}
        </ul>
        <Button size="sm" className="mt-3" onClick={onEditLogin}>{t(withAuth ? "authReview" : "authAdd")}</Button>
      </Notice>
    </div>
  );
}
