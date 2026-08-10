/**
 * hooks/useWebSocket.js
 * ---------------------
 * WebSocket tarama yaşam döngüsü yönetimi.
 * connect / disconnect / mesaj parse / state güncellemeleri.
 */

import { useState, useRef, useCallback } from "react";

const WS_URL = "ws://127.0.0.1:8000/ws/scan";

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

export default function useWebSocket({ formatT, onStepChange, onScanComplete }) {
  const [logs, setLogs] = useState([]);
  const [endpoints, setEndpoints] = useState([]);
  const [sqliResults, setSqliResults] = useState([]);
  const [screenshotSrc, setScreenshotSrc] = useState(null);
  const [scanStatus, setScanStatus] = useState("idle"); // idle | scanning | completed | stopped
  const [authBlocked, setAuthBlocked] = useState([]);
  const wsRef = useRef(null);

  const addLog = useCallback((msg) => {
    const timestamp = new Date().toLocaleTimeString("tr-TR", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLogs((prev) => [...prev, { timestamp, msg }]);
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

      // Başlangıç header log'u
      addLog(formatT("cli_run", { url: targetUrl }));

      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.addEventListener("open", () => {
          const payloadObj = {
            action: "start_scan",
            url: targetUrl,
            use_tor: torEnabled,
          };
          if (authConfig && authConfig.enabled) {
            payloadObj.auth = authConfig;
          }
          const payload = JSON.stringify(payloadObj);
          ws.send(payload);
          addLog(formatT("ws_connected", { url: WS_URL }));
          addLog(formatT("ws_command_sent", { payload }));
        });

        ws.addEventListener("message", (event) => {
          let data;
          try {
            data = JSON.parse(event.data);
          } catch {
            addLog("[WS] " + event.data);
            return;
          }


          const stepKey = data.key || data.type;
          if (STEP_MAP[stepKey] !== undefined && onStepChange) {
            onStepChange((prev) => Math.max(prev, STEP_MAP[stepKey]));
          }

          if (data.type === "log") {
            if (data.key) {
              addLog(formatT(data.key, data));
            } else if (data.message) {
              addLog("[SUNUCU] " + data.message);
            }
          } else if (data.type === "status" && data.key === "completed") {
            addLog(formatT("ws_scan_completed"));
            if (onScanComplete) {
              onScanComplete();
            }
          } else if (data.type === "error") {
            if (data.key) {
              addLog("[HATA] " + formatT(data.key, data));
            } else if (data.message) {
              addLog("[HATA] " + data.message);
            }
          } else if (data.type === "endpoints") {
            if (data.data) {
              setEndpoints(data.data);
            }
          } else if (data.type === "screenshot") {
            setScreenshotSrc("data:image/jpeg;base64," + data.data);
          } else if (data.type === "auth_blocked") {
            setAuthBlocked(data.data || []);
          } else if (data.type === "sqli_results") {
            setSqliResults(data.data || []);
          } else {
            addLog("[WS] " + JSON.stringify(data));
          }
        });

        ws.addEventListener("error", () => {
          addLog(formatT("ws_conn_error"));
        });

        ws.addEventListener("close", (event) => {
          addLog(formatT("ws_conn_closed", { code: event.code }));
        });
      } catch (e) {
        addLog("[HATA] WebSocket bağlantısı kurulamadı: " + e.message);
      }
    },
    [addLog, formatT]
  );

  const disconnect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: "stop_scan" }));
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
  }, []);

  return {
    logs,
    setLogs,
    endpoints,
    screenshotSrc,
    scanStatus,
    authBlocked,
    sqliResults,
    connect,
    disconnect,
    completeScan,
    resetWs,
    addLog,
  };
}
