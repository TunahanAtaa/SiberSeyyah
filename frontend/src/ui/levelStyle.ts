import type { MessageKey } from "../i18n/index.ts";
import type { Level } from "../scan/findings.ts";

/** depth: iskandil çizgisindeki derinlik; seviye yalnız renkle anlatılmaz. */
export const LEVEL_STYLE: Record<Level, { label: MessageKey; depth: number; text: string; bg: string }> = {
  critical: { label: "sevCritical", depth: 4, text: "text-critical", bg: "bg-critical" },
  high: { label: "sevHigh", depth: 3, text: "text-high", bg: "bg-high" },
  medium: { label: "sevMedium", depth: 2, text: "text-medium", bg: "bg-medium" },
  low: { label: "sevLow", depth: 1, text: "text-low", bg: "bg-low" },
  info: { label: "sevInfo", depth: 1, text: "text-info", bg: "bg-info" },
  unclassified: { label: "sevUnclassified", depth: 1, text: "text-secondary", bg: "bg-secondary" },
  untested: { label: "untestedBadge", depth: 0, text: "text-muted", bg: "bg-control" },
};
