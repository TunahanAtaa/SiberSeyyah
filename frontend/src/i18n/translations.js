/**
 * i18n/translations.js
 * --------------------
 * SiberSeyyah Enterprise — TR/EN çeviri sözlükleri ve yardımcı fonksiyonlar.
 */

export const translations = {
  tr: {
    title: "SiberSeyyah Enterprise - Dinamik Zafiyet Analiz & Davranışsal Güvenlik Test Platformu",
    urlPlaceholder: "Hedef URL: https://...",
    quickTargets: "Hızlı Hedefler",
    startScan: "Taramayı Başlat",
    getReport: "Rapor Al",
    liveTerminal: "CANLI TERMİNAL",
    browserPreview: "TARAYICI ÖNİZLEME",
    previewPassive: "PASİF",
    attackSurface: "SALDIRI YÜZEYİ (ENDPOINT)",
    securityMetrics: "GÜVENLİK METRİKLERİ",
    exploitability: "Sömürülebilirlik",
    calculating: "Hesaplanıyor...",
    cvssRiskLevel: "CVSS Risk Seviyesi",
    unknown: "Bilinmiyor",
    torModeBtn: "Tor Modu",
    tor_active: "[SİSTEM] Stealth (Tor SOCKS5 proxy) katmanı devrede.",
    scanCompletedTitle: "Tarama Tamamlandı",
    scanCompletedBody: "Davranışsal analiz başarıyla tamamlandı. Teknik güvenlik raporu oluşturuldu.",
    stepper: ["Keşif", "Parametre Analizi", "Enjeksiyon Testi", "DOM Doğrulama", "Raporlama"],
    btnCalculating: "Hesaplanıyor...",
    btnPassive: "PASİF",
    btnActive: "ÇALIŞIYOR",
    btnCompleted: "TAMAMLANDI",
    metricVerified: "Doğrulandı",
    metricCritical: "8.4 (Kritik)",
    signalWaiting: "SİNYAL BEKLENİYOR",
    attackSurfaceTitle: "SALDIRI YÜZEYİ",
    tabList: "Liste",
    tabGraph: "Harita",
    expandPanel: "Tam Ekran",
    collapsePanel: "Daralt",
    repeaterLabel: "HTTP İsteği — Düzenle & Gönder",
    repeaterClear: "Temizle",
    repeaterSend: "Gönder",
    graphEmptyHint: "Tarama başlatıldığında harita oluşar",
    endpointCount: "{n} öge",
    stopScan: "Taramayı Durdur",
    scanStopped: "Durduruldu",
    landingTitle: "SiberSeyyah",
    landingSubtitle: "Modern web uygulamalarınızı saniyeler içinde analiz edin ve saldırı yüzeyini haritalandırın.",
    landingStartBtn: "Analize Başla",

    // WebSocket mesajları
    ws_connected: "[WS] Sunucuya bağlandı → {url}",
    ws_command_sent: "[WS] Komut gönderildi: {payload}",
    ws_scan_completed: "[WS] Sunucu tarama tamamlandı bildirdi.",
    ws_conn_error: "[WS] Bağlantı hatası — sunucu çalışıyor mu? (backend/main.py)",
    ws_conn_closed: "[WS] Bağlantı kapandı (code: {code})",
    scan_started: "[TARAYICI] Tarama motoru başlatılıyor...",
    headless_chromium_started: "[TARAYICI] Headless Chromium başlatılıyor...",
    target_rendering: "[TARAYICI] Hedef URL render ediliyor: {target_url}",
    http_response: "[AĞ] HTTP yanıt kodu: {status_code}",
    page_stats: "[ANALİZ] Sayfa Başlığı: {title} | Bulunan Form Sayısı: {form_inventory.length}",
    crawling: "Yeni sayfa keşfedildi: {current_url} ({pages_crawled}/15)",
    redirect: "[YÖNLENDİRME] Son URL: {final_url}",
    analysis_completed: "[TARAYICI] Sayfa analizi tamamlandı, kaynaklar temizleniyor...",
    playwright_crashed: "Playwright Çöktü: {error_msg}",
    chromium_closed: "[TARAYICI] Chromium instance kapatıldı, bellek serbest bırakıldı.",
    invalid_request_format: "Geçersiz istek formatı: {exc_msg}",
    unknown_action: "Bilinmeyen action: '{action}'",
    unexpected_server_error: "Sunucu tarafında beklenmedik bir hata oluştu.",
    cli_run: "~ /siberseyyah/motor run --hedef {url}",
    authToggleHint: "Giriş bilgisi eklerseniz, oturum açtıktan sonra erişilen sayfalar (örn. üye paneli) da taranır. Boş bırakırsanız sadece herkese açık sayfalar taranır.",
  },
  en: {
    title: "SiberSeyyah Enterprise - Dynamic Vulnerability Analysis & Behavioral Security Testing Platform",
    urlPlaceholder: "Target URL: https://...",
    quickTargets: "Quick Targets",
    startScan: "Start Scan",
    getReport: "Get Report",
    liveTerminal: "LIVE TERMINAL",
    browserPreview: "BROWSER PREVIEW",
    previewPassive: "PASSIVE",
    attackSurface: "ATTACK SURFACE (ENDPOINT)",
    securityMetrics: "SECURITY METRICS",
    exploitability: "Exploitability",
    calculating: "Calculating...",
    cvssRiskLevel: "CVSS Risk Level",
    unknown: "Unknown",
    torModeBtn: "Tor Mode",
    tor_active: "[SYSTEM] Stealth (Tor SOCKS5 proxy) layer activated.",
    scanCompletedTitle: "Scan Completed",
    scanCompletedBody: "Behavioral analysis successfully completed. Technical security report generated.",
    stepper: ["Reconnaissance", "Parameter Analysis", "Injection Testing", "DOM Validation", "Reporting"],
    btnCalculating: "Calculating...",
    btnPassive: "PASSIVE",
    btnActive: "RUNNING",
    btnCompleted: "COMPLETED",
    metricVerified: "Verified",
    metricCritical: "8.4 (Critical)",
    signalWaiting: "AWAITING SIGNAL",
    attackSurfaceTitle: "ATTACK SURFACE",
    tabList: "List",
    tabGraph: "Map",
    expandPanel: "Full Screen",
    collapsePanel: "Collapse",
    repeaterLabel: "HTTP Request — Edit & Send",
    repeaterClear: "Clear",
    repeaterSend: "Send",
    graphEmptyHint: "Map builds when a scan starts",
    endpointCount: "{n} items",
    stopScan: "Stop Scan",
    scanStopped: "Stopped",
    landingTitle: "SiberSeyyah",
    landingSubtitle: "Analyze modern web applications in seconds and map the attack surface.",
    landingStartBtn: "Start Analysis",

    // WebSocket messages
    ws_connected: "[WS] Connected to server → {url}",
    ws_command_sent: "[WS] Command sent: {payload}",
    ws_scan_completed: "[WS] Server reported scan completion.",
    ws_conn_error: "[WS] Connection error — is the server running? (backend/main.py)",
    ws_conn_closed: "[WS] Connection closed (code: {code})",
    scan_started: "[BROWSER] Scan engine initializing...",
    headless_chromium_started: "[BROWSER] Headless Chromium initializing...",
    target_rendering: "[BROWSER] Rendering target URL: {target_url}",
    http_response: "[NETWORK] HTTP response code: {status_code}",
    page_stats: "[ANALYSIS] Page Title: {title} | Form Count Found: {form_inventory.length}",
    crawling: "New page discovered: {current_url} ({pages_crawled}/15)",
    redirect: "[REDIRECT] Final URL: {final_url}",
    analysis_completed: "[BROWSER] Page analysis completed, cleaning resources...",
    playwright_crashed: "Playwright Crashed: {error_msg}",
    chromium_closed: "[BROWSER] Chromium instance closed, memory freed.",
    invalid_request_format: "Invalid request format: {exc_msg}",
    unknown_action: "Unknown action: '{action}'",
    unexpected_server_error: "An unexpected error occurred on the server.",
    cli_run: "~ /siberseyyah/engine run --target {url}",
    authToggleHint: "If you provide login credentials, pages behind authentication (e.g. member areas) will also be scanned. Leave it empty to scan only publicly accessible pages.",
  },
};

/**
 * Belirtilen dilde çeviriyi getir.
 * @param {string} lang - 'tr' veya 'en'
 * @param {string} key  - Çeviri anahtarı
 * @returns {string}
 */
export function getT(lang, key) {
  return translations[lang]?.[key] ?? key;
}

/**
 * Template değişkenli çeviri.
 * @param {string} lang - 'tr' veya 'en'
 * @param {string} key  - Çeviri anahtarı
 * @param {Object} data - { placeholder: value } çiftleri
 * @returns {string}
 */
export function formatT(lang, key, data = {}) {
  let text = getT(lang, key);
  text = text.replace(/\{([\w.]+)\}/g, (match, path) => {
    const keys = path.split('.');
    let val = data;
    for (const k of keys) {
      if (val == null) return match;
      val = val[k];
    }
    return val !== undefined && val !== null ? val : match;
  });
  return text;
}
