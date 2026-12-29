import { useState } from "react";
import { ArrowLeft, Terminal, Play, CheckCircle, AlertTriangle, Info, BookOpen, Layers, ShieldAlert, Key, Activity } from "lucide-react";
import Button from "../ui/Button";
import cx from "../../utils/cx";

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

export default function DocumentationScreen({ onBack, onStart }) {
  const [activeSection, setActiveSection] = useState("getting-started");

  const categories = [
    { id: "getting-started", title: "Başlangıç & Kurulum", icon: Terminal },
    { id: "playwright-engine", title: "Playwright & DOM Motoru", icon: Layers },
    { id: "attack-surface", title: "Saldırı Yüzeyi Haritalama", icon: Activity },
    { id: "vulnerability-modules", title: "SQLi & XSS Modülleri", icon: ShieldAlert },
    { id: "auth-tor", title: "Auth & Tor Desteği", icon: Key },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "getting-started":
        return (
          <div className="animate-fade-in">
            <h1 className="mb-4 text-xl font-bold text-fg">Başlangıç & Kurulum</h1>
            <p className="mb-6 text-base text-secondary">
              SiberSeyyah, modern web uygulamalarındaki (SPA/PWA) zafiyetleri dinamik olarak analiz etmek (DAST) için Playwright ve Python tabanlı asenkron bir motor kullanır.
            </p>
            
            <h2 className="mb-4 mt-10 text-lg font-semibold text-fg">Gereksinimler</h2>
            <ul className="mb-6 list-inside list-disc space-y-2 text-base text-secondary">
              <li>Python 3.9+</li>
              <li>Node.js 18+ (Frontend UI için)</li>
              <li>Playwright Browsers</li>
            </ul>

            <h2 className="mb-4 mt-10 text-lg font-semibold text-fg">Hızlı Kurulum</h2>
            <CodeBlock 
              code={`# Depoyu klonlayın\ngit clone https://github.com/SiberSeyyah/vuln_scanner.git\ncd vuln_scanner\n\n# Backend bağımlılıklarını kurun\npip install -r backend/requirements.txt\nplaywright install chromium\n\n# Sunucuyu başlatın\ncd backend\nuvicorn main:app --reload`} 
            />

            <Callout type="warning" title="Yetkilendirme Gerekli (Auth)">
              SiberSeyyah, giriş gerektiren panelleri taramak için oturum açma yeteneğine sahiptir. Tarama başlatırken <code>--auth-username</code> argümanını kullanmayı unutmayın.
            </Callout>
          </div>
        );
      
      case "playwright-engine":
        return (
          <div className="animate-fade-in">
            <h1 className="mb-4 text-xl font-bold text-fg">Playwright & DOM Motoru</h1>
            <p className="mb-6 text-base text-secondary">
              Geleneksel tarayıcıların aksine (cURL, Requests vb.), SiberSeyyah tüm modern JavaScript frameworklerini (React, Vue, Angular) çalıştıran ve render eden gerçek bir DOM motoru barındırır.
            </p>

            <h2 className="mb-4 mt-10 text-lg font-semibold text-fg">Dinamik DOM Analizi</h2>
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
        );

      case "vulnerability-modules":
        return (
          <div className="animate-fade-in">
            <h1 className="mb-4 text-xl font-bold text-fg">SQLi & XSS Tespit Modülleri</h1>
            <p className="mb-6 text-base text-secondary">
              SiberSeyyah, gelişmiş XSS ve SQL Injection vektörleri kullanarak formları ve URL parametrelerini zehirler. Yanıt süresi, hata kodları ve DOM analizleri ile zafiyetleri kesinleştirir.
            </p>

            <h2 className="mb-4 mt-10 text-lg font-semibold text-fg">Time-Based Blind SQLi Tespit Mantığı</h2>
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
        );

      case "auth-tor":
        return (
          <div className="animate-fade-in">
            <h1 className="mb-4 text-xl font-bold text-fg">Auth & Tor Desteği</h1>
            <p className="mb-6 text-base text-secondary">
              Kurumsal uygulamalar genellikle güvenlik duvarları arkasındadır veya aktif bir oturum gerektirir. SiberSeyyah, tarama öncesi giriş yapabilir ve IP gizliliği için Tor ağını kullanabilir.
            </p>

            <h2 className="mb-4 mt-10 text-lg font-semibold text-fg">Otomatik Kimlik Doğrulama (Auto-Login)</h2>
            <p className="mb-6 text-base text-secondary">
              Tarama konfigürasyonunda kimlik bilgileri sağlandığında, SiberSeyyah giriş sayfasını otomatik bulur, formları doldurur ve oturum çerezlerini (Cookies/JWT) tarama oturumuna dahil eder.
            </p>

            <CodeBlock 
              language="bash"
              code={`siberseyyah run \\\n  --target https://app.example.com \\\n  --auth-login-url https://app.example.com/login \\\n  --auth-username admin@corp.com \\\n  --auth-password 'SuperSecret123!'`} 
            />

            <h2 className="mb-4 mt-10 text-lg font-semibold text-fg">Tor Proxy Entegrasyonu</h2>
            <Callout type="warning" title="Yasal Uyarı">
              Tor ağı üzerinden tarama yapmak, hedef sistemdeki IPS/IDS güvenlik duvarlarını atlatmanızı sağlayabilir. Sadece yetkili olduğunuz sistemlerde kullanın.
            </Callout>
          </div>
        );
      
      default:
        return (
          <div className="animate-fade-in">
            <h1 className="mb-4 text-xl font-bold text-fg">{categories.find(c => c.id === activeSection)?.title || 'Bölüm'}</h1>
            <p className="mb-6 text-base text-secondary">
              Bu modül henüz belgelendirme aşamasındadır. Daha fazla teknik detay için yakında tekrar kontrol edin.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen w-full bg-bg">
      {/* Navbar / Top Actions */}
      <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line bg-surface px-6 py-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" icon={ArrowLeft} onClick={onBack}>Ana Sayfaya Dön</Button>
          <div aria-hidden="true" className="h-6 w-px bg-line" />
          <span className="flex items-center gap-2 text-sm font-semibold text-fg">
            <BookOpen size={20} aria-hidden="true" className="text-accent-text" />
            Dokümantasyon
          </span>
        </div>
        <Button variant="primary" icon={Play} onClick={onStart}>Laboratuvara Geç</Button>
      </header>

      {/* Main 3-Column Layout */}
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-12 lg:flex-row">
        {/* Left Sidebar */}
        <nav aria-labelledby="docs-toc" className="w-full shrink-0 lg:w-1/4">
          <div className="sticky top-28 flex flex-col gap-1">
            <h2 id="docs-toc" className="mb-4 ml-3 text-xs font-bold uppercase tracking-wide text-muted">İçindekiler</h2>
            {categories.map(({ id, title, icon: Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => setActiveSection(id)}
                  className={cx(
                    "flex min-h-10 items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition-colors",
                    isActive ? "bg-inset text-accent-text" : "text-secondary hover:bg-inset hover:text-fg"
                  )}
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  {title}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Middle Content */}
        <main className="min-h-[600px] w-full lg:w-7/12">{renderContent()}</main>

        {/* Right Sidebar */}
        <aside className="hidden w-2/12 shrink-0 xl:block">
          <div className="sticky top-28">
            <h2 lang="en" className="mb-4 border-b border-line pb-2 text-xs font-bold uppercase tracking-wide text-muted">On This Page</h2>
            <div className="flex flex-col gap-3 text-sm text-secondary">
              <span>Teknik Genel Bakış</span>
              <span>Modül Mimarisi</span>
              <span>Örnek Kullanım</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
