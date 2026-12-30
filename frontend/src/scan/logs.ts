/** Günlük satırlarının sınıflandırılması ve metne çevrilmesi. */

export interface LogEntry {
  /** Tarama başından beri geçen süre (ms). */
  t: number;
  clock: string;
  key?: string;
  raw?: string;
  isError?: boolean;
  [field: string]: unknown;
}

export type LogTone = "confirmed" | "error" | "muted" | "normal";

/** Listede OLMAYAN her anahtar yalnızca "Tümü" görünümünde yer alır. */
const IMPORTANT_KEYS = new Set([
  "cli_run",
  "tor_active",
  "scan_started",
  "target_rendering",
  "crawling",
  "search_route_discovered",
  "off_domain_redirect_skipped",
  "injection_targets",
  "dispatcher_started",
  "dispatcher_completed",
  "xss_dispatcher_started",
  "xss_dispatcher_completed",
  "xss_budget_reached",
  "auth_attempt",
  "auth_success",
  "auth_hint_shown",
  "analysis_completed",
  "scan_stopped_by_user",
  "ws_scan_completed",
]);

const ERROR_KEYS = new Set(["dispatcher_error", "xss_dispatcher_error", "ws_conn_error"]);

function classifyKey(log: LogEntry): { tone: LogTone; important: boolean } {
  if (log.isError || ERROR_KEYS.has(log.key!)) return { tone: "error", important: true };
  // Hedef hata sayfası döndürdüyse kullanıcı bunu bilmeli
  if (log.key === "http_response") return { tone: "normal", important: Number(log.status_code) >= 400 };
  return { tone: "normal", important: IMPORTANT_KEYS.has(log.key!) };
}

/** Sunucudan hazır metin olarak gelen satırlar (yalnız Türkçe). */
function classifyText(text: string, isError?: boolean): { tone: LogTone; important: boolean } {
  if (text.includes("DOĞRULANDI") || text.includes("GÜÇLÜ BELİRTİ")) return { tone: "confirmed", important: true };

  // Motor satırları hatadan önce ayrılır: "deneniyor (hata tabanlı test)..." hata değildir.
  if (text.includes("[SQLi]") || text.includes("[XSS]")) {
    const coverageGap = text.includes("test edilemedi");
    return { tone: coverageGap ? "normal" : "muted", important: coverageGap };
  }

  if (isError || text.includes("[HATA]") || text.toLowerCase().includes("hata")) {
    return { tone: "error", important: true };
  }

  // Oturum açma adımları
  return { tone: "normal", important: text.includes("[TARAYICI]") || text.includes("[HTTP]") };
}

export function classifyLog(log: LogEntry): { tone: LogTone; important: boolean } {
  return log.key ? classifyKey(log) : classifyText(log.raw ?? "", log.isError);
}

/** "[SQLi] metin" → etiket ve metin; "[SUNUCU]" öneki bilgi taşımadığı için atılır. */
export function splitTag(text: string): { tag: string; body: string } {
  const match = /^(?:\[SUNUCU\] )?\[([^\]]+)\]\s*(.*)$/s.exec(text);
  return match ? { tag: match[1]!, body: match[2]! } : { tag: "", body: text };
}
