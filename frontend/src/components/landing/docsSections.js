/**
 * components/landing/docsSections.js
 * ----------------------------------
 * Dokümantasyon bölümleri. id: /docs/<id> adresi; headings: sayfa içi
 * başlıklar (#kimlik → ad), "On This Page" listesi de buradan üretilir.
 */

import { Activity, Key, Layers, ShieldAlert, Terminal } from "lucide-react";

export const SECTIONS = [
  {
    id: "getting-started",
    title: "Başlangıç & Kurulum",
    icon: Terminal,
    headings: { gereksinimler: "Gereksinimler", "hizli-kurulum": "Hızlı Kurulum" },
  },
  {
    id: "playwright-engine",
    title: "Playwright & DOM Motoru",
    icon: Layers,
    headings: { "dinamik-dom-analizi": "Dinamik DOM Analizi" },
  },
  {
    id: "attack-surface",
    title: "Saldırı Yüzeyi Haritalama",
    icon: Activity,
    headings: { "kesif-nasil-ilerler": "Keşif Nasıl İlerler", "liste-ve-harita": "Liste ve Harita" },
  },
  {
    id: "vulnerability-modules",
    title: "SQLi & XSS Modülleri",
    icon: ShieldAlert,
    headings: { "tespit-yontemleri": "Tespit Yöntemleri", dogrulama: "Bulgu Doğrulama" },
  },
  {
    id: "auth-tor",
    title: "Auth & Tor Desteği",
    icon: Key,
    headings: { "otomatik-kimlik-dogrulama": "Otomatik Kimlik Doğrulama (Auto-Login)", "tor-proxy": "Tor Proxy Entegrasyonu" },
  },
];

export const DEFAULT_SECTION = SECTIONS[0].id;
