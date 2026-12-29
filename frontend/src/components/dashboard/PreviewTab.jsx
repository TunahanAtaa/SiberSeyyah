/**
 * components/dashboard/PreviewTab.jsx
 * -----------------------------------
 * Taranan sayfanın son ekran görüntüsü.
 */

import { ImageIcon } from "lucide-react";
import EmptyState from "../ui/EmptyState";

export default function PreviewTab({ screenshotSrc, isScanning, t }) {
  return (
    <div className="relative h-full overflow-hidden">
      {screenshotSrc ? (
        <img src={screenshotSrc} alt={t("browserPreview")} className="h-full w-full object-contain object-top" />
      ) : (
        <div className="grid-backdrop h-full">
          <EmptyState icon={ImageIcon}>{t("signalWaiting")}</EmptyState>
        </div>
      )}
      {isScanning && (
        <div className="scanner-beam pointer-events-none absolute left-0 right-0 h-10 animate-scan-line" />
      )}
    </div>
  );
}
