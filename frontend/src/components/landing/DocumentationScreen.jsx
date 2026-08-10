import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Terminal, Play, CheckCircle, AlertTriangle, Info, BookOpen, Layers, ShieldAlert, Key, Activity } from "lucide-react";

export default function DocumentationScreen({ onBack, onStart, theme }) {
  const [activeSection, setActiveSection] = useState("getting-started");

  const categories = [
    { id: "getting-started", title: "Başlangıç & Kurulum", icon: Terminal },
    { id: "playwright-engine", title: "Playwright & DOM Motoru", icon: Layers },
    { id: "attack-surface", title: "Saldırı Yüzeyi Haritalama", icon: Activity },
    { id: "vulnerability-modules", title: "SQLi & XSS Modülleri", icon: ShieldAlert },
    { id: "auth-tor", title: "Auth & Tor Desteği", icon: Key },
  ];

  // A helper component for Callouts
  const Callout = ({ type, title, children }) => {
    const isDark = theme !== "light";
    let styleClass = "";
    let Icon = Info;
    
    if (type === "warning") {
      styleClass = isDark ? "bg-amber-500/10 border-amber-500/30 text-amber-500" : "bg-amber-50 border-amber-300 text-amber-800";
      Icon = AlertTriangle;
    } else if (type === "success") {
      styleClass = isDark ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" : "bg-emerald-50 border-emerald-300 text-emerald-800";
      Icon = CheckCircle;
    } else {
      styleClass = isDark ? "bg-blue-500/10 border-blue-500/30 text-blue-500" : "bg-blue-50 border-blue-300 text-blue-800";
      Icon = Info;
    }

    return (
      <div className={`p-4 rounded-lg border flex gap-3 my-6 ${styleClass}`}>
        <Icon size={20} className="mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="font-semibold mb-1">{title}</h4>
          <div className={isDark ? "text-slate-300 text-sm leading-relaxed" : "text-slate-700 text-sm leading-relaxed"}>
            {children}
          </div>
        </div>
      </div>
    );
  };

  // A helper component for Code Blocks
  const CodeBlock = ({ code, language = "bash" }) => {
    const isDark = theme !== "light";
    return (
      <div className={`my-6 rounded-xl border overflow-hidden ${isDark ? 'border-[var(--panel-border)] bg-[#0B0F19]' : 'border-slate-300 bg-slate-100'}`}>
        <div className={`px-4 py-2 flex items-center justify-between text-xs font-mono border-b ${isDark ? 'border-[var(--panel-border)] bg-slate-900/50 text-slate-400' : 'border-slate-300 bg-slate-200/50 text-slate-500'}`}>
          <span>{language}</span>
        </div>
        <div className="p-4 overflow-x-auto">
          <pre className={`text-sm font-mono leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            <code>{code}</code>
          </pre>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeSection) {
      case "getting-started":
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className={`text-3xl md:text-4xl font-bold tracking-tight mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-slate-50'}`}>Başlangıç & Kurulum</h1>
            <p className={`text-lg mb-8 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              SiberSeyyah, modern web uygulamalarındaki (SPA/PWA) zafiyetleri dinamik olarak analiz etmek (DAST) için Playwright ve Python tabanlı asenkron bir motor kullanır.
            </p>
            
            <h2 className={`text-2xl font-semibold mt-10 mb-4 ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>Gereksinimler</h2>
            <ul className={`list-disc list-inside space-y-2 mb-6 ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              <li>Python 3.9+</li>
              <li>Node.js 18+ (Frontend UI için)</li>
              <li>Playwright Browsers</li>
            </ul>

            <h2 className={`text-2xl font-semibold mt-10 mb-4 ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>Hızlı Kurulum</h2>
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
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className={`text-3xl md:text-4xl font-bold tracking-tight mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-slate-50'}`}>Playwright & DOM Motoru</h1>
            <p className={`text-lg mb-8 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              Geleneksel tarayıcıların aksine (cURL, Requests vb.), SiberSeyyah tüm modern JavaScript frameworklerini (React, Vue, Angular) çalıştıran ve render eden gerçek bir DOM motoru barındırır.
            </p>

            <h2 className={`text-2xl font-semibold mt-10 mb-4 ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>Dinamik DOM Analizi</h2>
            <p className={`mb-6 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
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
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className={`text-3xl md:text-4xl font-bold tracking-tight mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-slate-50'}`}>SQLi & XSS Tespit Modülleri</h1>
            <p className={`text-lg mb-8 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              SiberSeyyah, gelişmiş XSS ve SQL Injection vektörleri kullanarak formları ve URL parametrelerini zehirler. Yanıt süresi, hata kodları ve DOM analizleri ile zafiyetleri kesinleştirir.
            </p>

            <h2 className={`text-2xl font-semibold mt-10 mb-4 ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>Time-Based Blind SQLi Tespit Mantığı</h2>
            <p className={`mb-6 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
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
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className={`text-3xl md:text-4xl font-bold tracking-tight mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-slate-50'}`}>Auth & Tor Desteği</h1>
            <p className={`text-lg mb-8 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              Kurumsal uygulamalar genellikle güvenlik duvarları arkasındadır veya aktif bir oturum gerektirir. SiberSeyyah, tarama öncesi giriş yapabilir ve IP gizliliği için Tor ağını kullanabilir.
            </p>

            <h2 className={`text-2xl font-semibold mt-10 mb-4 ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>Otomatik Kimlik Doğrulama (Auto-Login)</h2>
            <p className={`mb-6 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              Tarama konfigürasyonunda kimlik bilgileri sağlandığında, SiberSeyyah giriş sayfasını otomatik bulur, formları doldurur ve oturum çerezlerini (Cookies/JWT) tarama oturumuna dahil eder.
            </p>

            <CodeBlock 
              language="bash"
              code={`siberseyyah run \\\n  --target https://app.example.com \\\n  --auth-login-url https://app.example.com/login \\\n  --auth-username admin@corp.com \\\n  --auth-password 'SuperSecret123!'`} 
            />

            <h2 className={`text-2xl font-semibold mt-10 mb-4 ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>Tor Proxy Entegrasyonu</h2>
            <Callout type="warning" title="Yasal Uyarı">
              Tor ağı üzerinden tarama yapmak, hedef sistemdeki IPS/IDS güvenlik duvarlarını atlatmanızı sağlayabilir. Sadece yetkili olduğunuz sistemlerde kullanın.
            </Callout>
          </div>
        );
      
      default:
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className={`text-3xl md:text-4xl font-bold tracking-tight mb-4 ${theme === 'light' ? 'text-slate-900' : 'text-slate-50'}`}>{categories.find(c => c.id === activeSection)?.title || 'Bölüm'}</h1>
            <p className={`text-lg mb-8 leading-relaxed ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
              Bu modül henüz belgelendirme aşamasındadır. Daha fazla teknik detay için yakında tekrar kontrol edin.
            </p>
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 font-sans ${theme === 'light' ? 'bg-[#F8FAFC] text-slate-800' : 'bg-[#070913] text-slate-200'}`}>
      
      {/* Navbar / Top Actions */}
      <header className={`sticky top-0 z-50 w-full border-b backdrop-blur-md px-6 py-4 flex items-center justify-between transition-colors duration-300 ${theme === 'light' ? 'bg-white/80 border-slate-300' : 'bg-slate-900/80 border-[var(--panel-border)]'}`}>
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${theme === 'light' ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-slate-800 text-slate-400'}`}
          >
            <ArrowLeft size={16} />
            <span>Ana Sayfaya Dön</span>
          </button>
          <div className={`h-5 w-px ${theme === 'light' ? 'bg-slate-300' : 'bg-slate-700'}`}></div>
          <span className={`font-semibold tracking-wide flex items-center gap-2 ${theme === 'light' ? 'text-slate-800' : 'text-slate-100'}`}>
            <BookOpen size={18} className="text-amber-500" />
            Dokümantasyon
          </span>
        </div>
        
        <button
          onClick={onStart}
          className={`flex items-center gap-2 px-5 py-2 rounded-lg transition-all text-sm font-medium ${theme === 'light' ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-amber-500 text-slate-950 hover:bg-amber-400'}`}
        >
          <Play size={14} fill="currentColor" />
          <span>Laboratuvara Geç</span>
        </button>
      </header>

      {/* Main 3-Column Layout */}
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12">
        
        {/* Left Sidebar (Col 3) */}
        <div className="w-full lg:w-1/4 flex-shrink-0">
          <div className="sticky top-28 flex flex-col gap-1">
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-4 ml-3 ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>İçindekiler</h3>
            {categories.map((cat) => {
              const isActive = activeSection === cat.id;
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveSection(cat.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all font-medium text-left
                    ${isActive 
                      ? (theme === 'light' ? 'bg-amber-100 text-amber-700' : 'bg-amber-500/10 text-amber-500')
                      : (theme === 'light' ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-slate-800/50 text-slate-400')
                    }`}
                >
                  <Icon size={16} className={isActive ? 'text-amber-500' : 'opacity-60'} />
                  {cat.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Middle Content (Col 7) */}
        <div className="w-full lg:w-7/12 min-h-[600px]">
          {renderContent()}
        </div>

        {/* Right Sidebar (Col 2) */}
        <div className="hidden xl:block w-2/12 flex-shrink-0">
          <div className="sticky top-28">
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-4 border-b pb-2 ${theme === 'light' ? 'text-slate-400 border-slate-200' : 'text-slate-500 border-slate-800'}`}>On This Page</h3>
            <div className={`flex flex-col gap-3 text-sm ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
              <span className="cursor-pointer hover:text-amber-500 transition-colors">Teknik Genel Bakış</span>
              <span className="cursor-pointer hover:text-amber-500 transition-colors">Modül Mimarisi</span>
              <span className="cursor-pointer hover:text-amber-500 transition-colors">Örnek Kullanım</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
