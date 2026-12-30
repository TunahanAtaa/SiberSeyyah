/** Tek bir taramanın WebSocket bağlantısı. Durumu tutmaz, olayları bildirir. */

import type { AuthConfig, ServerMessage, StartScanRequest } from "./protocol.ts";
import redactSecrets from "./redactSecrets.ts";
import type { ScanAction } from "./state.ts";
import { isLocalTarget } from "./targetUrl.ts";

export const WS_URL: string = import.meta.env.VITE_WS_URL ?? "ws://127.0.0.1:8000/ws/scan";

/** İnternette yayınlanan tanıtım kopyası. Hiçbir sunucuya bağlanmaz, ziyaretçinin bilgisayarındakine de. */
export const IS_DEMO = !import.meta.env.VITE_WS_URL && !isLocalTarget(location.origin);

export const REPO_URL = "https://github.com/TunahanAtaa/SiberSeyyah";

export interface ScanConfig {
  targetUrl: string;
  useTor: boolean;
  auth: AuthConfig;
}

/** Taramayı başlatır; dönen fonksiyon taramayı durdurur. */
export function openScan({ targetUrl, useTor, auth }: ScanConfig, dispatch: (action: ScanAction) => void): () => void {
  let active = true; // Tarama bitince/durunca false; sonrasında durum değişmez
  let fatalError = false;
  const secret = auth.password;

  const log = (entry: Record<string, unknown>) => dispatch({ type: "log", now: Date.now(), log: entry });

  function end(status: "completed" | "failed" | "disconnected") {
    if (!active) return;
    active = false;
    if (status === "completed") log({ key: "ws_scan_completed" });
    else log({ key: status === "failed" ? "ws_scan_failed" : "ws_scan_disconnected", isError: true });
    dispatch({ type: "end", now: Date.now(), status });
  }

  dispatch({ type: "start", now: Date.now(), targetUrl, useTor, withAuth: auth.enabled });
  log({ key: "cli_run", url: targetUrl });

  if (IS_DEMO) {
    end("disconnected");
    return () => {};
  }

  let ws: WebSocket;
  try {
    ws = new WebSocket(WS_URL);
  } catch (error) {
    log({ raw: `[HATA] WebSocket bağlantısı kurulamadı: ${String(error)}`, isError: true });
    end("disconnected");
    return () => {};
  }

  ws.addEventListener("open", () => {
    if (!active) return ws.close();
    dispatch({ type: "connected" });
    const request: StartScanRequest = { action: "start_scan", url: targetUrl, use_tor: useTor };
    if (auth.enabled) request.auth = auth;
    ws.send(JSON.stringify(request));
    log({ key: "ws_connected", url: WS_URL });
    // Günlüğe giden kopyada şifre maskelenir
    log({ key: "ws_command_sent", payload: JSON.stringify(redactSecrets(request, secret)) });
  });

  ws.addEventListener("message", (event: MessageEvent<string>) => {
    let message: ServerMessage;
    try {
      message = JSON.parse(event.data) as ServerMessage;
    } catch {
      return log({ raw: `[WS] ${event.data}` });
    }
    if (message.type === "status") {
      if (message.key === "completed" || message.key === "failed") end(message.key);
      return;
    }
    if (message.type === "error" && message.key) fatalError = true;
    const isText = message.type === "log" || message.type === "error";
    dispatch({ type: "message", now: Date.now(), message: isText ? redactSecrets(message, secret) : message });
  });

  ws.addEventListener("error", () => active && log({ key: "ws_conn_error" }));

  ws.addEventListener("close", (event) => {
    log({ key: "ws_conn_closed", code: event.code });
    // Tarama bitmeden kapandıysa "sürüyor"da takılı kalma
    end(fatalError ? "failed" : "disconnected");
  });

  return () => {
    if (!active) return;
    active = false;
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action: "stop_scan" }));
    else ws.close(); // Henüz açılmadıysa: yoksa açılınca start_scan giderdi
    dispatch({ type: "end", now: Date.now(), status: "stopped" });
  };
}
