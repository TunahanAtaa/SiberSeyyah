/**
 * components/landing/LandingScreen.jsx
 * -------------------------------------
 * Modern, olgun, karanlık mod odaklı mühendislik / DAST Landing Page tasarımı.
 */

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Play, Terminal, Target, Network, FileText, ChevronRight, BookOpen, Sun, Moon, Layout, Languages } from "lucide-react";
import { motion, AnimatePresence, useSpring, useAnimationFrame } from "framer-motion";
import logoUrl from "../../assets/logo.png";
import imgDashboardCompleted from "../../assets/dashboard-complated.png";
import imgBrowserPreview from "../../assets/browser-preview.png";
import imgAttackSurface from "../../assets/attack-surface.png";
import imgVulnReport from "../../assets/vuln-report.png";
import Toast from "../dashboard/Toast";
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
 <section className="mb-40 w-full relative max-w-[1600px] mx-auto px-6 lg:px-12">
 <div className="text-center mb-16 w-full">
 <h2 className="text-3xl md:text-5xl font-bold text-slate-50 mb-6 tracking-tight">{t("showcaseTitle")}</h2>
 <p className="text-slate-400 text-lg max-w-2xl mx-auto font-light">
 {t("showcaseSubtitle")}
 </p>
 </div>

 {/* Desktop Layout - Interactive Step Showcase (Normal Flow) */}
 <div ref={showcaseRef} className="hidden md:grid grid-cols-12 gap-8 items-start w-full relative">
 {/* Left Column - Features Menu */}
 <div className="col-span-12 lg:col-span-4 xl:col-span-4 flex flex-col gap-6 relative z-10 py-10">
 {features.map((feature, idx) => (
 <button
 key={idx}
 type="button"
 className={`text-left p-6 rounded-2xl transition-all duration-300 border block w-full ${activeIndex === idx ? "opacity-100 bg-slate-800 light-theme:bg-white light-theme:border-amber-500/50 light-theme:shadow-md border-[var(--panel-border)] shadow-lg" : "opacity-40 hover:opacity-70 border-transparent"}`}
 onClick={() => setActiveIndex(idx)}
 >
 <div className="flex items-center gap-4 mb-2">
 <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-300 ${activeIndex === idx ? "bg-amber-500 text-slate-900" : "bg-slate-900 light-theme:bg-slate-50 border border-slate-700 light-theme:border-slate-200 text-amber-500 light-theme:text-amber-600"}`}>
 <feature.icon size={24} strokeWidth={1.5} />
 </div>
 <h3 className={`text-lg font-semibold transition-colors duration-300 ${activeIndex === idx ? "text-slate-50 " : "text-slate-500 "}`}>
 {feature.title}
 </h3>
 </div>
 
 <AnimatePresence>
 {activeIndex === idx && (
 <motion.div
 initial={{ height: 0, opacity: 0 }}
 animate={{ height: "auto", opacity: 1 }}
 exit={{ height: 0, opacity: 0 }}
 transition={{ duration: 0.4 }}
 className="overflow-hidden"
 >
 <p className="text-slate-400 text-base leading-relaxed mt-2 font-light ml-16">
 {feature.description}
 </p>
 </motion.div>
 )}
 </AnimatePresence>
 </button>
 ))}
 </div>

 {/* Right Column - Vertical Tracking Visual Stage (Full Bleed & No Crop) */}
 <motion.div 
 animate={{ y: activeIndex * 115 }} 
 transition={{ type: "spring", stiffness: 110, damping: 20 }}
 className="col-span-12 lg:col-span-8 xl:col-span-8 w-full h-auto rounded-3xl border border-[var(--panel-border)] bg-slate-950/80 light-theme:bg-slate-100 overflow-hidden shadow-2xl p-0 backdrop-blur-xl"
 >
 <AnimatePresence mode="wait">
 <motion.img
 key={activeIndex}
 src={features[activeIndex].image}
 alt={features[activeIndex].title}
 initial={{ opacity: 0, filter: "blur(10px)", scale: 0.95 }}
 animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
 exit={{ opacity: 0, filter: "blur(10px)", scale: 1.05 }}
 transition={{ duration: 0.5, ease: "easeInOut" }}
 className="w-full h-auto block rounded-3xl drop-shadow-2xl"
 />
 </AnimatePresence>
 </motion.div>
 </div>

 {/* Mobile Layout - Normal Flow Accordion (No scroll hijacking) */}
 <div className="md:hidden flex flex-col gap-6 max-w-7xl mx-auto px-6">
 <div className="text-center mb-8 w-full">
 <h2 className="text-3xl font-bold text-slate-50 mb-4 tracking-tight">{t("showcaseTitle")}</h2>
 <p className="text-slate-400 text-base max-w-2xl mx-auto font-light">
 {t("showcaseSubtitle")}
 </p>
 </div>

 {features.map((feature, idx) => (
 <div key={idx} className="rounded-2xl border border-[var(--panel-border)] bg-slate-800 light-theme:bg-slate-100 light-theme:border-b-slate-200/40 light-theme:bg-white overflow-hidden shadow-lg flex flex-col">
 <div 
 className="p-6 flex items-center justify-between cursor-pointer"
 onClick={() => setActiveIndex(activeIndex === idx ? -1 : idx)}
 >
 <div className="flex items-center gap-4">
 <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${activeIndex === idx ? "bg-amber-500 text-slate-900" : "bg-slate-900 light-theme:bg-white border border-slate-700 light-theme:border-slate-200 text-amber-500 light-theme:text-amber-600"}`}>
 <feature.icon size={20} strokeWidth={1.5} />
 </div>
 <h3 className={`text-lg font-bold transition-colors ${activeIndex === idx ? "text-slate-50 " : "text-slate-400 "}`}>
 {feature.title}
 </h3>
 </div>
 <ChevronRight 
 size={20} 
 className={`text-slate-500 transition-transform duration-300 ${activeIndex === idx ? "rotate-90" : ""}`}
 />
 </div>
 
 <AnimatePresence>
 {activeIndex === idx && (
 <motion.div
 initial={{ height: 0, opacity: 0 }}
 animate={{ height: "auto", opacity: 1 }}
 exit={{ height: 0, opacity: 0 }}
 transition={{ duration: 0.3 }}
 className="overflow-hidden border-t border-[var(--panel-border)]"
 >
 <div className="p-6 pt-4">
 <p className="text-slate-400 text-sm mb-6 leading-relaxed">
 {feature.description}
 </p>
 <div className="rounded-xl overflow-hidden border border-[var(--panel-border)] bg-slate-900/50 p-0 h-[300px] flex items-start justify-center">
 <img src={feature.image} alt={feature.title} className="w-full h-full object-cover object-top" />
 </div>
 </div>
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 ))}
 </div>
 </section>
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

const ThreatNode = ({ text, percentX, percentY, durX, durY, delay, theme }) => {
 return (
 <motion.div
 className={`absolute font-mono text-xs sm:text-sm tracking-wider pointer-events-none z-0 ${
 theme === 'light' 
 ? 'text-slate-500/50 font-semibold' 
 : 'text-slate-400/35 font-medium'
 }`}
 style={{ 
 left: `${percentX}%`, 
 top: `${percentY}%`
 }}
 animate={{
 x: [-120, 120, -80, 0],
 y: [-80, 100, -60, 0],
 opacity: [0.25, 0.5, 0.25]
 }}
 transition={{
 x: { duration: durX, ease: "easeInOut", repeat: Infinity, delay },
 y: { duration: durY, ease: "easeInOut", repeat: Infinity, delay: delay + 2 },
 opacity: { duration: durX * 1.2, ease: "easeInOut", repeat: Infinity, delay }
 }}
 >
 {text}
 </motion.div>
 );
};

const InteractiveCyberCanvas = ({ theme }) => {
 const canvasRef = useRef(null);
 const mouse = useRef({ x: -1000, y: -1000 });

 useEffect(() => {
 const handleMouseMove = (e) => {
 mouse.current = { x: e.clientX, y: e.clientY };
 if (canvasRef.current) {
 canvasRef.current.style.setProperty("--x", `${e.clientX}px`);
 canvasRef.current.style.setProperty("--y", `${e.clientY}px`);
 }
 };
 window.addEventListener("mousemove", handleMouseMove);
 return () => window.removeEventListener("mousemove", handleMouseMove);
 }, []);

 const spotlightColor = theme === 'light' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(245, 158, 11, 0.12)';

 return (
 <div 
 ref={canvasRef}
 className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${theme === 'light' ? 'bg-[#FAFAFA]' : 'bg-[#070913]'}`}
 style={theme === 'light' ? {
 "--x": "-1000px",
 "--y": "-1000px",
 backgroundImage: "radial-gradient(#e5e7eb 1.5px, transparent 1.5px)",
 backgroundSize: "24px 24px"
 } : {
 "--x": "-1000px",
 "--y": "-1000px"
 }}
 >
 {/* 1. Ambient Blobs (Sadece Koyu Temada) */}
 {theme === 'dark' && (
 <>
 <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] blur-[120px] rounded-full bg-amber-500/10" />
 <div className="absolute -bottom-40 -left-40 w-[800px] h-[600px] blur-[140px] rounded-full bg-indigo-600/10" />
 </>
 )}

 {/* 3. Süzülen Zafiyet Etiketleri (Floating Threat Nodes) */}
 {THREAT_NODES_DATA.map((node, i) => (
 <ThreatNode 
 key={i} 
 text={node.text} 
 percentX={node.x} 
 percentY={node.y} 
 durX={node.durX}
 durY={node.durY}
 delay={node.delay}
 theme={theme}
 />
 ))}

 {/* 2. Mouse Spotlight (İmleç Feneri) */}
 <div 
 className={`absolute inset-0 z-10 ${theme === 'light' ? 'mix-blend-multiply' : 'mix-blend-screen'}`}
 style={{
 background: `radial-gradient(450px circle at var(--x) var(--y), ${spotlightColor}, transparent 80%)`
 }}
 />
 </div>
 );
};

export default function LandingScreen({ onStart, theme, onToggleTheme, t, lang, onToggleLanguage }) {
 const [currentView, setCurrentView] = useState("landing");
 const [hiding, setHiding] = useState(false);
 const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
 const [showToast, setShowToast] = useState(false);

 const handleDocClick = (e) => {
 e.preventDefault();
 setCurrentView("docs");
 };

 function handleMouseMove(e) {
 const rect = e.currentTarget.getBoundingClientRect();
 setMousePos({
 x: e.clientX - rect.left,
 y: e.clientY - rect.top,
 });
 }

 function handleStart() {
 setHiding(true);
 setTimeout(() => {
 onStart();
 }, 400); // match transition duration
 }

 if (currentView === "docs") {
 return (
 <DocumentationScreen 
 onBack={() => setCurrentView("landing")} 
 onStart={onStart} 
 theme={theme} 
 />
 );
 }

 return (
 <div
 className={`min-h-screen w-full font-sans selection:bg-amber-500/20 transition-all duration-400 ease-in-out ${theme === 'light' ? 'bg-white text-slate-950' : 'bg-slate-900 text-slate-200'} ${
 hiding ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
 }`}
 >
 <InteractiveCyberCanvas theme={theme} />

 {/* -- Header -- */}
 <header className="sticky top-0 z-50 w-full border-b border-[var(--panel-border)] light-theme:border-slate-300 bg-slate-900/80 light-theme:bg-white/80 backdrop-blur-md">
 <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
 <div className="flex items-center gap-4">
 <img src={logoUrl} alt="SiberSeyyah Logo" className="w-20 h-20 md:w-24 md:h-24 object-contain drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]" />
 <span className="font-bold text-slate-100 tracking-wide text-2xl md:text-3xl">SiberSeyyah</span>
 </div>
 
 <div className="flex items-center gap-3 sm:gap-4">
 <button
 onClick={handleDocClick}
 className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-500/20 light-theme:border-slate-200 bg-slate-900/20 light-theme:bg-white hover:bg-slate-900/40 light-theme:hover:bg-slate-50 hover:border-amber-500/40 text-slate-100 hover:text-amber-400 light-theme:hover:text-amber-600 transition-all text-sm font-bold backdrop-blur-md light-theme:backdrop-blur-none shadow-[inset_0_0_20px_rgba(0,0,0,0.6),0_4px_12px_rgba(0,0,0,0.3)] light-theme:shadow-sm group"
 >
 <BookOpen size={16} className="group-hover:scale-110 transition-transform drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] light-theme:drop-shadow-none" />
 <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] light-theme:drop-shadow-none">{t("documentation")}</span>
 </button>
 
 <button
 className="flex items-center justify-center p-2 sm:px-3 sm:py-2 rounded-lg border border-slate-500/20 light-theme:border-slate-200 bg-slate-900/20 light-theme:bg-white hover:bg-slate-900/40 light-theme:hover:bg-slate-50 hover:border-amber-500/40 text-slate-100 hover:text-amber-400 light-theme:hover:text-amber-600 transition-all text-sm font-bold backdrop-blur-md light-theme:backdrop-blur-none shadow-[inset_0_0_20px_rgba(0,0,0,0.6),0_4px_12px_rgba(0,0,0,0.3)] light-theme:shadow-sm group"
 onClick={onToggleTheme}
 title="Temayı Değiştir"
 >
 <div key={theme} className="flex items-center justify-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] light-theme:drop-shadow-none">
 {theme === "dark" ? (
 <Sun size={18} className="theme-spin-anim group-hover:scale-110 transition-transform" />
 ) : (
 <Moon size={18} className="theme-spin-anim group-hover:scale-110 transition-transform" />
 )}
 </div>
 </button>

 <button
 className="flex items-center gap-2 p-2 sm:px-3 sm:py-2 rounded-lg border border-slate-500/20 light-theme:border-slate-200 bg-slate-900/20 light-theme:bg-white hover:bg-slate-900/40 light-theme:hover:bg-slate-50 hover:border-amber-500/40 text-slate-100 hover:text-amber-400 light-theme:hover:text-amber-600 transition-all text-sm font-bold backdrop-blur-md light-theme:backdrop-blur-none shadow-[inset_0_0_20px_rgba(0,0,0,0.6),0_4px_12px_rgba(0,0,0,0.3)] light-theme:shadow-sm group"
 onClick={onToggleLanguage}
 title="Dili Değiştir (Language)"
 >
 <Languages size={18} className="group-hover:scale-110 transition-transform drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] light-theme:drop-shadow-none" />
 <span key={lang} className="hidden sm:inline-block text-[11px] tracking-wider uppercase fade-in font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] light-theme:drop-shadow-none">{lang.toUpperCase()}</span>
 </button>

 <button
 onClick={handleStart}
 className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-slate-800 light-theme:bg-amber-500 border border-amber-500/50 light-theme:border-amber-500 hover:border-amber-500 text-amber-500 light-theme:text-white hover:bg-amber-500/10 light-theme:hover:bg-amber-600 hover:shadow-[0_0_15px_rgba(245,158,11,0.15)] light-theme:hover:shadow-lg transition-all text-sm font-bold ml-1 sm:ml-2"
 >
 <span>{t("enterLab")}</span>
 <ChevronRight size={16} />
 </button>
 </div>
 </div>
 </header>

 <main className="max-w-7xl mx-auto px-6 py-12 md:py-24">
 {/* -- Hero Section -- */}
 <motion.section 
 className="flex flex-col items-center text-center mb-24"
 variants={containerVariants}
 initial="hidden"
 whileInView="show"
 viewport={{ once: true, margin: "-50px" }}
 >
 <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--panel-border)] light-theme:border-slate-200 bg-slate-800/50 light-theme:bg-white text-xs font-medium text-slate-400 mb-8 shadow-sm">
 <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
 SiberSeyyah v1.0 — Automated DAST Platform
 </motion.div>

 <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-bold text-slate-50 tracking-tight max-w-5xl leading-tight mb-6">
 {t("heroTitleLine1")} <br className="hidden md:block" />
 <span className="text-amber-500">{t("heroTitleHighlight")}</span> {t("heroTitleLine2")}
 </motion.h1>

 <motion.p variants={itemVariants} className="text-lg md:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed font-light">
 {t("heroSubtitle")}
 </motion.p>

 <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center gap-4">
 <button
 onClick={handleStart}
 className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-800 light-theme:bg-amber-500 border border-amber-500/50 light-theme:border-amber-500 hover:border-amber-500 text-amber-500 light-theme:text-white hover:bg-amber-500/10 light-theme:hover:bg-amber-600 hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] light-theme:hover:shadow-xl transition-all font-bold"
 >
 <Play size={18} fill="currentColor" />
 <span>{t("enterLab")}</span>
 </button>
 <button 
 onClick={() => document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' })}
 className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 rounded-xl bg-transparent light-theme:bg-white border border-[var(--panel-border)] light-theme:border-slate-300 hover:bg-slate-800/80 light-theme:hover:bg-slate-50 text-slate-300 transition-all font-medium light-theme:shadow-sm"
 >
 <span>{t("technicalArchitecture")}</span>
 </button>
 </motion.div>
 </motion.section>

 {/* -- Dashboard Mockup -- */}
 <motion.section 
 className="relative mx-auto max-w-6xl w-full mb-32 group perspective"
 variants={mockupVariants}
 initial="hidden"
 whileInView="show"
 viewport={{ once: true, margin: "-100px" }}
 onMouseMove={handleMouseMove}
 >
 {/* Dynamic Spotlight Effect */}
 <div 
 className="absolute -inset-1 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
 style={{
 background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(245, 158, 11, 0.15), transparent 40%)`
 }}
 />
 
 <div 
 className="relative z-10 rounded-xl border border-[var(--panel-border)] bg-slate-900 light-theme:bg-white overflow-hidden shadow-2xl light-theme:shadow-[0_10px_40px_rgba(0,0,0,0.1)] light-theme:border-slate-200 flex flex-col transform transition-all duration-100 ease-out"
 style={{
 transform: `perspective(1200px) rotateX(${(mousePos.y - 250) / -60}deg) rotateY(${(mousePos.x - 500) / 60}deg)`
 }}
 >
 {/* macOS header */}
 <div className="h-10 border-b border-[var(--panel-border)] flex items-center px-4 gap-2 bg-slate-800 light-theme:bg-slate-100 light-theme:border-b-slate-200">
 <div className="w-3 h-3 rounded-full bg-slate-600 light-theme:bg-red-500"></div>
 <div className="w-3 h-3 rounded-full bg-slate-600 light-theme:bg-amber-500"></div>
 <div className="w-3 h-3 rounded-full bg-slate-600 light-theme:bg-green-500"></div>
 <div className="ml-auto text-xs text-slate-500 font-mono font-medium flex items-center gap-2">
 <Terminal size={14} />
 dashboard.dast
 </div>
 </div>
 
 <img src={imgDashboardCompleted} alt="SiberSeyyah Dashboard" className="w-full h-auto object-cover" />
 </div>
 </motion.section>

 {/* -- Orbital Features Layout -- */}
 <section id="architecture" className="scroll-mt-24 mb-40 max-w-5xl mx-auto relative px-6">
 {/* Subtle Orbital Path / Timeline */}
 <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[var(--panel-border)] to-transparent -translate-x-1/2 hidden md:block"></div>

 <motion.div 
 className="text-center mb-32"
 initial={{ opacity: 0, y: 20 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true, margin: "-50px" }}
 transition={{ duration: 0.7 }}
 >
 <h2 className="text-3xl md:text-5xl font-bold text-slate-50 mb-6 tracking-tight">{t("archTitle")}</h2>
 <p className="text-slate-400 text-lg max-w-2xl mx-auto font-light">{t("archSubtitle")}</p>
 </motion.div>
 
 <div className="flex flex-col gap-32 relative z-10">
 {/* Feature 1 - Left */}
 <motion.div 
 variants={orbitalLeft} 
 initial="hidden"
 whileInView="show"
 viewport={{ once: true, margin: "-100px" }}
 className="flex flex-col md:flex-row items-center gap-10 md:w-3/4 mr-auto text-center md:text-left group"
 >
 <div className="w-24 h-24 rounded-full bg-slate-900 light-theme:bg-white shadow-[0_0_40px_rgba(234,88,12,0.15)] light-theme:shadow-lg group-hover:shadow-[0_0_60px_rgba(234,88,12,0.25)] light-theme:group-hover:shadow-xl flex items-center justify-center text-amber-500 light-theme:text-amber-600 shrink-0 border border-amber-500/20 light-theme:border-amber-500/30 transition-shadow duration-500">
 <Target size={36} strokeWidth={1.5} />
 </div>
 <div>
 <h3 className="text-2xl font-bold text-slate-50 mb-3 group-hover:text-amber-500 transition-colors">{t("feat1Title")}</h3>
 <p className="text-slate-400 text-base leading-relaxed font-light">
 {t("feat1Desc")}
 </p>
 </div>
 </motion.div>
 
 {/* Feature 2 - Right */}
 <motion.div 
 variants={orbitalRight} 
 initial="hidden"
 whileInView="show"
 viewport={{ once: true, margin: "-100px" }}
 className="flex flex-col md:flex-row-reverse items-center gap-10 md:w-3/4 ml-auto text-center md:text-right group"
 >
 <div className="w-24 h-24 rounded-full bg-slate-900 light-theme:bg-white shadow-[0_0_40px_rgba(234,88,12,0.15)] light-theme:shadow-lg group-hover:shadow-[0_0_60px_rgba(234,88,12,0.25)] light-theme:group-hover:shadow-xl flex items-center justify-center text-amber-500 light-theme:text-amber-600 shrink-0 border border-amber-500/20 light-theme:border-amber-500/30 transition-shadow duration-500">
 <Terminal size={36} strokeWidth={1.5} />
 </div>
 <div>
 <h3 className="text-2xl font-bold text-slate-50 mb-3 group-hover:text-amber-500 transition-colors">{t("feat2Title")}</h3>
 <p className="text-slate-400 text-base leading-relaxed font-light">
 {t("feat2Desc")}
 </p>
 </div>
 </motion.div>
 
 {/* Feature 3 - Left */}
 <motion.div 
 variants={orbitalLeft} 
 initial="hidden"
 whileInView="show"
 viewport={{ once: true, margin: "-100px" }}
 className="flex flex-col md:flex-row items-center gap-10 md:w-3/4 mr-auto text-center md:text-left group"
 >
 <div className="w-24 h-24 rounded-full bg-slate-900 light-theme:bg-white shadow-[0_0_40px_rgba(234,88,12,0.15)] light-theme:shadow-lg group-hover:shadow-[0_0_60px_rgba(234,88,12,0.25)] light-theme:group-hover:shadow-xl flex items-center justify-center text-amber-500 light-theme:text-amber-600 shrink-0 border border-amber-500/20 light-theme:border-amber-500/30 transition-shadow duration-500">
 <Network size={36} strokeWidth={1.5} />
 </div>
 <div>
 <h3 className="text-2xl font-bold text-slate-50 mb-3 group-hover:text-amber-500 transition-colors">{t("feat3Title")}</h3>
 <p className="text-slate-400 text-base leading-relaxed font-light">
 {t("feat3Desc")}
 </p>
 </div>
 </motion.div>
 
 {/* Feature 4 - Right */}
 <motion.div 
 variants={orbitalRight} 
 initial="hidden"
 whileInView="show"
 viewport={{ once: true, margin: "-100px" }}
 className="flex flex-col md:flex-row-reverse items-center gap-10 md:w-3/4 ml-auto text-center md:text-right group"
 >
 <div className="w-24 h-24 rounded-full bg-slate-900 light-theme:bg-white shadow-[0_0_40px_rgba(234,88,12,0.15)] light-theme:shadow-lg group-hover:shadow-[0_0_60px_rgba(234,88,12,0.25)] light-theme:group-hover:shadow-xl flex items-center justify-center text-amber-500 light-theme:text-amber-600 shrink-0 border border-amber-500/20 light-theme:border-amber-500/30 transition-shadow duration-500">
 <FileText size={36} strokeWidth={1.5} />
 </div>
 <div>
 <h3 className="text-2xl font-bold text-slate-50 mb-3 group-hover:text-amber-500 transition-colors">{t("feat4Title")}</h3>
 <p className="text-slate-400 text-base leading-relaxed font-light">
 {t("feat4Desc")}
 </p>
 </div>
 </motion.div>
 </div>
 </section>

 {/* -- Two Column Feature Showcase -- */}
 <StickyFeatureShowcase t={t} />
 </main>

 {/* -- Footer -- */}
 <footer className="border-t border-[var(--panel-border)] bg-slate-900/50">
 <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
 <div className="flex items-center gap-3">
 <img src={logoUrl} alt="SiberSeyyah Logo" className="w-6 h-6 object-contain grayscale opacity-50" />
 <span className="text-sm text-slate-500">© 2026 SiberSeyyah. Tüm hakları saklıdır.</span>
 </div>
 
 <button
 onClick={handleStart}
 className="text-sm text-amber-500 hover:text-amber-400 font-medium underline-offset-4 hover:underline"
 >
 Taramayı Başlat →
 </button>
 </div>
 </footer>

 {typeof document !== "undefined" && createPortal(
 <Toast 
 visible={showToast} 
 title="Bilgi" 
 body="Dokümantasyon çok yakında aktif edilecek." 
 onClose={() => setShowToast(false)} 
 />,
 document.body
 )}
 </div>
 );
}
