/**
 * hooks/useWebSocket.js
 * ---------------------
 * WebSocket tarama yaşam döngüsü yönetimi.
 * connect / disconnect / mesaj parse / state güncellemeleri.
 */

import { useState, useRef, useCallback } from "react";
import redactSecrets from "../utils/redactSecrets";
import { addFinding, mergeBatch } from "../utils/findings";

const WS_URL = "ws://127.0.0.1:8000/ws/scan";

const FINDING_CATEGORIES = ["sqli", "xss"];

const STEP_MAP = {
  "scan_started": 0,
  "target_rendering": 0,
  "crawling": 0,
  "page_stats": 0,
  "injection_targets": 1,
  "dispatcher_started": 2,
  "sqli_results": 3,
  "analysis_completed": 4,
};

// Durum şeridi ve boş durum metni için sunucunun bildirdiği gerçek sayılar
const INITIAL_PROGRESS = { pages: 0, targets: null, phase: "crawl" }; // phase: crawl | sqli | xss

function nextProgress(prev, data) {
  switch (data.key || data.type) {
    case "page_stats": return { ...prev, pages: Math.max(prev.pages, 1) };
    case "crawling": return { ...prev, pages: Math.max(prev.pages, data.pages_crawled || 0) };
    case "injection_targets": return { ...prev, targets: (data.data || []).length };
    case "dispatcher_started": return { ...prev, phase: "sqli" };
    case "xss_dispatcher_started": return { ...prev, phase: "xss" };
    default: return prev;
  }
}

export default function useWebSocket({ formatT, onStepChange, onScanComplete, onScanAborted }) {
  const [logs, setLogs] = useState([]);
  const [endpoints, setEndpoints] = useState([]);
  const [sqliResults, setSqliResults] = useState([]);
  const [xssResults, setXssResults] = useState([]);
  const [screenshotSrc, setScreenshotSrc] = useState(null);
  const [scanStatus, setScanStatus] = useState("idle"); // idle | scanning | completed | stopped | failed | disconnected
  const [authBlocked, setAuthBlocked] = useState([]);
  const [progress, setProgress] = useState(INITIAL_PROGRESS);
  const wsRef = useRef(null);
  // Taraması hâlâ süren soket; tarama bitince/durunca null olur.
  const activeWsRef = useRef(null);

  const addLog = useCallback((data) => {
    const timestamp = new Date().toLocaleTimeString("tr-TR", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    if (typeof data === "string") {
      setLogs((prev) => [...prev, { timestamp, raw: data }]);
    } else {
      setLogs((prev) => [...prev, { timestamp, ...data }]);
    }
  }, []);

  const connect = useCallback(
    (targetUrl, torEnabled, authConfig) => {
      // Önceki bağlantıyı kapat
      if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
        wsRef.current.close();
      }

      // Durumu sıfırla
      setEndpoints([]);
      setScreenshotSrc(null);
      setScanStatus("scanning");

      // Önceki taramanın logları karışmasın
      setLogs([]);
      // Başlangıç header log'u
      addLog({ key: "cli_run", url: targetUrl });

      const secret = authConfig?.password || "";
      let fatalError = false; // Backend anahtarlı bir "error" bildirdi mi?

      // Taramayı başarısız/kopmuş olarak bitir (her tarama için en fazla bir kez)
      const abortScan = (status) => {
        activeWsRef.current = null;
        setScanStatus(status);
        addLog({
          key: status === "failed" ? "ws_scan_failed" : "ws_scan_disconnected",
          isError: true,
        });
        if (onScanAborted) onScanAborted();
      };

      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;
        activeWsRef.current = ws;

        ws.addEventListener("open", () => {
          const payloadObj = {
            action: "start_scan",
            url: targetUrl,
            use_tor: torEnabled,
          };
          if (authConfig && authConfig.enabled) {
            payloadObj.auth = authConfig;
          }
          ws.send(JSON.stringify(payloadObj));
          addLog({ key: "ws_connected", url: WS_URL });
          // Loga giden kopyada şifre maskelenir
          addLog({
            key: "ws_command_sent",
            payload: JSON.stringify(redactSecrets(payloadObj, secret)),
          });
        });

        ws.addEventListener("message", (event) => {
          if (wsRef.current !== ws) return; // Önceki taramadan kalan soket

          let data;
          try {
            data = JSON.parse(event.data);
          } catch {
            addLog("[WS] " + event.data);
            return;
          }

          setProgress((prev) => nextProgress(prev, data));

          const stepKey = data.key || data.type;
          if (STEP_MAP[stepKey] !== undefined && onStepChange) {
            onStepChange((prev) => Math.max(prev, STEP_MAP[stepKey]));
          }

          if (data.type === "log") {
            if (data.key) {
              addLog(redactSecrets(data, secret));
            } else if (data.message) {
              addLog({ raw: "[SUNUCU] " + data.message });
            }
          } else if (data.type === "status" && data.key === "failed") {
            if (activeWsRef.current === ws) abortScan("failed");
          } else if (data.type === "status" && data.key === "completed") {
            if (activeWsRef.current !== ws) return; // Zaten durdurulmuş
            activeWsRef.current = null;
            addLog({ key: "ws_scan_completed" });
            if (onScanComplete) {
              onScanComplete();
            }
          } else if (data.type === "error") {
            if (data.key) {
              fatalError = true;
              addLog({ ...redactSecrets(data, secret), isError: true });
            } else if (data.message) {
              addLog({ raw: "[HATA] " + data.message, isError: true });
            }
          } else if (data.type === "injection_targets") {
            addLog({ key: "injection_targets", count: (data.data || []).length });
          } else if (data.type === "endpoints") {
            if (data.data) {
              setEndpoints(data.data);
            }
          } else if (data.type === "screenshot") {
            setScreenshotSrc("data:image/jpeg;base64," + data.data);
          } else if (data.type === "auth_blocked") {
            setAuthBlocked(data.data || []);
          } else if (data.type === "sqli_results") {
            setSqliResults((prev) => mergeBatch(prev, "sqli", data.data || []));
          } else if (data.type === "xss_results") {
            setXssResults((prev) => mergeBatch(prev, "xss", data.data || []));
          } else if (data.type === "finding" && FINDING_CATEGORIES.includes(data.category)) {
            // Canlı bulgu; aşama sonunda toplu sonuçla uzlaştırılır
            const setResults = data.category === "sqli" ? setSqliResults : setXssResults;
            setResults((prev) => addFinding(prev, data.category, data.data));
          } else {
            addLog("[WS] " + JSON.stringify(redactSecrets(data, secret)));
          }
        });

        ws.addEventListener("error", () => {
          if (wsRef.current !== ws) return;
          addLog({ key: "ws_conn_error" });
        });

        ws.addEventListener("close", (event) => {
          if (wsRef.current !== ws) return;
          addLog({ key: "ws_conn_closed", code: event.code });
          // Tarama bitmeden kapandıysa "çalışıyor"da takılı kalma
          if (activeWsRef.current === ws) {
            abortScan(fatalError ? "failed" : "disconnected");
          }
        });
      } catch (e) {
        addLog({ raw: "[HATA] WebSocket bağlantısı kurulamadı: " + e.message, isError: true });
        abortScan("disconnected");
      }
    },
    [addLog, formatT]
  );

  const disconnect = useCallback(() => {
    activeWsRef.current = null;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: "stop_scan" }));
    } else if (wsRef.current && wsRef.current.readyState === WebSocket.CONNECTING) {
      // Henüz bağlanmadıysa kapat; yoksa açılınca start_scan gönderilirdi
      wsRef.current.close();
    }
    setScanStatus("stopped");
  }, []);

  const completeScan = useCallback(() => {
    setScanStatus("completed");
  }, []);

  const resetWs = useCallback(() => {
    setEndpoints([]);
    setScreenshotSrc(null);
    setScanStatus("idle");
    setAuthBlocked([]);
    setSqliResults([]);
    setXssResults([]);
    setProgress(INITIAL_PROGRESS);
  }, []);

  return {
    logs,
    setLogs,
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
    addLog,
  };
}
