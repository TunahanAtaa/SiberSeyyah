/**
 * Backend ile konuşulan WebSocket sözleşmesi (backend/routers/ws_scan.py,
 * backend/core/scanner.py). Alan adları burada değil orada belirlenir.
 */

export type Category = "sqli" | "xss";
export type Severity = "critical" | "high" | "medium" | "low" | "info" | "unclassified";

export interface AuthConfig {
  enabled: boolean;
  login_path: string;
  username: string;
  password: string;
}

export interface StartScanRequest {
  action: "start_scan";
  url: string;
  use_tor: boolean;
  auth?: AuthConfig;
}

export interface ScanTarget {
  url: string;
  method?: string;
  param_name?: string;
  param_source?: string;
  action_url?: string;
  http_method?: string;
}

export interface TestResult {
  target: ScanTarget;
  vulnerable: boolean;
  detection_method?: string | null;
  evidence?: string | null;
  severity?: string | null;
  error?: string | null;
  stored_check?: { error?: string | null } | null;
}

export interface Endpoint {
  method: string;
  url: string;
}

export interface BlockedRequest extends Endpoint {
  status: number;
}

/** "key" taşıyan log/durum/hata mesajları çeviri dosyasındaki şablonla yazılır. */
interface Keyed {
  key?: string;
  message?: string;
  [field: string]: unknown;
}

export type ServerMessage =
  | ({ type: "log" } & Keyed)
  | ({ type: "error" } & Keyed)
  | { type: "status"; key: string }
  | { type: "endpoints"; data?: Endpoint[] }
  | { type: "injection_targets"; data?: ScanTarget[] }
  | { type: "screenshot"; data: string }
  | { type: "auth_blocked"; data?: BlockedRequest[] }
  | { type: "sqli_results"; data?: TestResult[] }
  | { type: "xss_results"; data?: TestResult[] }
  | { type: "finding"; category: Category; data: TestResult };
