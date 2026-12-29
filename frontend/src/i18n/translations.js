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
    
    // Landing Page
    documentation: "Dokümantasyon",
    enterLab: "Laboratuvara Giriş",
    technicalArchitecture: "Teknik Mimari",
    heroTitleLine1: "Web Uygulamalarınız İçin",
    heroTitleHighlight: "Bilimsel Ve Dinamik",
    heroTitleLine2: "Güvenlik Analizi.",
    heroSubtitle: "Modern web mimarilerindeki SQLi, XSS ve DOM zafiyetlerini karmaşık süslemelerle değil, otomatize tarama motoruyla tespit edin.",
    archTitle: "Gelişmiş Güvenlik Mimarisi",
    archSubtitle: "Karmaşık yapıları analiz etmek için tasarlandı.",
    showcaseTitle: "Kapsamlı Analiz Araçları",
    showcaseSubtitle: "Uygulamanızın her katmanını derinlemesine analiz eden etkileşimli vitrin.",
    feat1Title: "Dinamik Tarama Motoru",
    feat1Desc: "Formlar, URL parametreleri ve aktif injection testleri ile uygulamanızın zayıf noktalarını tespit eder.",
    feat2Title: "Canlı Terminal Akışı",
    feat2Desc: "Tarama esnasında arka planda dönen logların anlık takibini yaparak teknik süreçte tam şeffaflık sağlar.",
    feat3Title: "Saldırı Yüzeyi Haritalama",
    feat3Desc: "Uygulamanın tüm endpoint'lerini otomatik haritalandırarak bilinmeyen açık kapıları görünür kılar.",
    feat4Title: "Semantik Raporlama",
    feat4Desc: "Tespit edilen zafiyetler için kanıt odaklı (evidence-based) raporlar ve çözüm önerileri üretir.",
    showcaseItem1Title: "SPA/PWA ve Playwright Motoru",
    showcaseItem1Desc: "Gerçek bir DOM render motoru ile React, Vue, Angular gibi modern JavaScript framework'lerini çalıştırır, sayfaları tam görsel bütünlükle analiz eder.",
    showcaseItem2Title: "Saldırı Yüzeyi Haritalama",
    showcaseItem2Desc: "Tüm API yolları, formlar ve parametreler ağaç yapısında keşfedilir. Hiçbir köşe bucak gözden kaçmaz.",
    showcaseItem3Title: "Aktif Zafiyet Tespiti",
    showcaseItem3Desc: "Error-based ve Time-based Blind SQL Injection, XSS ve DOM zafiyetlerini aktif payloadlarla kanıtlar ve risk skorlarıyla anında raporlar.",
    showcaseItem4Title: "Auth-Aware & Tor Desteği",
    showcaseItem4Desc: "Parolalı sistemlere yetkili giriş yapar, Tor ağı üzerinden anonim operasyon yetenekleri sunar. Ekstra konfigürasyon gerektirmez.",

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
    
    // Auth & Findings (Yeni Eklenenler)
    authBlockedTitle: "Bilgi: Yetkilendirme Gerekli",
    authBlockedBody: "Taramada {n} adet yetkilendirme gerektiren nokta tespit edildi ama giriş bilgisi verilmediği için test edilemedi. Daha derinlemesine tarama için giriş bilgisi ekleyebilirsiniz.",
    addLogin: "Giriş Ekle",
    findingsTitle: "Bulgular",
    metricsSummary: "{total} hedef test edildi · {vulns} zafiyet · {safe} güvenli",
    waitingForScan: "Tarama bekleniyor...",
    noTargetsFound: "Test edilecek hedef bulunamadı.",
    detectionMethod: "Tespit yöntemi: {method}",
    safeTargetsCount: "{count} hedefte zafiyet tespit edilmedi (kontrol grubu dahil).",
    methodErrorBased: "Hata Tabanlı (Error-based)",
    methodBooleanBased: "Mantıksal (Boolean-based)",
    methodAuthBypass: "Kimlik Doğrulama Atlatma (Auth Bypass)",
    methodDomExecution: "DOM Üzerinde Çalıştırma (DOM Execution)",
    sqliKind: "SQL Injection",
    xssKind: "Cross-Site Scripting (XSS)",

    // Backend Log keys
    auth_attempt: "[TARAYICI] Oturum açma denemesi yapılıyor...",
    auth_success: "[TARAYICI] Oturum açma denemesi tamamlandı ({path}).",
    auth_failed: "Giriş başarısız, bilgileri kontrol edin.",
    auth_form_not_found: "[HATA] Login formu otomatik tespit edilemedi.",
    scan_stopped_by_user: "Tarama kullanıcı tarafından durduruldu.",

    // Tarama hatası / bağlantı kopması / geçersiz hedef
    failed: "BAŞARISIZ",
    disconnected: "BAĞLANTI KOPTU",
    scanFailedTitle: "Tarama Başarısız",
    scanFailedBody: "Tarama bir hata nedeniyle tamamlanamadı; sonuçlar eksik olabilir. Ayrıntı için terminale bakın.",
    scanDisconnectedTitle: "Bağlantı Koptu",
    scanDisconnectedBody: "Tarama sunucusuyla bağlantı kesildi; tarama tamamlanmadı ve sonuçlar eksik olabilir.",
    ws_scan_failed: "[WS] Sunucu taramanın başarısız olduğunu bildirdi.",
    ws_scan_disconnected: "[WS] Tarama tamamlanmadan bağlantı koptu.",
    scanStoppedBody: "Tarama durduruldu; sonuçlar eksik olabilir.",
    incompleteNoFindings: "Tarama yarıda kaldı, bulgu alınmadı. Bu, hedefin güvenli olduğu anlamına gelmez.",
    untestedSummary: "{count} test edilemedi",
    untestedTargetsCount: "{count} hedef hata nedeniyle test edilemedi; güvenli sayılmaz.",
    invalidTargetUrl: "http:// veya https:// ile başlayan geçerli bir URL girin.",

    // Error boundary
    appErrorTitle: "Beklenmedik bir hata oluştu",
    appErrorBody: "Arayüz çalışmayı sürdüremedi. Sayfayı yenileyip tekrar deneyin.",
    appErrorAction: "Sayfayı Yenile",
    panelErrorTitle: "Bu panel yüklenemedi",
    panelErrorBody: "Diğer paneller çalışmaya devam ediyor.",
    panelErrorAction: "Tekrar Dene",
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
    
    // Landing Page
    documentation: "Documentation",
    enterLab: "Enter Laboratory",
    technicalArchitecture: "Technical Architecture",
    heroTitleLine1: "Scientific and Dynamic",
    heroTitleHighlight: "Security Analysis",
    heroTitleLine2: "For Web Applications.",
    heroSubtitle: "Detect SQLi, XSS, and DOM vulnerabilities in modern web architectures with an automated scanning engine, not complex fluff.",
    archTitle: "Advanced Security Architecture",
    archSubtitle: "Designed to analyze complex structures.",
    showcaseTitle: "Comprehensive Analysis Tools",
    showcaseSubtitle: "An interactive showcase deeply analyzing every layer of your application.",
    feat1Title: "Dynamic Scanning Engine",
    feat1Desc: "Detects your application's weak points through forms, URL parameters, and active injection testing.",
    feat2Title: "Live Terminal Stream",
    feat2Desc: "Provides full transparency in the technical process by instantly tracking background logs during the scan.",
    feat3Title: "Attack Surface Mapping",
    feat3Desc: "Automatically maps all endpoints of the application to reveal unknown backdoors.",
    feat4Title: "Semantic Reporting",
    feat4Desc: "Generates evidence-based reports and remediation suggestions for detected vulnerabilities.",
    showcaseItem1Title: "SPA/PWA & Playwright Engine",
    showcaseItem1Desc: "Runs modern JavaScript frameworks like React, Vue, Angular with a real DOM rendering engine, analyzing pages with full visual integrity.",
    showcaseItem2Title: "Attack Surface Mapping",
    showcaseItem2Desc: "All API routes, forms, and parameters are discovered in a tree structure. No corner is overlooked.",
    showcaseItem3Title: "Active Vulnerability Detection",
    showcaseItem3Desc: "Proves Error-based and Time-based Blind SQL Injection, XSS, and DOM vulnerabilities with active payloads and reports them instantly with risk scores.",
    showcaseItem4Title: "Auth-Aware & Tor Support",
    showcaseItem4Desc: "Logs into authenticated systems with credentials and offers anonymous operation capabilities over the Tor network. Requires no extra configuration.",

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
    
    // Auth & Findings (New)
    authBlockedTitle: "Info: Authorization Required",
    authBlockedBody: "Found {n} points requiring authorization during scan, but couldn't test them as no login credentials were provided. Add login info for deeper scanning.",
    addLogin: "Add Login",
    findingsTitle: "Findings",
    metricsSummary: "{total} targets tested · {vulns} vulnerabilities · {safe} safe",
    waitingForScan: "Awaiting scan...",
    noTargetsFound: "No target found to test.",
    detectionMethod: "Detection method: {method}",
    safeTargetsCount: "No vulnerabilities found in {count} targets (including control group).",
    methodErrorBased: "Error-based",
    methodBooleanBased: "Boolean-based",
    methodAuthBypass: "Auth Bypass",
    methodDomExecution: "DOM Execution",
    sqliKind: "SQL Injection",
    xssKind: "Cross-Site Scripting (XSS)",

    // Backend Log keys
    auth_attempt: "[BROWSER] Attempting to log in...",
    auth_success: "[BROWSER] Login attempt completed ({path}).",
    auth_failed: "Login failed, please check your credentials.",
    auth_form_not_found: "[ERROR] Login form could not be detected automatically.",
    scan_stopped_by_user: "Scan stopped by user.",

    // Scan failure / connection loss / invalid target
    failed: "FAILED",
    disconnected: "CONNECTION LOST",
    scanFailedTitle: "Scan Failed",
    scanFailedBody: "The scan could not finish because of an error; results may be incomplete. See the terminal for details.",
    scanDisconnectedTitle: "Connection Lost",
    scanDisconnectedBody: "The connection to the scan server was lost; the scan did not finish and results may be incomplete.",
    ws_scan_failed: "[WS] Server reported that the scan failed.",
    ws_scan_disconnected: "[WS] Connection lost before the scan finished.",
    scanStoppedBody: "The scan was stopped; results may be incomplete.",
    incompleteNoFindings: "The scan did not finish and no findings were received. This does not mean the target is safe.",
    untestedSummary: "{count} not tested",
    untestedTargetsCount: "{count} targets could not be tested because of errors; they do not count as safe.",
    invalidTargetUrl: "Enter a valid URL starting with http:// or https://.",

    // Error boundary
    appErrorTitle: "An unexpected error occurred",
    appErrorBody: "The interface could not continue. Reload the page and try again.",
    appErrorAction: "Reload Page",
    panelErrorTitle: "This panel could not be loaded",
    panelErrorBody: "The other panels are still working.",
    panelErrorAction: "Try Again",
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
