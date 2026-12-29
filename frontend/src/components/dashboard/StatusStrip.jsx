/**
 * components/dashboard/StatusStrip.jsx
 * ------------------------------------
 * Tek satırlık tarama durumu. Yalnızca sunucunun bildirdiği değerler gösterilir;
 * gerçek bir yüzde olmadığı için ilerleme çubuğu yoktur.
 */

import { AnimatePresence, motion } from "framer-motion";
import { StatusBadge } from "../ui/Badge";
import { DUR, EASE } from "../../motion";

const STATUSES = {
  idle: { tone: "neutral", labelKey: "statusIdle" },
  scanning: { tone: "active", labelKey: "btnActive" },
  completed: { tone: "success", labelKey: "btnCompleted" },
  stopped: { tone: "neutral", labelKey: "statusStopped", bodyKey: "scanStoppedBody" },
  failed: { tone: "danger", labelKey: "failed", bodyKey: "scanFailedBody" },
  disconnected: { tone: "danger", labelKey: "disconnected", bodyKey: "scanDisconnectedBody" },
};

function formatElapsed(seconds) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

export default function StatusStrip({ scanStatus, currentStep, progress, endpointCount, elapsedTime, t, format }) {
  const { tone, labelKey, bodyKey } = STATUSES[scanStatus];
  const steps = t("stepper");

  return (
    <div className="mx-3 mt-3 flex min-h-10 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-line bg-surface px-4 py-2 text-xs text-secondary shadow-panel lg:mx-6">
      <StatusBadge tone={tone}>{t(labelKey)}</StatusBadge>

      {scanStatus !== "idle" && (
        <>
          {/* Tamamlanan taramada aşama bilgisi gereksiz; yarıda kalanda nerede kaldığını gösterir */}
          {scanStatus !== "completed" && (
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={currentStep}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: DUR.micro, ease: EASE.standard }}
                className="font-medium text-fg"
              >
                {steps[currentStep]} <span className="font-mono">{currentStep + 1}/{steps.length}</span>
              </motion.span>
            </AnimatePresence>
          )}
          <span className="font-mono">{format("stripPages", { n: progress.pages })}</span>
          <span className="font-mono" title={t("elapsedLabel")}>{formatElapsed(elapsedTime)}</span>
          <span className="font-mono">{format("stripEndpoints", { n: endpointCount })}</span>
        </>
      )}

      {bodyKey && (
        <span className={tone === "danger" ? "text-critical" : "text-fg"}>
          {t(bodyKey)}
        </span>
      )}
    </div>
  );
}
