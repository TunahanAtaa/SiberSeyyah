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
  let btnText = isStarting ? t("starting") || "Başlatılıyor..." : t("startScan");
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

  // Start scan button: flat cyan, dark text. Stop: amber.
  let scanBtnClass;
  if (isScanning) {
    scanBtnClass = "bg-amber-600 hover:bg-amber-500 text-white shadow-sm";
  } else {
    scanBtnClass = "bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-[#090D16] shadow-sm";
  }

  return (
    <header className="glass-panel mx-6 mt-4 p-4 flex items-center justify-between shrink-0 relative z-20">
      {/* Logo Area */}
      <div className="flex items-center gap-3 w-1/4">
        <div className="flex items-center justify-center relative shrink-0">
          <img src={logoUrl} alt="SiberSeyyah Logo" className="w-14 h-14 object-contain" />
        </div>
        <div>
          <h1 className="font-bold text-xl tracking-wide leading-tight flex items-center">
            <span className="text-slate-50">Siber</span>
            <span className="text-amber-500">Seyyah</span>
          </h1>
        </div>
      </div>

      {/* Action Center */}
      <div className="flex-1 max-w-2xl flex items-center gap-4 relative">
        <UrlInput
          value={targetUrl}
          onChange={onUrlChange}
          disabled={isScanning}
          placeholder={t("urlPlaceholder")}
          quickTargetsLabel={t("quickTargets")}
        />
        {urlInvalid && (
          <p role="alert" className="absolute left-0 top-full mt-1 text-[11px] font-medium text-critical whitespace-nowrap">
            {t("invalidTargetUrl")}
          </p>
        )}

        <AuthToggle
          authConfig={authConfig}
          setAuthConfig={setAuthConfig}
          disabled={isScanning}
        />

        <button
          className={`${scanBtnClass} px-6 py-2.5 rounded-lg font-semibold flex items-center gap-2 border-none disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed hover-lift active-press`}
          onClick={handleScanClick}
          disabled={btnDisabled}
        >
          <BtnIcon size={16} className={isStarting ? "animate-spin" : ""} />
          <span key={lang} className="fade-in inline-block">{btnText}</span>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center justify-end gap-3 w-1/4">
        <TorToggle
          enabled={torEnabled}
          onToggle={onToggleTor}
          disabled={isScanning}
          label={t("torModeBtn")}
        />

        <button
          className="p-2 rounded-lg flex items-center justify-center text-slate-400 nav-icon-wrapper group hover-lift active-press bg-icon-btn"
          onClick={onToggleTheme}
          title="Temayı Değiştir"
        >
          <div key={theme} className="theme-toggle-icon flex items-center justify-center">
            {theme === "dark" ? (
              <Sun size={22} className="theme-spin-anim group-hover:text-amber-500 transition-colors" />
            ) : (
              <Moon size={22} className="theme-spin-anim group-hover:text-amber-400 transition-colors" />
            )}
          </div>
        </button>

        <button
          className="px-3 py-1.5 flex items-center gap-2 rounded-lg text-slate-400 font-semibold focus:outline-none group hover-lift active-press bg-icon-btn"
          onClick={onToggleLanguage}
          title="Dili Değiştir (Language)"
        >
          <Languages size={16} className="transition-transform duration-300 group-hover:scale-110" />
          <span key={lang} className="text-[11px] tracking-wider uppercase fade-in inline-block">{lang.toUpperCase()}</span>
        </button>

        <div className="w-px h-6 bg-slate-700 mx-1" />

        <button
          className={`px-5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
            pdfEnabled 
            ? "text-amber-500 bg-amber-500/10 hover:bg-amber-500/20 hover:text-amber-400 hover-lift active-press" 
            : "opacity-50 text-slate-500 cursor-not-allowed bg-icon-btn"
          }`}
          disabled={!pdfEnabled}
          onClick={onExportPdf}
        >
          <FileDown size={16} />
          <span key={lang} className="fade-in inline-block">{t("getReport")}</span>
        </button>
      </div>
    </header>
  );
}
