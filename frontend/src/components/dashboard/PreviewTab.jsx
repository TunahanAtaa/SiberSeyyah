/**
 * components/dashboard/PreviewTab.jsx
 * -----------------------------------
 * Taranan sayfanın son ekran görüntüsü.
 */

import { ImageIcon } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import Skeleton from "../ui/Skeleton";

export default function PreviewTab({ screenshotSrc, isScanning, t }) {
  return (
    <div className="relative h-full overflow-hidden">
      {screenshotSrc ? (
        <img src={screenshotSrc} alt={t("browserPreview")} className="h-full w-full object-contain object-top" />
      ) : isScanning ? (
        // İlk ekran görüntüsü gelene kadar: durağan metin yerine shimmer yer tutucu
        <div className="flex h-full flex-col gap-3 p-4" aria-label={t("signalWaiting")}>
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="min-h-0 flex-1" />
          <Skeleton className="h-5 w-3/5" />
        </div>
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
