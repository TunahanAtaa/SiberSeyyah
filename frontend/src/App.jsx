/**
 * App.jsx
 * -------
 * SiberSeyyah Enterprise — Ana uygulama bileşeni.
 * Sayfalar (/, /docs/:bolum, /scan) ve onların ÜSTÜNDE duran tarama state'i:
 * sayfa değiştirmek veya geri tuşu taramayı durdurmaz.
 */

import { useState, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router";
import "./index.css";

// Hooks
import useTheme from "./hooks/useTheme";
import useLanguage from "./hooks/useLanguage";
import useScrollOnNavigate from "./hooks/useScrollOnNavigate";
import useWebSocket from "./hooks/useWebSocket";
import downloadHtmlReport from "./utils/reportGenerator";
import { isValidTargetUrl } from "./utils/targetUrl";

// Components
import LandingScreen from "./components/landing/LandingScreen";
import DocumentationScreen from "./components/landing/DocumentationScreen";
import { DEFAULT_SECTION } from "./components/landing/docsSections";
import ScanScreen from "./components/dashboard/ScanScreen";

export default function App() {
  const navigate = useNavigate();
  useScrollOnNavigate();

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
  const [authNoticeDismissed, setAuthNoticeDismissed] = useState(false);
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
    setAuthNoticeDismissed(false);
    // Geçmişte kalmış bulgu seçimi yeni taramada kendiliğinden açılmasın
    navigate("/scan", { replace: true, state: null });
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

  // Tarama sürerken sekme kapatılır/yenilenirse tarayıcı onay ister
  useEffect(() => {
    if (!isScanning) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isScanning]);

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

  const goToScan = () => navigate("/scan");

  return (
    <Routes>
      <Route
        path="/"
        element={
          <LandingScreen onStart={goToScan} theme={theme} onToggleTheme={toggleTheme} t={t} lang={lang} onToggleLanguage={toggleLanguage} />
        }
      />
      <Route path="/docs" element={<Navigate to={`/docs/${DEFAULT_SECTION}`} replace />} />
      <Route path="/docs/:bolum" element={<DocumentationScreen />} />
      <Route
        path="/scan"
        element={
          <ScanScreen
            scanId={scanId}
            scanStatus={scanStatus}
            isScanning={isScanning}
            currentStep={currentStep}
            authNotice={authNotice}
            navbar={{
              targetUrl,
              onUrlChange: handleUrlChange,
              onToggleScan: handleToggleScan,
              onValidateTarget: validateTarget,
              urlInvalid,
              theme,
              onToggleTheme: toggleTheme,
              onToggleLanguage: toggleLanguage,
              onExportReport: () =>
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
                }),
            }}
            dashboard={{
              targetUrl,
              elapsedTime,
              progress,
              logs,
              endpoints,
              screenshotSrc,
              authBlocked,
              authNoticeDismissed,
              onDismissAuthNotice: () => setAuthNoticeDismissed(true),
              sqliResults,
              xssResults,
              toastVisible,
              onToastClose: () => setToastVisible(false),
            }}
            settings={{ torEnabled, onTorChange: setTorEnabled, authConfig, setAuthConfig }}
            t={t}
            format={format}
          />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
