import { useCallback, useEffect, useRef, useState } from "react";

export type CopyStatus = "idle" | "copied" | "failed";

/** Panoya kopyalama ve kısa süreli geri bildirim. */
export default function useCopy() {
  const [state, setState] = useState<{ status: CopyStatus; text: string | null }>({ status: "idle", text: null });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    let status: CopyStatus = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      status = "failed";
    }
    setState({ status, text });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState({ status: "idle", text: null }), 2000);
  }, []);

  return { ...state, copy };
}
