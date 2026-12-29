/**
 * components/layout/Navbar.jsx
 * -----------------------------
 * Üst çubuk: hedef URL + tarama eylemi, ayarlar, rapor ve "⋯" menüsü.
 * Tarama durumu burada değil, altındaki StatusStrip'te gösterilir.
 * Dar ekranda URL ve tarama eylemi ikinci satıra iner.
 */

import { useState } from "react";
import { FileDown, Languages, Loader2, Moon, MoreHorizontal, Play, RotateCw, Settings, Square, Sun } from "lucide-react";
import { Link } from "react-router";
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
  onExportReport,
}) {
  const [isStarting, setIsStarting] = useState(false);

  // Buton her zaman yapılacak EYLEMİ yazar
  let action = { text: t("startScan"), shortText: t("startShort"), icon: Play };
  if (isStarting) action = { text: t("starting"), shortText: t("startShort"), icon: Loader2 };
  else if (isScanning) action = { text: t("stopScan"), shortText: t("stopShort"), icon: Square };
  else if (scanStatus !== "idle") action = { text: t("rescan"), shortText: t("rescanShort"), icon: RotateCw };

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
    <header className="relative z-20 mx-3 mt-3 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-3 py-2 lg:mx-6 lg:mt-4 lg:flex-nowrap lg:px-4">
      <h1 className="shrink-0 text-lg font-bold">
        <Link to="/" title={t("goHome")} className="flex items-center gap-2 rounded-md">
          <img src={logoUrl} alt="" className="h-10 w-10 object-contain" />
          <span className="hidden min-[360px]:inline">
            Siber<span className="text-accent-text">Seyyah</span>
          </span>
        </Link>
      </h1>

      <div className="relative order-last flex min-w-0 basis-full items-center gap-2 lg:order-none lg:flex-1 lg:basis-0 lg:gap-3">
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
            className="absolute left-0 top-[calc(100%+12px)] z-10 rounded-md border border-critical bg-surface px-3 py-1 text-xs font-medium text-critical"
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
          <span className="sm:hidden">{action.shortText}</span>
          <span className="hidden sm:inline">{action.text}</span>
        </Button>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1 lg:gap-2">
        <span className="hidden items-center gap-2 sm:flex">
          {torEnabled && <StatusBadge>Tor</StatusBadge>}
          {authEnabled && <StatusBadge>{t("authBadge")}</StatusBadge>}
        </span>
        <IconButton icon={Settings} label={t("settings")} onClick={onOpenSettings} />
        <IconButton icon={FileDown} label={t("getReport")} disabled={!reportEnabled} onClick={onExportReport} className="sm:hidden" />
        <Button icon={FileDown} disabled={!reportEnabled} onClick={onExportReport} className="hidden sm:inline-flex">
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
