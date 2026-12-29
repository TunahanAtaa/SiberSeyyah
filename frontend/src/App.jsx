/**
 * App.jsx
 * -------
 * SiberSeyyah Enterprise — Ana uygulama bileşeni.
 * Landing ↔ Dashboard geçişi, global state yönetimi.
 */

import { useState, useEffect, useRef } from "react";
import "./index.css";

// Hooks
import useTheme from "./hooks/useTheme";
import useLanguage from "./hooks/useLanguage";
import useWebSocket from "./hooks/useWebSocket";
import downloadHtmlReport from "./utils/reportGenerator";
import { isValidTargetUrl } from "./utils/targetUrl";

// Components
import LandingScreen from "./components/landing/LandingScreen";
import Navbar from "./components/layout/Navbar";
import SettingsDrawer from "./components/layout/SettingsDrawer";
import Dashboard from "./components/dashboard/Dashboard";
import ScanAnnouncer from "./components/dashboard/ScanAnnouncer";
import { FINDINGS_ID, CONTEXT_ID, TERMINAL_ID } from "./components/dashboard/regions";
import SkipLinks from "./components/ui/SkipLinks";

export default function App() {
  // ── Sayfa durumu ──
  const [showDashboard, setShowDashboard] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [dashboardReady, setDashboardReady] = useState(false);

  // ── Theme & Language ──
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLanguage, t, format } = useLanguage();

  // ── Scan state ──
  const [targetUrl, setTargetUrl] = useState("");
  const [urlInvalid, setUrlInvalid] = useState(false);
  const [torEnabled, setTorEnabled] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);
  const [authConfig, setAuthConfig] = useState({
    enabled: false,
    login_path: "",
    username: "",
    password: "",
  });
  // Bildirim, ayarın ŞİMDİKİ değil tarama başladığı andaki halini anlatmalı
  const [scannedWithAuth, setScannedWithAuth] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scanId, setScanId] = useState(0); // her taramada Dashboard seçim/filtreleri sıfırlanır

  const scanTimerRef = useRef(null);

  // ── WebSocket ──
  const {
    logs,
    endpoints,
    screenshotSrc,
    scanStatus,
    authBlocked,
    progress,
    sqliResults,
    xssResults,
    connect,
    disconnect,
    completeScan,
    resetWs,
  } = useWebSocket({
    formatT: format,
    onStepChange: setCurrentStep,
    onScanComplete: () => finishScan(false),
    onScanAborted: handleScanAborted,
  });

  // ── Landing → Dashboard geçişi ──
  function handleLandingStart() {
    window.scrollTo(0, 0);
    document.body.style.overflow = "hidden";

    setShowDashboard(true);
    // Kısa gecikme ile dashboard'u hazır yap (CSS transition)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setDashboardReady(true);
      });
    });

    // Landing'i tamamen unmount et
    setTimeout(() => {
      setShowLanding(false);
      document.body.style.overflow = "";
    }, 400);
  }

  // ── Hedef URL kontrolü (geçersizse uyarı gösterir) ──
  function validateTarget() {
    const valid = isValidTargetUrl(targetUrl);
    setUrlInvalid(!valid);
    return valid;
  }

  // ── Scan Başlat ──
  function handleToggleScan() {
    if (isScanning) {
      // Durdur
      disconnect();
      finishScan(true);
    } else {
      startScan();
    }
  }

  function startScan() {
    if (isScanning || !validateTarget()) return;

    // Reset
    resetWs();
    setScanId((prev) => prev + 1);
    setScannedWithAuth(authConfig.enabled);
    setIsScanning(true);
    setElapsedTime(0);
    setCurrentStep(0);
    setToastVisible(false);
    // Timer başlat (sadece saniye sayar)
    scanTimerRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    // WebSocket bağlan (timer'dan sonra: anında hata alırsa timer durdurulabilsin)
    connect(targetUrl.trim(), torEnabled, authConfig);
  }

  // Tarama hata aldı ya da bağlantı koptu; scanStatus'u hook ayarlar.
  function handleScanAborted() {
    clearInterval(scanTimerRef.current);
    scanTimerRef.current = null;
    setIsScanning(false);
    setToastVisible(true);
  }

  function finishScan(wasStopped) {
    clearInterval(scanTimerRef.current);
    scanTimerRef.current = null;
    setIsScanning(false);

    if (wasStopped) {
      // disconnect zaten çağrıldı
    } else {
      completeScan();
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 5000);
    }
  }

  // ── URL değiştiğinde scan durumunu sıfırla ──
  function handleUrlChange(url) {
    setTargetUrl(url);
    setUrlInvalid(false);
    if (!isScanning) {
      resetWs();
      setToastVisible(false);
      setCurrentStep(0);
      setElapsedTime(0);
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(scanTimerRef.current);
    };
  }, []);

  // 401/403 alan istekler; metin, taramanın girişli olup olmadığına göre değişir
  let authNotice = null;
  if (scanStatus === "completed" && authBlocked.length > 0) {
    const prefix = scannedWithAuth ? "authDenied" : "authBlocked";
    authNotice = {
      title: t(`${prefix}Title`),
      body: format(`${prefix}Body`, { n: authBlocked.length }),
      action: t(scannedWithAuth ? "openSettings" : "addLogin"),
    };
  }

  return (
    <div className={`relative w-full ${showLanding ? "min-h-screen" : "h-screen overflow-hidden"}`}>
      {/* Landing Screen */}
      {showLanding && (
        <LandingScreen onStart={handleLandingStart} theme={theme} onToggleTheme={toggleTheme} t={t} lang={lang} onToggleLanguage={toggleLanguage} />
      )}

      {/* Dashboard */}
      {showDashboard && (
        <div className={`fixed inset-0 h-screen w-screen overflow-hidden bg-bg z-10 flex flex-col transition-all duration-[400ms] ease-out ${dashboardReady ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"}`}>
          <SkipLinks
            label={t("skipLinks")}
            links={[
              { targetId: FINDINGS_ID, label: t("skipToFindings") },
              { targetId: CONTEXT_ID, label: t("skipToContext") },
              { targetId: TERMINAL_ID, label: t("skipToTerminal") },
            ]}
          />
          <ScanAnnouncer
            scanStatus={scanStatus}
            currentStep={currentStep}
            findingCount={[...sqliResults, ...xssResults].filter((r) => r.vulnerable).length}
            notice={authNotice?.body}
            t={t}
            format={format}
          />
          <Navbar
            targetUrl={targetUrl}
            onUrlChange={handleUrlChange}
            isScanning={isScanning}
            scanStatus={scanStatus}
            onToggleScan={handleToggleScan}
            onValidateTarget={validateTarget}
            urlInvalid={urlInvalid}
            torEnabled={torEnabled}
            authEnabled={authConfig.enabled}
            onOpenSettings={() => setSettingsOpen(true)}
            theme={theme}
            onToggleTheme={toggleTheme}
            lang={lang}
            onToggleLanguage={toggleLanguage}
            t={t}
            onExportPdf={() => {
              downloadHtmlReport({
                targetUrl,
                sqliResults,
                xssResults,
                endpoints,
                elapsedTime,
                scanStatus,
                lang,
                t,
                formatT: format,
              });
            }}
          />

          <Dashboard
            key={scanId}
            isScanning={isScanning}
            elapsedTime={elapsedTime}
            progress={progress}
            scanStatus={scanStatus}
            currentStep={currentStep}
            targetUrl={targetUrl}
            logs={logs}
            endpoints={endpoints}
            screenshotSrc={screenshotSrc}
            authBlocked={authBlocked}
            authNotice={authNotice}
            sqliResults={sqliResults}
            xssResults={xssResults}
            onOpenAuth={() => {
              setAuthConfig((prev) => ({ ...prev, enabled: true }));
              setSettingsOpen(true);
            }}
            t={t}
            format={format}
            toastVisible={toastVisible}
            onToastClose={() => setToastVisible(false)}
          />

          <SettingsDrawer
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            disabled={isScanning}
            torEnabled={torEnabled}
            onTorChange={setTorEnabled}
            authConfig={authConfig}
            setAuthConfig={setAuthConfig}
            t={t}
          />
        </div>
      )}
    </div>
  );
}
