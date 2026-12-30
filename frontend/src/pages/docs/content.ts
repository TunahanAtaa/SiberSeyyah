/**
 * Belgeler. Bölüm kimliği /docs/<id> adresidir. Metin içinde `ters tırnak`
 * kod olarak yazılır.
 */

import type { Lang } from "../../i18n/index.ts";

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; id: string; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; lang: string; text: string }
  | { type: "note"; tone: "info" | "warning"; text: string };

export interface DocSection {
  id: string;
  title: string;
  lead: string;
  blocks: Block[];
}

const p = (text: string): Block => ({ type: "p", text });
const h = (id: string, text: string): Block => ({ type: "h", id, text });
const list = (...items: string[]): Block => ({ type: "list", items });
const code = (lang: string, text: string): Block => ({ type: "code", lang, text });
const note = (tone: "info" | "warning", text: string): Block => ({ type: "note", tone, text });

const INSTALL_BACKEND = `git clone https://github.com/TunahanAtaa/SiberSeyyah.git
cd SiberSeyyah/backend
pip install -r requirements.txt
playwright install chromium
uvicorn main:app`;

const INSTALL_FRONTEND = `cd SiberSeyyah/frontend
npm install
npm run dev`;

const tr: DocSection[] = [
  {
    id: "getting-started",
    title: "Kurulum",
    lead: "SiberSeyyah iki parçadan oluşur: taramayı yapan Python sunucusu ve onu yöneten web arayüzü. İkisi de kendi makinenizde çalışır.",
    blocks: [
      h("gereksinimler", "Gereksinimler"),
      list("Python 3.10 veya üstü", "Node.js 22.22 veya üstü", "Playwright'ın Chromium tarayıcısı (aşağıdaki komut kurar)"),
      h("hizli-kurulum", "Sunucuyu başlatma"),
      code("bash", INSTALL_BACKEND),
      p("Sunucu `127.0.0.1:8000` adresinde dinler."),
      h("arayuz", "Arayüzü başlatma"),
      p("İkinci bir terminalde:"),
      code("bash", INSTALL_FRONTEND),
      p("Terminalde yazan adresi tarayıcıda açın. Sunucu başka bir adresteyse arayüzü `VITE_WS_URL` ortam değişkeniyle başlatın."),
      note("warning", "Tarama hedefe gerçek istekler gönderir ve formları doldurur. Yalnızca size ait olan ya da test izni aldığınız sistemlerde kullanın."),
    ],
  },
  {
    id: "playwright-engine",
    title: "Tarayıcı motoru",
    lead: "Tarama, sayfaları gerçek bir Chromium içinde açar. Böylece React, Vue veya Angular ile çalışma anında oluşan bağlantı ve formlar da görülür.",
    blocks: [
      h("dinamik-dom-analizi", "Sayfa nasıl okunur"),
      p("Sayfa açıldıktan sonra bağlantılar, formlar ve düğmeler sayfanın kendisinden toplanır. Aynı anda sayfanın yaptığı API istekleri de dinlenir; test hedeflerinin bir bölümü buradan çıkar."),
      p("Çerez onayı gibi sayfayı örten pencereler, forma dokunmadan önce kapatılmaya çalışılır."),
      note("info", "Taramanın başındaki ekran görüntüsü laboratuvardaki Ekran görünümünde durur. Motorun doğru sayfayı gördüğünü oradan doğrulayabilirsiniz."),
    ],
  },
  {
    id: "attack-surface",
    title: "Saldırı yüzeyi",
    lead: "Testlerden önce uygulama gezilir. Bulunan sayfalar, formlar ve API adresleri test hedeflerinin kaynağıdır.",
    blocks: [
      h("kesif-nasil-ilerler", "Keşif nasıl ilerler"),
      list(
        "Aynı alan adındaki bağlantılar izlenir; bir taramada en fazla 15 sayfa gezilir.",
        "Düğmelere tıklanır ve arama kutuları denenir. Bu sırada açılan sayfalar da listeye girer.",
        "Hedefin dışına yönlendiren adresler atlanır.",
      ),
      note("info", "Giriş yapılmadan açılmayan sayfalar yalnızca girişli taramada gezilir."),
      h("liste-ve-harita", "Harita ve liste"),
      p("Laboratuvardaki Yüzey görünümü adresleri ağaç olarak çizer ve bulgu çıkanları seviyesiyle işaretler. İşaretli bir adrese basınca o adresin bulguları açılır. Liste görünümünde adresler aranabilir ve kopyalanabilir."),
    ],
  },
  {
    id: "vulnerability-modules",
    title: "SQLi ve XSS testleri",
    lead: "Bulunan form alanlarına ve adres parametrelerine denemeler gönderilir. Bir bulgu, somut bir belirti görüldüğünde yazılır ve o belirti kanıt olarak saklanır.",
    blocks: [
      h("tespit-yontemleri", "SQL Injection"),
      list(
        "Hata tabanlı: bozucu karakter, normal cevabı sunucu hatasına çevirir.",
        "Mantıksal: doğru ve yanlış koşul farklı cevap üretir.",
        "UNION tabanlı: sorguya eklenen rastgele işaret cevapta görünür.",
        "Giriş atlatma: SQL ifadesi sayesinde yanlış şifreyle giriş yapılır.",
      ),
      h("xss", "XSS"),
      list(
        "Yansıtılmış: forma yazılan kod aynı oturumda çalışır.",
        "Kalıcı: kaydedilen kod temiz bir oturumda da çalışır.",
        "Adres üzerinden: sorgudaki ya da `#` sonrasındaki değer sayfa yüklenirken çalışır.",
      ),
      h("dogrulama", "Önem seviyesi"),
      p("Seviye tespit yöntemine göre belirlenir: giriş atlatma, UNION ve kalıcı XSS kritik; hata tabanlı ve mantıksal SQLi yüksek; diğer XSS türleri orta. Sayısal bir CVSS puanı üretilmez."),
      note("info", "Zaman tabanlı kör SQL Injection kapsam dışıdır. Hata veren testler “test edilemedi” olarak ayrı gösterilir ve güvenli sayılmaz."),
    ],
  },
  {
    id: "auth-tor",
    title: "Girişli tarama ve Tor",
    lead: "Oturum isteyen sayfalar için tarama öncesi giriş yapılabilir. İsteğe bağlı olarak tarayıcı trafiği Tor üzerinden gönderilebilir.",
    blocks: [
      h("otomatik-kimlik-dogrulama", "Girişli tarama"),
      p("Yeni tarama ekranında “Giriş yaparak tara” seçeneğini açın. Giriş sayfasının yolunu yazmazsanız `/login`, `/signin`, `/#/login` gibi yaygın yollar sırayla denenir. Açılan oturum sonraki testlerde de kullanılır."),
      p("Kullanıcı adı ve şifre yalnızca o tarama için sunucuya gönderilir. Kaydedilmez ve günlükte maskelenir."),
      h("tor-proxy", "Tor"),
      p("Tor seçeneği tarayıcı trafiğini `127.0.0.1:9050` adresindeki Tor servisine yönlendirir. Tor'un makinenizde kurulu ve çalışıyor olması gerekir."),
      note("warning", "Tor yerel adreslere ulaşamaz; localhost hedeflerinde kapalı tutun. SQL Injection istekleri tarayıcıdan değil doğrudan gönderildiği için Tor'dan geçmez."),
    ],
  },
];

const en: DocSection[] = [
  {
    id: "getting-started",
    title: "Setup",
    lead: "SiberSeyyah has two parts: the Python server that runs the scan and the web interface that controls it. Both run on your own machine.",
    blocks: [
      h("gereksinimler", "Requirements"),
      list("Python 3.10 or later", "Node.js 22.22 or later", "Playwright's Chromium browser (installed by the command below)"),
      h("hizli-kurulum", "Start the server"),
      code("bash", INSTALL_BACKEND),
      p("The server listens on `127.0.0.1:8000`."),
      h("arayuz", "Start the interface"),
      p("In a second terminal:"),
      code("bash", INSTALL_FRONTEND),
      p("Open the address shown in the terminal. If the server runs elsewhere, start the interface with the `VITE_WS_URL` environment variable."),
      note("warning", "A scan sends real requests to the target and submits forms. Use it only on systems you own or have permission to test."),
    ],
  },
  {
    id: "playwright-engine",
    title: "Browser engine",
    lead: "Scans open pages in a real Chromium, so links and forms that React, Vue or Angular create at runtime are seen too.",
    blocks: [
      h("dinamik-dom-analizi", "How a page is read"),
      p("Once a page opens, links, forms and buttons are collected from the page itself. The API requests it makes are recorded at the same time; some of the test targets come from there."),
      p("Overlays such as cookie notices are closed where possible before a form is touched."),
      note("info", "The screenshot from the start of the scan is in the Screen view of the lab. Use it to confirm that the engine saw the right page."),
    ],
  },
  {
    id: "attack-surface",
    title: "Attack surface",
    lead: "The application is explored before testing. The pages, forms and API addresses found there are the source of the test targets.",
    blocks: [
      h("kesif-nasil-ilerler", "How discovery works"),
      list(
        "Links on the same domain are followed, up to 15 pages per scan.",
        "Buttons are clicked and search boxes are tried. Pages that open this way join the list.",
        "Addresses that redirect outside the target are skipped.",
      ),
      note("info", "Pages that need a session are visited only when login is on."),
      h("liste-ve-harita", "Map and list"),
      p("The Surface view in the lab draws addresses as a tree and marks the ones with findings by severity. Press a marked address to open its findings. In the list view you can search and copy addresses."),
    ],
  },
  {
    id: "vulnerability-modules",
    title: "SQLi and XSS tests",
    lead: "Attempts are sent to the form fields and address parameters that were found. A finding is recorded when a concrete sign appears, and that sign is kept as evidence.",
    blocks: [
      h("tespit-yontemleri", "SQL injection"),
      list(
        "Error-based: a breaking character turns a normal response into a server error.",
        "Boolean-based: a true and a false condition produce different responses.",
        "Union-based: a random marker added to the query appears in the response.",
        "Auth bypass: a SQL expression allows login with a wrong password.",
      ),
      h("xss", "XSS"),
      list(
        "Reflected: code typed into a form runs in the same session.",
        "Stored: saved code also runs in a clean session.",
        "Through the address: a value in the query or after `#` runs while the page loads.",
      ),
      h("dogrulama", "Severity"),
      p("Severity follows from the detection method: auth bypass, UNION and stored XSS are critical; error-based and boolean-based SQLi are high; other XSS types are medium. No numeric CVSS score is produced."),
      note("info", "Time-based blind SQL injection is out of scope. Tests that fail are shown separately as “not tested” and do not count as safe."),
    ],
  },
  {
    id: "auth-tor",
    title: "Login and Tor",
    lead: "The scanner can log in first for pages that need a session. Browser traffic can optionally go through Tor.",
    blocks: [
      h("otomatik-kimlik-dogrulama", "Scanning behind a login"),
      p("Turn on “Log in before scanning” on the new scan screen. If you leave the login path empty, common paths such as `/login`, `/signin` and `/#/login` are tried in order. The session is reused in later tests."),
      p("The username and password are sent to the server for that scan only. They are not stored, and they are masked in the log."),
      h("tor-proxy", "Tor"),
      p("The Tor option routes browser traffic to the Tor service at `127.0.0.1:9050`. Tor must be installed and running on your machine."),
      note("warning", "Tor cannot reach local addresses; keep it off for localhost targets. SQL injection requests are sent directly rather than through the browser, so they do not go through Tor."),
    ],
  },
];

export const DOCS: Record<Lang, DocSection[]> = { tr, en };
export const DEFAULT_SECTION = "getting-started";
