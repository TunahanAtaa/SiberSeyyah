import type { ReactNode } from "react";
import cx from "../lib/cx.ts";

const TONES = { info: "border-control", warning: "border-medium", danger: "border-critical" };

/** Sol kenar çizgisi yalnız uyarının türünü anlatır. */
export default function Notice({ tone = "info", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <div className={cx("border-l-2 pl-4 text-sm text-fg", TONES[tone])}>{children}</div>;
}
