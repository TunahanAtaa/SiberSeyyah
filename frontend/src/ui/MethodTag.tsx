import cx from "../lib/cx.ts";

/** GET dışı istekler hedefte değişiklik yapabilir; bu yüzden daha belirgindir. */
export default function MethodTag({ method }: { method: string }) {
  return (
    <span className={cx("inline-block font-mono text-xs", method === "GET" ? "text-muted" : "font-bold text-fg")}>
      {method}
    </span>
  );
}
