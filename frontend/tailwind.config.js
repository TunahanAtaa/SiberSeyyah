// Renk değerleri src/styles/tokens.css içindedir; burada yalnızca adlandırılır.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // extend DEĞİL: varsayılan palet ve ölçek bilinçli olarak kapalı.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      bg: token("bg"),
      surface: token("surface"),
      raised: token("raised"),
      deep: token("deep"),
      fg: token("fg"),
      secondary: token("secondary"),
      muted: token("muted"),
      line: token("line"),
      control: token("control"),
      action: { DEFAULT: token("action"), hover: token("action-hover") },
      "on-action": token("on-action"),
      clean: token("clean"),
      critical: { DEFAULT: token("critical"), fill: token("critical-fill") },
      "on-critical": token("on-critical"),
      high: token("high"),
      medium: token("medium"),
      low: token("low"),
      info: token("info"),
    },
    fontSize: {
      xs: ["12px", "18px"],
      sm: ["14px", "21px"],
      base: ["16px", "26px"],
      lg: ["19px", "28px"],
      xl: ["25px", "31px"],
      "2xl": ["clamp(28px, 3.4vw, 42px)", "1.12"],
      hero: ["clamp(36px, 5vw, 70px)", "1.06"],
    },
    borderRadius: { none: "0", sm: "3px", DEFAULT: "6px", full: "9999px" },
    screens: { sm: "560px", md: "768px", lg: "1024px", xl: "1280px" },
    extend: {
      fontFamily: {
        sans: ["Archivo Variable", "Archivo", "system-ui", "sans-serif"],
        mono: ["Martian Mono Variable", "ui-monospace", "Consolas", "monospace"],
      },
      transitionDuration: { DEFAULT: "140ms", slow: "260ms" },
      transitionTimingFunction: { DEFAULT: "cubic-bezier(0.3, 0, 0.1, 1)", out: "cubic-bezier(0.16, 1, 0.3, 1)" },
      animation: {
        enter: "enter 260ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "row-in": "row-in 320ms cubic-bezier(0.16, 1, 0.3, 1) both",
        sound: "sound 420ms cubic-bezier(0.16, 1, 0.3, 1) both",
        ping: "ping-ring 1.8s cubic-bezier(0.16, 1, 0.3, 1) infinite",
      },
      keyframes: {
        enter: { from: { opacity: "0", transform: "translateY(8px)" } },
        "row-in": { from: { gridTemplateRows: "0fr", opacity: "0" }, to: { gridTemplateRows: "1fr", opacity: "1" } },
        sound: { from: { transform: "scaleY(0)" } },
        "ping-ring": { from: { transform: "scale(1)", opacity: "0.7" }, to: { transform: "scale(2.6)", opacity: "0" } },
      },
    },
  },
  plugins: [],
};
