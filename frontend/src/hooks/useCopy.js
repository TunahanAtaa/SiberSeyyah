/**
 * hooks/useCopy.js
 * ----------------
 * Panoya kopyalama + kısa süreli geri bildirim.
 */

import { useCallback, useEffect, useRef, useState } from "react";

export default function useCopy() {
  const [state, setState] = useState({ status: "idle", text: null }); // idle | copied | failed
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = useCallback(async (text) => {
    let status = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      status = "failed";
    }
    setState({ status, text });
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setState({ status: "idle", text: null }), 2000);
  }, []);

  return { ...state, copy };
}
