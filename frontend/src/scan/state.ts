/**
 * Bir taramanın tüm durumu. Saf fonksiyon: soket ve saat dışarıdadır, bu yüzden
 * kaydedilmiş bir tarama da (landing'deki tekrar, testler) aynı koddan geçer.
 */

import { addFinding, findingKey, mergeBatch, type Results } from "./findings.ts";
import type { LogEntry } from "./logs.ts";
import type { BlockedRequest, Endpoint, ServerMessage } from "./protocol.ts";

export type ScanStatus = "idle" | "scanning" | "completed" | "stopped" | "failed" | "disconnected";
export type Phase = "crawl" | "sqli" | "xss";

/** Günlüğün kaçıncı satırında ve kaçıncı ms'de olduğu. */
export interface Moment {
  at: number;
  t: number;
}

export interface ScanState {
  status: ScanStatus;
  targetUrl: string;
  useTor: boolean;
  withAuth: boolean;
  /** Sunucuya hiç bağlanılamadıysa hata mesajı farklıdır. */
  connected: boolean;
  startedAt: number;
  duration: number;
  phase: Phase;
  phases: (Moment & { phase: Phase })[];
  pages: (Moment & { url: string })[];
  pageCount: number;
  /** null: hedefler henüz belirlenmedi. */
  targetCount: number | null;
  logs: LogEntry[];
  endpoints: Endpoint[];
  results: Results;
  foundAt: Record<string, Moment>;
  /** XSS adres denemeleri sınıra takıldıysa sınırın kendisi; kalan denemeler yapılmamıştır. */
  xssBudget: number | null;
  screenshot: string | null;
  authBlocked: BlockedRequest[];
  /** Sunucu anahtarlı bir "error" bildirdiyse kapanış "başarısız" sayılır. */
  fatalError: boolean;
}

export const IDLE_STATE: ScanState = {
  status: "idle",
  targetUrl: "",
  useTor: false,
  withAuth: false,
  connected: false,
  startedAt: 0,
  duration: 0,
  phase: "crawl",
  phases: [],
  pages: [],
  pageCount: 0,
  targetCount: null,
  logs: [],
  endpoints: [],
  results: { sqli: [], xss: [] },
  foundAt: {},
  xssBudget: null,
  screenshot: null,
  authBlocked: [],
  fatalError: false,
};

type LogInput = Omit<LogEntry, "t" | "clock">;

export type ScanAction =
  | { type: "start"; now: number; targetUrl: string; useTor: boolean; withAuth: boolean }
  | { type: "connected" }
  | { type: "log"; now: number; log: LogInput }
  | { type: "message"; now: number; message: ServerMessage }
  | { type: "end"; now: number; status: Exclude<ScanStatus, "idle" | "scanning"> }
  | { type: "reset" };

function addLog(state: ScanState, now: number, log: LogInput): ScanState {
  const clock = new Date(now).toLocaleTimeString("tr-TR", { hour12: false });
  return { ...state, logs: [...state.logs, { ...log, t: now - state.startedAt, clock }] };
}

function enterPhase(state: ScanState, now: number, phase: Phase): ScanState {
  if (state.phases.some((entry) => entry.phase === phase)) return state;
  return {
    ...state,
    phase,
    phases: [...state.phases, { phase, at: state.logs.length, t: now - state.startedAt }],
  };
}

function addPage(state: ScanState, now: number, url: string, count: number): ScanState {
  return {
    ...state,
    pageCount: Math.max(state.pageCount, count),
    pages: [...state.pages, { url, at: state.logs.length, t: now - state.startedAt }],
  };
}

function handleLogKey(state: ScanState, now: number, message: Extract<ServerMessage, { type: "log" }>): ScanState {
  switch (message.key) {
    case "page_stats":
      return state.pageCount > 0 ? state : addPage(state, now, String(message.page_url ?? state.targetUrl), 1);
    case "crawling":
      return addPage(state, now, String(message.current_url), Number(message.pages_crawled) || 0);
    case "dispatcher_started":
      return enterPhase(state, now, "sqli");
    case "xss_dispatcher_started":
      return enterPhase(state, now, "xss");
    case "xss_budget_reached":
      return { ...state, xssBudget: Number(message.limit) || 0 };
    default:
      return state;
  }
}

function omitType<T extends { type: string }>(message: T): Omit<T, "type"> {
  const copy: Partial<T> = { ...message };
  delete copy.type;
  return copy as Omit<T, "type">;
}

function handleMessage(state: ScanState, now: number, message: ServerMessage): ScanState {
  switch (message.type) {
    case "log": {
      const log = omitType(message);
      if (log.key) return addLog(handleLogKey(state, now, message), now, log);
      return log.message ? addLog(state, now, { raw: `[SUNUCU] ${log.message}` }) : state;
    }
    case "error": {
      const log = omitType(message);
      if (log.key) return { ...addLog(state, now, { ...log, isError: true }), fatalError: true };
      return log.message ? addLog(state, now, { raw: `[HATA] ${log.message}`, isError: true }) : state;
    }
    case "injection_targets": {
      const count = message.data?.length ?? 0;
      return addLog({ ...state, targetCount: count }, now, { key: "injection_targets", count });
    }
    case "endpoints":
      return message.data ? { ...state, endpoints: message.data } : state;
    case "screenshot":
      return { ...state, screenshot: `data:image/jpeg;base64,${message.data}` };
    case "auth_blocked":
      return { ...state, authBlocked: message.data ?? [] };
    case "sqli_results":
    case "xss_results": {
      const category = message.type === "sqli_results" ? "sqli" : "xss";
      const merged = mergeBatch(state.results[category], category, message.data ?? []);
      return { ...state, results: { ...state.results, [category]: merged } };
    }
    case "finding": {
      const { category, data } = message;
      if (category !== "sqli" && category !== "xss") return state;
      const id = findingKey(category, data);
      return {
        ...state,
        results: { ...state.results, [category]: addFinding(state.results[category], category, data) },
        foundAt: state.foundAt[id]
          ? state.foundAt
          : { ...state.foundAt, [id]: { at: state.logs.length, t: now - state.startedAt } },
      };
    }
    case "status":
      return state; // Taramanın bitişini soket katmanı "end" ile bildirir
    default:
      return addLog(state, now, { raw: `[WS] ${JSON.stringify(message)}` });
  }
}

export function scanReducer(state: ScanState, action: ScanAction): ScanState {
  switch (action.type) {
    case "start":
      return enterPhase(
        {
          ...IDLE_STATE,
          status: "scanning",
          startedAt: action.now,
          targetUrl: action.targetUrl,
          useTor: action.useTor,
          withAuth: action.withAuth,
        },
        action.now,
        "crawl",
      );
    case "connected":
      return { ...state, connected: true };
    case "log":
      return addLog(state, action.now, action.log);
    case "message":
      return handleMessage(state, action.now, action.message);
    case "end":
      if (state.status !== "scanning") return state;
      return { ...state, status: action.status, duration: action.now - state.startedAt };
    case "reset":
      return IDLE_STATE;
  }
}
