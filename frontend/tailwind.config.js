// Renk değerleri src/index.css içindedir; burada yalnızca adlandırılır.
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // extend DEĞİL: varsayılan palet/ölçek bilinçli olarak kapalı.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      bg: token("bg"),
      surface: token("surface"),
      inset: token("inset"),
      fg: token("text"),
      secondary: token("secondary"),
      muted: token("muted"),
      line: token("border"),
      control: token("border-control"),
      accent: {
        DEFAULT: token("accent"),
        hover: token("accent-hover"),
        text: token("accent-text"),
      },
      "on-accent": token("on-accent"),
      success: token("success"),
      critical: {
        DEFAULT: token("critical"),
        fill: token("critical-fill"),
      },
      high: token("high"),
      medium: token("medium"),
      low: token("low"),
      info: token("info"),
    },
    // 12 / 14 / 16 / 20 / 28, tanıtım başlığı 48
    fontSize: {
      xs: ["12px", "16px"],
      sm: ["14px", "20px"],
      base: ["16px", "24px"],
      lg: ["20px", "28px"],
      xl: ["28px", "36px"],
      "2xl": ["48px", "56px"],
    },
    // 4 rozet, 8 kontrol, 12 panel, tam: anahtar/nokta
    borderRadius: {
      none: "0",
      sm: "4px",
      md: "8px",
      lg: "12px",
      full: "9999px",
    },
    extend: {
      // Inter: arayüz. JetBrains Mono: yalnız URL, parametre, kanıt, log, sayı.
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      // Hareket token'ları — motion.js ile aynı değerler.
      transitionDuration: {
        micro: "130ms",
        base: "220ms",
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(0.4, 0, 0.2, 1)",
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      boxShadow: {
        panel: "0 1px 2px rgb(0 0 0 / 0.16), 0 10px 28px -20px rgb(0 0 0 / 0.55)",
      },
      animation: {
        "scan-line": "scan 2.5s linear infinite",
        "fade-in": "fade-in 150ms ease-out",
        "fade-up": "fade-up 220ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "pulse-soft": "pulse-soft 1.8s ease-in-out infinite",
        pop: "pop 220ms cubic-bezier(0.16, 1, 0.3, 1)",
        shimmer: "shimmer 1.4s ease-in-out infinite",
      },
      keyframes: {
        scan: {
          "0%": { top: "-5%" },
          "100%": { top: "105%" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "none" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.55", transform: "scale(0.82)" },
        },
        pop: {
          "0%": { transform: "scale(1)" },
          "45%": { transform: "scale(1.22)" },
          "100%": { transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
    },
  },
  plugins: [],
};
