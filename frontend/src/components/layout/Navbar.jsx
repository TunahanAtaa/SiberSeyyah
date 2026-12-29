/**
 * components/layout/Navbar.jsx
 * -----------------------------
 * Üst çubuk: hedef URL + tarama eylemi, ayarlar, rapor ve "⋯" menüsü.
 * Tarama durumu burada değil, altındaki StatusStrip'te gösterilir.
 */

import { useState } from "react";
import { FileDown, Languages, Loader2, Moon, MoreHorizontal, Play, RotateCw, Settings, Square, Sun } from "lucide-react";
import logoUrl from "../../assets/logo.png";
import { StatusBadge } from "../ui/Badge";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import Menu from "../ui/Menu";
import UrlInput from "../ui/UrlInput";

export default function Navbar({
  targetUrl,
  onUrlChange,
  isScanning,
  scanStatus,
  onToggleScan,
  onValidateTarget,
  urlInvalid,
  torEnabled,
  authEnabled,
  onOpenSettings,
  theme,
  onToggleTheme,
  onToggleLanguage,
  t,
  onExportPdf,
}) {
  const [isStarting, setIsStarting] = useState(false);

  // Buton her zaman yapılacak EYLEMİ yazar
  let action = { text: t("startScan"), icon: Play };
  if (isStarting) action = { text: t("starting"), icon: Loader2 };
  else if (isScanning) action = { text: t("stopScan"), icon: Square };
  else if (scanStatus !== "idle") action = { text: t("rescan"), icon: RotateCw };

  const handleScanClick = () => {
    if (!isScanning && !onValidateTarget()) return;

    if (!isScanning && scanStatus === "idle") {
      setIsStarting(true);
      setTimeout(() => {
        setIsStarting(false);
        onToggleScan();
      }, 400);
    } else {
      onToggleScan();
    }
  };

  // Yarım taramada da rapor alınabilir; rapor "tamamlanmadı" uyarısı taşır.
  const reportEnabled = ["completed", "stopped", "failed", "disconnected"].includes(scanStatus);

  return (
    <header className="relative z-20 mx-6 mt-4 flex shrink-0 items-center gap-4 rounded-lg border border-line bg-surface px-4 py-2">
      <div className="flex shrink-0 items-center gap-2">
        <img src={logoUrl} alt="" className="h-10 w-10 object-contain" />
        <h1 className="text-lg font-bold">
          Siber<span className="text-accent-text">Seyyah</span>
        </h1>
      </div>

      <div className="relative flex min-w-0 flex-1 items-center gap-3">
        <UrlInput
          value={targetUrl}
          onChange={onUrlChange}
          disabled={isScanning}
          invalid={urlInvalid}
          errorId="target-url-error"
          placeholder={t("urlPlaceholder")}
          label={t("targetUrlLabel")}
          quickTargetsLabel={t("quickTargets")}
        />
        {urlInvalid && (
          <p
            id="target-url-error"
            role="alert"
            className="absolute left-0 top-[calc(100%+12px)] z-10 whitespace-nowrap rounded-md border border-critical bg-surface px-3 py-1 text-xs font-medium text-critical"
          >
            {t("invalidTargetUrl")}
          </p>
        )}
        <Button
          variant={isScanning ? "danger" : "primary"}
          icon={action.icon}
          iconClassName={isStarting && "animate-spin"}
          className="shrink-0"
          onClick={handleScanClick}
          disabled={isStarting}
        >
          {action.text}
        </Button>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {torEnabled && <StatusBadge>Tor</StatusBadge>}
        {authEnabled && <StatusBadge>{t("authBadge")}</StatusBadge>}
        <IconButton icon={Settings} label={t("settings")} onClick={onOpenSettings} />
        <Button icon={FileDown} disabled={!reportEnabled} onClick={onExportPdf}>
          {t("getReport")}
        </Button>
        <Menu
          icon={MoreHorizontal}
          label={t("moreMenu")}
          items={[
            {
              icon: theme === "dark" ? Sun : Moon,
              label: t(theme === "dark" ? "toLightTheme" : "toDarkTheme"),
              onSelect: onToggleTheme,
            },
            { icon: Languages, label: t("switchLanguage"), onSelect: onToggleLanguage },
          ]}
        />
      </div>
    </header>
  );
}
