/**
 * utils/logLines.js
 * -----------------
 * Terminal satırlarının sınıflandırılması: hangi satır "Önemli" görünümünde
 * yer alır ve hangi tonla yazılır.
 */

/**
 * "Önemli" görünümünde gösterilen anahtarlar. Listede OLMAYAN her anahtar
 * (geliştirici kayıtları ve ileride eklenecekler) yalnızca "Tümü"nde görünür.
 */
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
  "auth_attempt",
  "auth_success",
  "auth_hint_shown",
  "analysis_completed",
  "scan_stopped_by_user",
  "ws_scan_completed",
]);

const ERROR_KEYS = new Set(["dispatcher_error", "xss_dispatcher_error", "ws_conn_error"]);

function classifyKey(log) {
  if (log.isError || ERROR_KEYS.has(log.key)) return { tone: "error", important: true };
  // Hedef hata sayfası döndürdüyse kullanıcı bunu bilmeli
  if (log.key === "http_response") return { tone: "normal", important: log.status_code >= 400 };
  return { tone: "normal", important: IMPORTANT_KEYS.has(log.key) };
}

/** Sunucudan hazır metin olarak gelen satırlar (şimdilik yalnız Türkçe). */
function classifyText(text, isError) {
  if (text.includes("DOĞRULANDI")) return { tone: "confirmed", important: true };

  // Motor satırları hatadan önce ayrılır: "deneniyor (hata tabanlı test)..." hata değildir.
  if (text.includes("[SQLi]") || text.includes("[XSS]")) {
    const coverageGap = text.includes("test edilemedi") || text.includes("bütçesi doldu");
    return { tone: coverageGap ? "normal" : "muted", important: coverageGap };
  }

  if (isError || text.includes("[HATA]") || text.toLowerCase().includes("hata")) {
    return { tone: "error", important: true };
  }

  // Oturum açma adımları
  return { tone: "normal", important: text.includes("[TARAYICI]") || text.includes("[HTTP]") };
}

/** @returns {{tone: "confirmed"|"error"|"muted"|"normal", important: boolean}} */
export function classifyLog(log) {
  return log.key ? classifyKey(log) : classifyText(log.raw || "", log.isError);
}
