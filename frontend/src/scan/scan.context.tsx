/**
 * Tarama durumu sayfaların ÜSTÜNDE durur: sayfa değiştirmek veya geri tuşu
 * taramayı durdurmaz. Giriş bilgileri yalnızca bellekte tutulur.
 */

import { createContext, use, useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { openScan, type ScanConfig } from "./socket.ts";
import { IDLE_STATE, scanReducer, type ScanAction, type ScanState } from "./state.ts";

const INITIAL_CONFIG: ScanConfig = {
  targetUrl: "",
  useTor: false,
  auth: { enabled: false, login_path: "", username: "", password: "" },
};

interface ScanContextValue {
  scan: ScanState;
  config: ScanConfig;
  setConfig: (update: (prev: ScanConfig) => ScanConfig) => void;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

const ScanContext = createContext<ScanContextValue | null>(null);

export function ScanProvider({ children }: { children: ReactNode }) {
  const [scan, dispatch] = useReducer(scanReducer, IDLE_STATE);
  const [config, setConfig] = useState(INITIAL_CONFIG);
  // Her taramanın kendi numarası var: eski soketten geç gelen mesaj yenisine karışmaz
  const runRef = useRef(0);
  const stopRef = useRef<(() => void) | null>(null);

  const start = useCallback(() => {
    stopRef.current?.();
    const run = ++runRef.current;
    const guarded = (action: ScanAction) => {
      if (runRef.current === run) dispatch(action);
    };
    stopRef.current = openScan({ ...config, targetUrl: config.targetUrl.trim() }, guarded);
  }, [config]);

  const stop = useCallback(() => stopRef.current?.(), []);

  const reset = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    runRef.current++;
    dispatch({ type: "reset" });
  }, []);

  // Tarama sürerken sekme kapatılır/yenilenirse tarayıcı onay ister
  const scanning = scan.status === "scanning";
  useEffect(() => {
    if (!scanning) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [scanning]);

  const value = useMemo(() => ({ scan, config, setConfig, start, stop, reset }), [scan, config, start, stop, reset]);
  return <ScanContext value={value}>{children}</ScanContext>;
}

export function useScan(): ScanContextValue {
  const value = use(ScanContext);
  if (!value) throw new Error("useScan, ScanProvider içinde kullanılmalı");
  return value;
}
