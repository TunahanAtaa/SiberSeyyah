import type { Lang } from "../i18n/index.ts";

/** "31 sn", "3 dk 47 sn": saat gibi okunmaması gereken süreler için. */
export function formatSpan(ms: number, lang: Lang): string {
  const total = Math.max(1, Math.round(ms / 1000));
  const [minute, second] = lang === "tr" ? ["dk", "sn"] : ["min", "s"];
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return [minutes > 0 && `${minutes} ${minute}`, (rest > 0 || minutes === 0) && `${rest} ${second}`].filter(Boolean).join(" ");
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}
