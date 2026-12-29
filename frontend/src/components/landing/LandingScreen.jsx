/**
 * components/landing/LandingScreen.jsx
 * -------------------------------------
 * Tanıtım sayfası — "ürün-kahraman" yaklaşımı: sloganı anlatmak yerine aracı
 * çalışırken gösterir. Hero'da canlı bir tarama paneli bulguları akıtır; bu,
 * sayfadaki tek orkestrasyonlu harekettir. Gerisi sakin ve disiplinli.
 *
 * Hareket: framer-motion, yalnız transform/opacity (60fps). reduced-motion'da
 * canlı akış son hâliyle durur, giriş/parallax kapanır. Metinler Aşama 6'daki
 * dürüst hâliyle (t anahtarları) korunur.
 */

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  BookOpen, FileText, Languages, Layout, Moon, Network, Play, Sun, Target, Terminal,
} from "lucide-react";
import logoUrl from "../../assets/logo.png";
import imgPreview from "../../assets/landing/preview.webp";
import imgSurfaceMap from "../../assets/landing/surface-map.webp";
import imgFindingDetail from "../../assets/landing/finding-detail.webp";
import imgSettings from "../../assets/landing/settings.webp";
import { SeverityBadge, StatusBadge } from "../ui/Badge";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import cx from "../../utils/cx";

const EASE_OUT = [0.16, 1, 0.3, 1];

/* ------------------------------------------------------------------ *
 * Canlı tarama paneli — hero'nun kalbi. Bulgular sırayla akar, sayaç
 * ve aşama ilerler; sona gelince kısa bir "tamamlandı" ile başa döner.
 * Gerçek konsolun diliyle (severity rozetleri, mono veri), abartısız.
 * ------------------------------------------------------------------ */
const DEMO_FINDINGS = [
  { sev: "critical", cat: "SQLi", path: "/api/products?q", tag: "UNION" },
  { sev: "high", cat: "SQLi", path: "/login", tag: "error" },
  { sev: "medium", cat: "XSS", path: "/search?q", tag: "reflected" },
  { sev: "critical", cat: "XSS", path: "/comments", tag: "stored" },
  { sev: "high", cat: "SQLi", path: "/profile?id", tag: "boolean" },
];
const CAT_TONE = { SQLi: "text-accent-text", XSS: "text-high" };

function pad(n) {
  return String(n).padStart(2, "0");
}

function LiveScanDemo({ t }) {
  const reduced = useReducedMotion();
  const END = DEMO_FINDINGS.length + 3; // akış + kısa "tamamlandı" bekleme
  const [step, setStep] = useState(reduced ? END : 0);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setStep((s) => (s >= END ? 0 : s + 1)), 820);
    return () => clearInterval(id);
  }, [reduced, END]);

  const shown = Math.min(step, DEMO_FINDINGS.length);
  const running = step < DEMO_FINDINGS.length;
  const steps = t("stepper");
  // Bulgular akarken "Enjeksiyon Testi" aşamasındayız; bitince "Tamamlandı".
  const phase = running ? steps[2] : t("btnCompleted");
  const seconds = Math.min(step, DEMO_FINDINGS.length) * 14 + 6;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
      {/* pencere başlığı */}
      <div className="flex h-10 items-center gap-2 border-b border-line bg-inset px-4">
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden="true" className="h-3 w-3 rounded-full bg-control" />
        ))}
        <span className="ml-auto flex items-center gap-2 font-mono text-xs text-muted">
          <Terminal size={14} aria-hidden="true" />
          siberseyyah · localhost
        </span>
      </div>

      {/* durum şeridi */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-2.5 text-xs">
        <StatusBadge tone={running ? "active" : "success"}>{phase}</StatusBadge>
        <span className="font-mono text-muted">GET http://localhost:3000/</span>
        <span className="ml-auto font-mono text-secondary">
          {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
        </span>
      </div>

      {/* bulgu akışı — yüksekliği sabit, satır eklenince zıplamaz */}
      <ul className="flex h-[232px] flex-col gap-0 overflow-hidden p-2">
        {DEMO_FINDINGS.slice(0, shown).map((fnd) => (
          <motion.li
            key={fnd.path}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="flex items-center gap-3 rounded-md px-2 py-2 text-xs odd:bg-inset/50"
          >
            <span className="w-24 shrink-0">
              <SeverityBadge severity={fnd.sev} t={t} />
            </span>
            <span className={cx("w-10 shrink-0 font-mono font-semibold", CAT_TONE[fnd.cat])}>{fnd.cat}</span>
            <span className="min-w-0 flex-1 truncate font-mono text-fg">{fnd.path}</span>
            <span className="hidden shrink-0 font-mono text-muted sm:inline">{fnd.tag}</span>
          </motion.li>
        ))}
        {shown === 0 && (
          <li className="px-2 py-2 font-mono text-xs text-muted">{t("signalWaiting")}</li>
        )}
      </ul>

      {/* özet */}
      <div className="flex items-center gap-4 border-t border-line bg-inset px-4 py-2.5 font-mono text-xs text-secondary">
        <span>
          <span className="font-semibold text-fg">{shown}</span> bulgu
        </span>
        <span className="text-muted">·</span>
        <span>
          <span className="font-semibold text-fg">20</span> hedef
        </span>
        <span className="text-muted">·</span>
        <span>SQLi + XSS + DOM</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Bölüm girişleri: scroll ile sakin bir fade + kayma. reduced-motion'da
 * düz görünür. Hero kendi orkestrasyonuna sahiptir, burayı kullanmaz.
 * ------------------------------------------------------------------ */
function Reveal({ children, className }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

const CAPABILITIES = [
  { icon: Target, titleKey: "feat1Title", descKey: "feat1Desc" },
  { icon: Terminal, titleKey: "feat2Title", descKey: "feat2Desc" },
  { icon: Network, titleKey: "feat3Title", descKey: "feat3Desc" },
  { icon: FileText, titleKey: "feat4Title", descKey: "feat4Desc" },
];

const SHOWCASE = [
  { icon: Layout, titleKey: "showcaseItem1Title", descKey: "showcaseItem1Desc", image: imgPreview },
  { icon: Network, titleKey: "showcaseItem2Title", descKey: "showcaseItem2Desc", image: imgSurfaceMap },
  { icon: FileText, titleKey: "showcaseItem3Title", descKey: "showcaseItem3Desc", image: imgFindingDetail },
  { icon: Target, titleKey: "showcaseItem4Title", descKey: "showcaseItem4Desc", image: imgSettings },
];

function ShowcaseRow({ feature, idx, t }) {
  const right = idx % 2 === 1;
  const { icon: Icon } = feature;
  return (
    <Reveal className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
      <div className={cx("min-w-0 overflow-hidden rounded-xl border border-line bg-inset shadow-2xl", right && "md:order-2")}>
        <img src={feature.image} alt={t(feature.titleKey)} loading="lazy" className="block h-auto w-full" />
      </div>
      <div className={cx(right && "md:order-1")}>
        <Icon size={24} strokeWidth={1.5} aria-hidden="true" className="mb-5 text-accent-text" />
        <h3 className="mb-4 text-xl font-bold tracking-tight text-fg md:text-2xl">{t(feature.titleKey)}</h3>
        <p className="max-w-xl text-base leading-relaxed text-secondary md:text-lg">{t(feature.descKey)}</p>
      </div>
    </Reveal>
  );
}

/* ================================================================== */
export default function LandingScreen({ onStart, theme, onToggleTheme, t, lang, onToggleLanguage }) {
  const [hiding, setHiding] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const panelY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleStart() {
    setHiding(true);
    setTimeout(onStart, 400);
  }
  function goToCapabilities() {
    document.getElementById("capabilities")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <div
      className={cx(
        "min-h-screen w-full overflow-x-clip transition-[opacity,transform] duration-[400ms] ease-in-out",
        hiding ? "pointer-events-none scale-95 opacity-0" : "scale-100 opacity-100"
      )}
    >
      {/* Arka plan: rafine üst glow + ince teknik ızgara. Sakin, gürültüsüz. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-bg">
        <div
          className="absolute inset-x-0 top-0 h-[80vh]"
          style={{ background: "radial-gradient(55% 55% at 50% -5%, rgb(var(--c-accent) / 0.1), transparent 70%)" }}
        />
        <div
          className="grid-backdrop absolute inset-x-0 top-0 h-[80vh] opacity-40"
          style={{ maskImage: "linear-gradient(to bottom, black, transparent)", WebkitMaskImage: "linear-gradient(to bottom, black, transparent)" }}
        />
      </div>

      {/* -- Header -- */}
      <header
        className={cx(
          "sticky top-0 z-50 w-full border-b transition-[background-color,border-color,box-shadow] duration-300",
          scrolled ? "border-line bg-surface/80 shadow-panel backdrop-blur-md" : "border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <img
              src={logoUrl}
              alt="SiberSeyyah"
              className={cx("w-auto object-contain transition-[height] duration-300", scrolled ? "h-9 sm:h-10" : "h-11 sm:h-14")}
            />
            <span className="hidden text-base font-bold tracking-tight text-fg min-[380px]:inline sm:text-lg">SiberSeyyah</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Button variant="ghost" icon={BookOpen} className="px-3" to="/docs" aria-label={t("documentation")}>
              <span className="hidden lg:inline">{t("documentation")}</span>
            </Button>
            <IconButton icon={theme === "dark" ? Sun : Moon} label={t("changeTheme")} onClick={onToggleTheme} />
            <Button variant="ghost" icon={Languages} className="px-2" aria-label={t("changeLanguage")} title={t("changeLanguage")} onClick={onToggleLanguage}>
              {lang.toUpperCase()}
            </Button>
            <Button
              variant="primary"
              className="hidden whitespace-nowrap transition-shadow hover:shadow-[0_0_24px_-6px_rgb(var(--c-accent)/0.7)] sm:inline-flex"
              onClick={handleStart}
            >
              {t("enterLab")}
            </Button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* -- Hero: slogan solda, canlı tarama paneli sağda -- */}
        <section ref={heroRef} className="grid grid-cols-1 items-center gap-12 py-16 md:py-24 lg:grid-cols-[1fr_minmax(0,540px)] lg:gap-16">
          <motion.div
            initial={reduced ? false : "hidden"}
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } }}
          >
            {[
              <h1 key="h" className="max-w-xl text-3xl font-bold leading-[1.1] tracking-tight text-fg md:text-[46px]">
                {t("heroTitleLine1")} {t("heroTitleHighlight")} {t("heroTitleLine2")}
              </h1>,
              <p key="p" className="mt-6 max-w-lg text-base leading-relaxed text-secondary md:text-lg">
                {t("heroSubtitle")}
              </p>,
              <div key="c" className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button
                  variant="primary"
                  size="lg"
                  icon={Play}
                  className="w-full transition-shadow hover:shadow-[0_0_32px_-6px_rgb(var(--c-accent)/0.7)] sm:w-auto"
                  onClick={handleStart}
                >
                  {t("enterLab")}
                </Button>
                <Button size="lg" className="w-full sm:w-auto" onClick={goToCapabilities}>
                  {t("technicalArchitecture")}
                </Button>
              </div>,
            ].map((child, i) => (
              <motion.div
                key={i}
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } } }}
              >
                {child}
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            style={{ y: reduced ? 0 : panelY }}
            initial={reduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 }}
          >
            <LiveScanDemo t={t} />
          </motion.div>
        </section>

        {/* -- Yetenekler: kart değil, ince çizgiyle ayrılmış editöryel ızgara -- */}
        <section id="capabilities" className="scroll-mt-24 border-t border-line py-20 md:py-28">
          <Reveal className="mb-16 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-fg md:text-3xl">{t("archTitle")}</h2>
            <p className="mt-4 text-base text-secondary md:text-lg">{t("archSubtitle")}</p>
          </Reveal>

          <Reveal className="grid grid-cols-1 gap-x-12 gap-y-12 sm:grid-cols-2">
            {CAPABILITIES.map(({ icon: Icon, titleKey, descKey }) => (
              <div key={titleKey} className="border-t border-line pt-6">
                <Icon size={22} strokeWidth={1.5} aria-hidden="true" className="mb-4 text-accent-text" />
                <h3 className="mb-2 text-lg font-bold tracking-tight text-fg">{t(titleKey)}</h3>
                <p className="max-w-md text-base leading-relaxed text-secondary">{t(descKey)}</p>
              </div>
            ))}
          </Reveal>
        </section>

        {/* -- Derin gösterim: gerçek arayüzden görseller + metin -- */}
        <section className="border-t border-line py-20 md:py-28">
          <Reveal className="mb-20 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-fg md:text-3xl">{t("showcaseTitle")}</h2>
            <p className="mt-4 text-base text-secondary md:text-lg">{t("showcaseSubtitle")}</p>
          </Reveal>
          <div className="flex flex-col gap-28 md:gap-36">
            {SHOWCASE.map((feature, idx) => (
              <ShowcaseRow key={feature.titleKey} feature={feature} idx={idx} t={t} />
            ))}
          </div>
        </section>

      </main>

      {/* -- Footer: sade giriş noktası -- */}
      <footer className="relative border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
          <div className="flex items-center gap-3">
            <img src={logoUrl} alt="" className="h-6 w-6 object-contain opacity-50 grayscale" />
            <span className="text-sm text-muted">© 2026 SiberSeyyah</span>
          </div>
          <Button variant="primary" icon={Play} onClick={handleStart}>
            {t("enterLab")}
          </Button>
        </div>
      </footer>
    </div>
  );
}
