/**
 * components/layout/Navbar.jsx
 * -----------------------------
 * Üst navbar: Radar logo, URL input, Start/Stop butonu, Tor toggle, tema/dil toggle, PDF butonu.
 */

import React from "react";
import {
  Play,
  Square,
  CheckCircle,
  Info,
  AlertTriangle,
  Moon,
  Sun,
  Languages,
  FileDown,
  Loader2,
} from "lucide-react";
import logoUrl from "../../assets/logo.png";
import UrlInput from "../ui/UrlInput";
import TorToggle from "../ui/TorToggle";
import AuthToggle from "../ui/AuthToggle";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";

export default function Navbar({
  targetUrl,
  onUrlChange,
  isScanning,
  scanStatus,
  onToggleScan,
  onValidateTarget,
  urlInvalid,
  torEnabled,
  onToggleTor,
  theme,
  onToggleTheme,
  lang,
  onToggleLanguage,
  t,
  onExportPdf,
  authConfig,
  setAuthConfig,
}) {
  const [isStarting, setIsStarting] = React.useState(false);

  // Start/Stop buton durumu
  let btnText = isStarting ? t("starting") : t("startScan");
  let BtnIcon = isStarting ? Loader2 : Play;
  let btnDisabled = isStarting;

  if (isScanning) {
    btnText = t("stopScan");
    BtnIcon = Square;
  } else if (scanStatus === "completed") {
    btnText = t("btnCompleted");
    BtnIcon = CheckCircle;
  } else if (scanStatus === "stopped") {
    btnText = t("scanStopped");
    BtnIcon = Info;
  } else if (scanStatus === "failed" || scanStatus === "disconnected") {
    btnText = t(scanStatus);
    BtnIcon = AlertTriangle;
  }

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
  const pdfEnabled = ["completed", "stopped", "failed", "disconnected"].includes(scanStatus);

  return (
    <header className="relative z-20 mx-6 mt-4 flex shrink-0 items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4">
      {/* Logo Area */}
      <div className="flex shrink-0 items-center gap-3">
        <img src={logoUrl} alt="" className="h-14 w-14 shrink-0 object-contain" />
        <h1 className="text-lg font-bold">
          Siber<span className="text-accent-text">Seyyah</span>
        </h1>
      </div>

      {/* Action Center */}
      <div className="relative flex min-w-0 max-w-2xl flex-1 items-center gap-4">
        <UrlInput
          value={targetUrl}
          onChange={onUrlChange}
          disabled={isScanning}
          invalid={urlInvalid}
          placeholder={t("urlPlaceholder")}
          label={t("targetUrlLabel")}
          quickTargetsLabel={t("quickTargets")}
        />
        {urlInvalid && (
          <p role="alert" className="absolute left-0 top-full whitespace-nowrap text-xs font-medium text-critical">
            {t("invalidTargetUrl")}
          </p>
        )}

        <AuthToggle authConfig={authConfig} setAuthConfig={setAuthConfig} disabled={isScanning} t={t} />

        <Button
          variant={isScanning ? "danger" : "primary"}
          icon={BtnIcon}
          iconClassName={isStarting && "animate-spin"}
          className="shrink-0"
          onClick={handleScanClick}
          disabled={btnDisabled}
        >
          {btnText}
        </Button>
      </div>

      {/* Right Controls */}
      <div className="flex shrink-0 items-center justify-end gap-2">
        <TorToggle enabled={torEnabled} onToggle={onToggleTor} disabled={isScanning} label={t("torModeBtn")} />
        <IconButton icon={theme === "dark" ? Sun : Moon} label={t("changeTheme")} onClick={onToggleTheme} />
        <Button
          variant="ghost"
          icon={Languages}
          className="px-2"
          onClick={onToggleLanguage}
          aria-label={t("changeLanguage")}
          title={t("changeLanguage")}
        >
          {lang.toUpperCase()}
        </Button>
        <div aria-hidden="true" className="h-6 w-px bg-line" />
        <Button icon={FileDown} className="shrink-0" disabled={!pdfEnabled} onClick={onExportPdf}>
          {t("getReport")}
        </Button>
      </div>
    </header>
  );
}
