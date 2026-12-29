/**
 * components/landing/LandingScreen.jsx
 * -------------------------------------
 * Modern, olgun, karanlık mod odaklı mühendislik / DAST Landing Page tasarımı.
 */

import { useState, useRef, useEffect } from "react";
import { Play, Terminal, Target, Network, FileText, ChevronRight, BookOpen, Sun, Moon, Layout, Languages } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import logoUrl from "../../assets/logo.png";
import imgDashboardCompleted from "../../assets/dashboard-complated.png";
import imgBrowserPreview from "../../assets/browser-preview.png";
import imgAttackSurface from "../../assets/attack-surface.png";
import imgVulnReport from "../../assets/vuln-report.png";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import cx from "../../utils/cx";
import DocumentationScreen from "./DocumentationScreen";

function StickyFeatureShowcase({ t }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const showcaseRef = useRef(null);
  const lastScrollTime = useRef(0);

  const features = [
    {
      title: t("showcaseItem1Title"),
      description: t("showcaseItem1Desc"),
      icon: Layout,
      image: imgBrowserPreview
    },
    {
      title: t("showcaseItem2Title"),
      description: t("showcaseItem2Desc"),
      icon: Network,
      image: imgAttackSurface
    },
    {
      title: t("showcaseItem3Title"),
      description: t("showcaseItem3Desc"),
      icon: FileText,
      image: imgVulnReport
    },
    {
      title: t("showcaseItem4Title"),
      description: t("showcaseItem4Desc"),
      icon: Target,
      image: imgDashboardCompleted
    }
  ];

  useEffect(() => {
    const container = showcaseRef.current;
    if (!container) return;

    const handleWheel = (e) => {
      const isScrollDown = e.deltaY > 0;
      const isScrollUp = e.deltaY < 0;

      if (isScrollDown && activeIndex === features.length - 1) return;
      if (isScrollUp && activeIndex === 0) return;

      e.preventDefault();

      const now = Date.now();
      if (now - lastScrollTime.current < 600) return;

      lastScrollTime.current = now;
      if (isScrollDown) {
        setActiveIndex((prev) => prev + 1);
      } else if (isScrollUp) {
        setActiveIndex((prev) => prev - 1);
      }
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, [activeIndex, features.length]);

  return (
    <section className="relative mx-auto mb-40 w-full max-w-[1600px] px-6 lg:px-12">
      <div className="mb-16 w-full text-center">
        <h2 className="mb-6 text-xl font-bold text-fg md:text-2xl">{t("showcaseTitle")}</h2>
        <p className="mx-auto max-w-2xl text-base text-secondary">{t("showcaseSubtitle")}</p>
      </div>

      {/* Desktop Layout - Interactive Step Showcase */}
      <div ref={showcaseRef} className="relative hidden w-full grid-cols-12 items-start gap-8 md:grid">
        {/* Left Column - Features Menu */}
        <div className="relative z-10 col-span-12 flex flex-col gap-6 py-10 lg:col-span-4">
          {features.map((feature, idx) => {
            const active = activeIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-expanded={active}
                className={cx(
                  "block w-full rounded-lg border p-6 text-left transition-colors",
                  active ? "border-line bg-surface" : "border-transparent hover:bg-surface"
                )}
                onClick={() => setActiveIndex(idx)}
              >
                <div className="mb-2 flex items-center gap-4">
                  <FeatureIcon icon={feature.icon} active={active} />
                  <h3 className={cx("text-base font-semibold", active ? "text-fg" : "text-secondary")}>{feature.title}</h3>
                </div>

                <AnimatePresence>
                  {active && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="overflow-hidden"
                    >
                      <p className="ml-16 mt-2 text-sm text-secondary">{feature.description}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </div>

        {/* Right Column - Visual Stage */}
        <motion.div
          animate={{ y: Math.max(activeIndex, 0) * 115 }}
          transition={{ type: "spring", stiffness: 110, damping: 20 }}
          className="col-span-12 h-auto w-full overflow-hidden rounded-lg border border-line bg-inset shadow-2xl lg:col-span-8"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={activeIndex}
              src={features[Math.max(activeIndex, 0)].image}
              alt={features[Math.max(activeIndex, 0)].title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="block h-auto w-full"
            />
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Mobile Layout - Accordion */}
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 md:hidden">
        <div className="mb-8 w-full text-center">
          <h2 className="mb-4 text-xl font-bold text-fg">{t("showcaseTitle")}</h2>
          <p className="mx-auto max-w-2xl text-base text-secondary">{t("showcaseSubtitle")}</p>
        </div>

        {features.map((feature, idx) => {
          const active = activeIndex === idx;
          return (
            <div key={idx} className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
              <button
                type="button"
                aria-expanded={active}
                className="flex items-center justify-between gap-4 p-6 text-left -outline-offset-2"
                onClick={() => setActiveIndex(active ? -1 : idx)}
              >
                <span className="flex items-center gap-4">
                  <FeatureIcon icon={feature.icon} active={active} />
                  <span className={cx("text-base font-semibold", active ? "text-fg" : "text-secondary")}>{feature.title}</span>
                </span>
                <ChevronRight
                  size={20}
                  aria-hidden="true"
                  className={cx("shrink-0 text-muted transition-transform", active && "rotate-90")}
                />
              </button>

              <AnimatePresence>
                {active && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden border-t border-line"
                  >
                    <div className="p-6 pt-4">
                      <p className="mb-6 text-sm text-secondary">{feature.description}</p>
                      <img
                        src={feature.image}
                        alt={feature.title}
                        className="h-[300px] w-full rounded-md border border-line object-cover object-top"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function FeatureIcon({ icon: Icon, active }) {
  return (
    <span
      className={cx(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-md border transition-colors",
        active ? "border-accent bg-accent text-on-accent" : "border-line bg-inset text-accent-text"
      )}
    >
      <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, filter: "blur(5px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
  }
};

const mockupVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 40 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 1, ease: [0.16, 1, 0.3, 1] }
  }
};

const orbitalLeft = {
  hidden: { opacity: 0, x: -120, y: 80, rotate: -12, scale: 0.8 },
  show: {
    opacity: 1, x: 0, y: 0, rotate: 0, scale: 1,
    transition: { type: "spring", stiffness: 50, damping: 18, mass: 1 }
  }
};

const orbitalRight = {
  hidden: { opacity: 0, x: 120, y: 80, rotate: 12, scale: 0.8 },
  show: {
    opacity: 1, x: 0, y: 0, rotate: 0, scale: 1,
    transition: { type: "spring", stiffness: 50, damping: 18, mass: 1 }
  }
};

const THREAT_NODES_DATA = [
  { text: "SQLi Error-Based", x: 10, y: 15, durX: 30, durY: 35, delay: 0 },
  { text: "Reflected XSS", x: 75, y: 10, durX: 32, durY: 28, delay: 1 },
  { text: "DOM-XSS", x: 85, y: 55, durX: 28, durY: 30, delay: 2 },
  { text: "Time-Based Blind", x: 15, y: 70, durX: 35, durY: 32, delay: 3 },
  { text: "Payload Sanitization", x: 60, y: 85, durX: 31, durY: 34, delay: 4 },
  { text: "SQL Injection", x: 5, y: 45, durX: 29, durY: 31, delay: 5 },
  { text: "Zero-Day Discovery", x: 70, y: 35, durX: 33, durY: 29, delay: 6 },
  { text: "SSRF Vulnerability", x: 40, y: 20, durX: 40, durY: 38, delay: 2 },
  { text: "Broken Auth", x: 25, y: 85, durX: 38, durY: 42, delay: 4 },
  { text: "IDOR Exploit", x: 80, y: 75, durX: 35, durY: 36, delay: 1 },
  { text: "LFI / RCE", x: 45, y: 60, durX: 45, durY: 40, delay: 3 },
  { text: "CSRF Token", x: 30, y: 40, durX: 28, durY: 25, delay: 0 },
  { text: "CORS Misconfig", x: 90, y: 25, durX: 34, durY: 33, delay: 5 },
  { text: "JWT Abuse", x: 50, y: 10, durX: 36, durY: 30, delay: 2 },
  { text: "Rate Limit Bypass", x: 55, y: 75, durX: 39, durY: 35, delay: 4 }
];

const ThreatNode = ({ text, x, y, durX, durY, delay }) => (
  <motion.div
    className="absolute font-mono text-xs text-muted"
    style={{ left: `${x}%`, top: `${y}%` }}
    animate={{
      x: [-120, 120, -80, 0],
      y: [-80, 100, -60, 0],
      opacity: [0.15, 0.35, 0.15],
    }}
    transition={{
      x: { duration: durX, ease: "easeInOut", repeat: Infinity, delay },
      y: { duration: durY, ease: "easeInOut", repeat: Infinity, delay: delay + 2 },
      opacity: { duration: durX * 1.2, ease: "easeInOut", repeat: Infinity, delay },
    }}
  >
    {text}
  </motion.div>
);

/** Dekoratif arka plan: süzülen etiketler + imleç feneri. */
const InteractiveCyberCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      canvasRef.current?.style.setProperty("--x", `${e.clientX}px`);
      canvasRef.current?.style.setProperty("--y", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-bg"
      style={{ "--x": "-1000px", "--y": "-1000px" }}
    >
      {THREAT_NODES_DATA.map((node) => (
        <ThreatNode key={node.text} {...node} />
      ))}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(450px circle at var(--x) var(--y), rgb(var(--c-accent) / 0.1), transparent 80%)" }}
      />
    </div>
  );
};

const ARCH_FEATURES = [
  { icon: Target, titleKey: "feat1Title", descKey: "feat1Desc" },
  { icon: Terminal, titleKey: "feat2Title", descKey: "feat2Desc" },
  { icon: Network, titleKey: "feat3Title", descKey: "feat3Desc" },
  { icon: FileText, titleKey: "feat4Title", descKey: "feat4Desc" },
];

export default function LandingScreen({ onStart, theme, onToggleTheme, t, lang, onToggleLanguage }) {
  const [currentView, setCurrentView] = useState("landing");
  const [hiding, setHiding] = useState(false);
  const reducedMotion = useReducedMotion();
  const [mousePos, setMousePos] = useState({ x: 500, y: 250 }); // mockup'ın düz durduğu nokta

  function handleMouseMove(e) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  }

  function handleStart() {
    setHiding(true);
    setTimeout(onStart, 400); // geçiş süresiyle aynı
  }

  if (currentView === "docs") {
    return <DocumentationScreen onBack={() => setCurrentView("landing")} onStart={onStart} />;
  }

  return (
    <div
      className={cx(
        "min-h-screen w-full transition-[opacity,transform] duration-[400ms] ease-in-out",
        hiding ? "pointer-events-none scale-95 opacity-0" : "scale-100 opacity-100"
      )}
    >
      <InteractiveCyberCanvas />

      {/* -- Header -- */}
      <header className="sticky top-0 z-50 w-full border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <img src={logoUrl} alt="" className="h-20 w-20 object-contain md:h-24 md:w-24" />
            <span className="hidden text-lg font-bold text-fg min-[480px]:inline md:text-xl">SiberSeyyah</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="ghost" icon={BookOpen} className="hidden sm:inline-flex" onClick={() => setCurrentView("docs")}>
              {t("documentation")}
            </Button>
            <IconButton icon={theme === "dark" ? Sun : Moon} label={t("changeTheme")} onClick={onToggleTheme} />
            <Button
              variant="ghost"
              icon={Languages}
              className="px-2"
              aria-label={t("changeLanguage")}
              title={t("changeLanguage")}
              onClick={onToggleLanguage}
            >
              {lang.toUpperCase()}
            </Button>
            <Button variant="primary" onClick={handleStart}>
              {t("enterLab")}
              <ChevronRight size={16} aria-hidden="true" className="shrink-0" />
            </Button>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-6 py-12 md:py-24">
        {/* -- Hero Section -- */}
        <motion.section
          className="mb-24 flex flex-col items-center text-center"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
        >
          <motion.div
            variants={itemVariants}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-secondary"
          >
            <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            SiberSeyyah v1.0 — Automated DAST Platform
          </motion.div>

          <motion.h1 variants={itemVariants} className="mb-6 max-w-5xl text-xl font-bold text-fg md:text-2xl">
            {t("heroTitleLine1")} <br className="hidden md:block" />
            <span className="text-accent-text">{t("heroTitleHighlight")}</span> {t("heroTitleLine2")}
          </motion.h1>

          <motion.p variants={itemVariants} className="mb-10 max-w-2xl text-base text-secondary md:text-lg">
            {t("heroSubtitle")}
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col items-center gap-4 sm:flex-row">
            <Button variant="primary" size="lg" icon={Play} className="w-full sm:w-auto" onClick={handleStart}>
              {t("enterLab")}
            </Button>
            <Button
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => document.getElementById("architecture")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" })}
            >
              {t("technicalArchitecture")}
            </Button>
          </motion.div>
        </motion.section>

        {/* -- Dashboard Mockup -- */}
        <motion.section
          className="relative mx-auto mb-32 w-full max-w-6xl"
          variants={mockupVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          onMouseMove={handleMouseMove}
        >
          <div
            className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-2xl transition-transform duration-100 ease-out"
            style={{
              transform: `perspective(1200px) rotateX(${(mousePos.y - 250) / -60}deg) rotateY(${(mousePos.x - 500) / 60}deg)`,
            }}
          >
            {/* Pencere başlığı */}
            <div className="flex h-10 items-center gap-2 border-b border-line bg-inset px-4">
              {[0, 1, 2].map((i) => (
                <span key={i} aria-hidden="true" className="h-3 w-3 rounded-full bg-control" />
              ))}
              <div className="ml-auto flex items-center gap-2 font-mono text-xs text-muted">
                <Terminal size={16} aria-hidden="true" />
                dashboard.dast
              </div>
            </div>
            <img src={imgDashboardCompleted} alt="SiberSeyyah Dashboard" className="h-auto w-full object-cover" />
          </div>
        </motion.section>

        {/* -- Orbital Features Layout -- */}
        <section id="architecture" className="relative mx-auto mb-40 max-w-5xl scroll-mt-32 px-6">
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-line to-transparent md:block"
          />

          <motion.div
            className="relative mb-32 bg-bg py-4 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="mb-6 text-xl font-bold text-fg md:text-2xl">{t("archTitle")}</h2>
            <p className="mx-auto max-w-2xl text-base text-secondary">{t("archSubtitle")}</p>
          </motion.div>

          <div className="relative z-10 flex flex-col gap-32">
            {ARCH_FEATURES.map(({ icon: Icon, titleKey, descKey }, idx) => {
              const right = idx % 2 === 1;
              return (
                <motion.div
                  key={titleKey}
                  variants={right ? orbitalRight : orbitalLeft}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-100px" }}
                  className={cx(
                    "flex flex-col items-center gap-10 text-center md:w-3/4",
                    right ? "ml-auto md:flex-row-reverse md:text-right" : "mr-auto md:flex-row md:text-left"
                  )}
                >
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-accent-text">
                    <Icon size={36} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="mb-3 text-lg font-bold text-fg">{t(titleKey)}</h3>
                    <p className="text-base text-secondary">{t(descKey)}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* -- Two Column Feature Showcase -- */}
        <StickyFeatureShowcase t={t} />
      </main>

      {/* -- Footer -- */}
      <footer className="relative border-t border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-12 md:flex-row">
          <div className="flex items-center gap-3">
            <img src={logoUrl} alt="" className="h-6 w-6 object-contain opacity-50 grayscale" />
            <span className="text-sm text-muted">© 2026 SiberSeyyah. Tüm hakları saklıdır.</span>
          </div>
          <Button variant="ghost" onClick={handleStart}>Taramayı Başlat →</Button>
        </div>
      </footer>
    </div>
  );
}
