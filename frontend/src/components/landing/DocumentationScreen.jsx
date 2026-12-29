/**
 * components/landing/DocumentationScreen.jsx
 * -------------------------------------------
 * /docs/:bolum sayfası. Bölüm listesi docsSections.js içindedir.
 */

import { ArrowLeft, Play, CheckCircle, AlertTriangle, Info, BookOpen } from "lucide-react";
import { Link, Navigate, useParams } from "react-router";
import Button from "../ui/Button";
import cx from "../../utils/cx";
import { DEFAULT_SECTION, SECTIONS } from "./docsSections";

const CALLOUTS = {
  info: { icon: Info, className: "text-info" },
  warning: { icon: AlertTriangle, className: "text-accent-text" },
  success: { icon: CheckCircle, className: "text-success" },
};

function Callout({ type, title, children }) {
  const { icon: Icon, className } = CALLOUTS[type];
  return (
    <div className="my-6 flex gap-3 rounded-md border border-line bg-surface p-4">
      <Icon size={20} aria-hidden="true" className={cx("shrink-0", className)} />
      <div>
        <h3 className="mb-1 text-sm font-semibold text-fg">{title}</h3>
        <div className="text-sm text-secondary">{children}</div>
      </div>
    </div>
  );
}

function CodeBlock({ code, language = "bash" }) {
  return (
    <div className="my-6 overflow-hidden rounded-md border border-line bg-inset">
      <div className="border-b border-line px-4 py-2 font-mono text-xs text-muted">{language}</div>
      <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-sm text-fg -outline-offset-2">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const HEADINGS = Object.assign({}, ...SECTIONS.map((section) => section.headings));

/** Bağlantı verilebilen başlık; scroll-mt yapışkan üst çubuğun altında kalmasını önler. */
function Heading({ id }) {
  return (
    <h2 id={id} tabIndex={-1} className="mb-4 mt-10 scroll-mt-24 text-lg font-semibold text-fg outline-none">
      {HEADINGS[id]}
    </h2>
  );
}

const CONTENT = {
  "getting-started": (
    <div className="animate-fade-in">
      <h1 className="mb-4 text-xl font-bold text-fg">Başlangıç & Kurulum</h1>
      <p className="mb-6 text-base text-secondary">
        SiberSeyyah, modern web uygulamalarındaki (SPA/PWA) zafiyetleri dinamik olarak analiz etmek (DAST) için Playwright ve Python tabanlı asenkron bir motor kullanır.
      </p>

      <Heading id="gereksinimler" />
      <ul className="mb-6 list-inside list-disc space-y-2 text-base text-secondary">
        <li>Python 3.9+</li>
        <li>Node.js 18+ (Frontend UI için)</li>
        <li>Playwright Browsers</li>
      </ul>

      <Heading id="hizli-kurulum" />
      <CodeBlock
        code={`# Depoyu klonlayın\ngit clone https://github.com/SiberSeyyah/vuln_scanner.git\ncd vuln_scanner\n\n# Backend bağımlılıklarını kurun\npip install -r backend/requirements.txt\nplaywright install chromium\n\n# Sunucuyu başlatın\ncd backend\nuvicorn main:app --reload`}
      />

      <Callout type="warning" title="Yetkilendirme Gerekli (Auth)">
        SiberSeyyah, giriş gerektiren panelleri taramak için oturum açma yeteneğine sahiptir. Tarama başlatırken <code>--auth-username</code> argümanını kullanmayı unutmayın.
      </Callout>
    </div>
  ),
  "playwright-engine": (
    <div className="animate-fade-in">
      <h1 className="mb-4 text-xl font-bold text-fg">Playwright & DOM Motoru</h1>
      <p className="mb-6 text-base text-secondary">
        Geleneksel tarayıcıların aksine (cURL, Requests vb.), SiberSeyyah tüm modern JavaScript frameworklerini (React, Vue, Angular) çalıştıran ve render eden gerçek bir DOM motoru barındırır.
      </p>

      <Heading id="dinamik-dom-analizi" />
      <p className="mb-6 text-base text-secondary">
        Tarayıcı bir sayfayı yüklediğinde, Playwright API'si kullanılarak sayfa içindeki tüm <code>&lt;a&gt;</code>, <code>&lt;form&gt;</code>, <code>&lt;button&gt;</code> elementleri ve gizli API rotaları asenkron olarak toplanır. DOM tamamen oturmadan analiz başlamaz; bu sayede Lazy-load içerikler de taramaya dahil edilir.
      </p>

      <CodeBlock
        language="python"
        code={`# core/scanner.py - Playwright Entegrasyonu\nasync with async_playwright() as p:\n    browser = await p.chromium.launch(headless=True)\n    page = await browser.new_page()\n    \n    await page.goto(target_url, wait_until="networkidle")\n    \n    # Dinamik formları tespit et\n    forms = await page.evaluate('''() => {\n        return Array.from(document.forms).map(f => ({\n            action: f.action, method: f.method, \n            inputs: Array.from(f.elements).map(e => e.name)\n        }));\n    }''')`}
      />

      <Callout type="info" title="Network Idle Beklemesi">
        SiberSeyyah, DOM analizi yapmadan önce <code>networkidle</code> modunu kullanarak arka plandaki tüm XHR/Fetch isteklerinin tamamlanmasını bekler. Bu, %100 kapsama oranı sağlar.
      </Callout>
    </div>
  ),
  "attack-surface": (
    <div className="animate-fade-in">
      <h1 className="mb-4 text-xl font-bold text-fg">Saldırı Yüzeyi Haritalama</h1>
      <p className="mb-6 text-base text-secondary">
        Test başlamadan önce SiberSeyyah uygulamayı gerçek bir tarayıcıda gezer; bulduğu sayfaları, formları ve sayfaların yaptığı API isteklerini toplar. Testler bu listeden seçilen hedeflere uygulanır.
      </p>

      <Heading id="kesif-nasil-ilerler" />
      <ul className="mb-6 list-inside list-disc space-y-2 text-base text-secondary">
        <li>Aynı alan adındaki bağlantılar izlenir; bir taramada en fazla 15 sayfa gezilir.</li>
        <li>Butonlara tıklanır ve arama kutuları denenir; bu sırada açılan yeni sayfalar da listeye girer.</li>
        <li>Hedefin dışına yönlendiren adresler atlanır.</li>
      </ul>
      <Callout type="info" title="Giriş gerektiren sayfalar">
        Giriş yapılmadan açılmayan sayfalar yalnızca kimlikli tarama açıkken gezilebilir.
      </Callout>

      <Heading id="liste-ve-harita" />
      <p className="mb-6 text-base text-secondary">
        Bulunan adresler tarama ekranındaki Yüzey sekmesinde görünür. Liste görünümünde bir satıra basmak adresi kopyalar; Harita görünümü aynı adresleri ağaç olarak çizer.
      </p>
    </div>
  ),
  "vulnerability-modules": (
    <div className="animate-fade-in">
      <h1 className="mb-4 text-xl font-bold text-fg">SQLi & XSS Tespit Modülleri</h1>
      <p className="mb-6 text-base text-secondary">
        SiberSeyyah, gelişmiş XSS ve SQL Injection vektörleri kullanarak formları ve URL parametrelerini zehirler. Yanıt süresi, hata kodları ve DOM analizleri ile zafiyetleri kesinleştirir.
      </p>

      <Heading id="time-based-blind-sqli" />
      <p className="mb-6 text-base text-secondary">
        Veritabanından hata dönmese bile, SiberSeyyah <code>SLEEP()</code> veya <code>WAITFOR DELAY</code> payload'larını gönderir ve yanıt süresindeki sapmaları (statik bir eşik değeri ile) analiz eder.
      </p>

      <CodeBlock
        language="json"
        code={`[\n  "1' OR SLEEP(5)--",\n  "1'; WAITFOR DELAY '0:0:5'--",\n  "1' AND (SELECT * FROM (SELECT(SLEEP(5)))a)--"\n]`}
      />

      <Callout type="success" title="Yanlış Pozitif Engelleme (False Positive Reduction)">
        Sistem, gecikmenin ağ dalgalanmasından (network jitter) mı yoksa veritabanından mı kaynaklandığını doğrulamak için şüpheli tespitlerde çapraz doğrulama (cross-validation) yapar.
      </Callout>
    </div>
  ),
  "auth-tor": (
    <div className="animate-fade-in">
      <h1 className="mb-4 text-xl font-bold text-fg">Auth & Tor Desteği</h1>
      <p className="mb-6 text-base text-secondary">
        Kurumsal uygulamalar genellikle güvenlik duvarları arkasındadır veya aktif bir oturum gerektirir. SiberSeyyah, tarama öncesi giriş yapabilir ve IP gizliliği için Tor ağını kullanabilir.
      </p>

      <Heading id="otomatik-kimlik-dogrulama" />
      <p className="mb-6 text-base text-secondary">
        Tarama konfigürasyonunda kimlik bilgileri sağlandığında, SiberSeyyah giriş sayfasını otomatik bulur, formları doldurur ve oturum çerezlerini (Cookies/JWT) tarama oturumuna dahil eder.
      </p>

      <CodeBlock
        language="bash"
        code={`siberseyyah run \\\n  --target https://app.example.com \\\n  --auth-login-url https://app.example.com/login \\\n  --auth-username admin@corp.com \\\n  --auth-password 'SuperSecret123!'`}
      />

      <Heading id="tor-proxy" />
      <Callout type="warning" title="Yasal Uyarı">
        Tor ağı üzerinden tarama yapmak, hedef sistemdeki IPS/IDS güvenlik duvarlarını atlatmanızı sağlayabilir. Sadece yetkili olduğunuz sistemlerde kullanın.
      </Callout>
    </div>
  ),
};

export default function DocumentationScreen() {
  const { bolum } = useParams();
  const section = SECTIONS.find(({ id }) => id === bolum);

  if (!section) return <Navigate to={`/docs/${DEFAULT_SECTION}`} replace />;

  return (
    <div className="min-h-screen w-full bg-bg">
      {/* Navbar / Top Actions */}
      <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line bg-surface px-3 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-1 sm:gap-4">
          <Button variant="ghost" icon={ArrowLeft} to="/" aria-label="Ana Sayfaya Dön" className="px-3">
            <span className="hidden md:inline">Ana Sayfaya Dön</span>
          </Button>
          <div aria-hidden="true" className="hidden h-6 w-px bg-line sm:block" />
          <span className="flex items-center gap-2 text-sm font-semibold text-fg">
            <BookOpen size={20} aria-hidden="true" className="text-accent-text" />
            Dokümantasyon
          </span>
        </div>
        <Button variant="primary" icon={Play} to="/scan" className="shrink-0">
          <span className="sm:hidden">Laboratuvar</span>
          <span className="hidden sm:inline">Laboratuvara Geç</span>
        </Button>
      </header>

      {/* Main 3-Column Layout */}
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6 lg:flex-row lg:gap-12 lg:py-12">
        {/* Left Sidebar */}
        <nav aria-labelledby="docs-toc" className="w-full shrink-0 lg:w-1/4">
          <div className="sticky top-28 flex flex-col gap-1">
            <h2 id="docs-toc" className="mb-4 ml-3 text-xs font-bold uppercase tracking-wide text-muted">İçindekiler</h2>
            {SECTIONS.map(({ id, title, icon: Icon }) => {
              const isActive = section.id === id;
              return (
                <Link
                  key={id}
                  to={`/docs/${id}`}
                  aria-current={isActive ? "page" : undefined}
                  className={cx(
                    "flex min-h-10 items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition-colors",
                    isActive ? "bg-inset text-accent-text" : "text-secondary hover:bg-inset hover:text-fg"
                  )}
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  {title}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Middle Content */}
        <main key={section.id} className="min-h-[600px] w-full min-w-0 lg:w-7/12">{CONTENT[section.id]}</main>

        {/* Right Sidebar */}
        <aside className="hidden w-2/12 shrink-0 xl:block">
          <div className="sticky top-28">
            <h2 id="docs-page-toc" lang="en" className="mb-4 border-b border-line pb-2 text-xs font-bold uppercase tracking-wide text-muted">On This Page</h2>
            <nav aria-labelledby="docs-page-toc" className="flex flex-col gap-3 text-sm text-secondary">
              {Object.entries(section.headings).map(([id, title]) => (
                <Link key={id} to={`#${id}`} className="transition-colors hover:text-fg">{title}</Link>
              ))}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
}
