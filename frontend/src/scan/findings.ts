/** Bulguların kimliği, birleştirilmesi ve listeye dönüştürülmesi. */

import type { Translate } from "../i18n/index.ts";
import type { Category, ScanTarget, Severity, TestResult } from "./protocol.ts";

/** "untested" bir önem seviyesi değildir: test hata verdi, sonuç bilinmiyor. */
export type Level = Severity | "untested";

export const LEVELS: readonly Level[] = ["critical", "high", "medium", "low", "info", "unclassified", "untested"];

export interface FindingItem {
  id: string;
  category: Category;
  level: Level;
  result: TestResult;
}

export interface Results {
  sqli: TestResult[];
  xss: TestResult[];
}

/** Farklı URL'ler (/r ve /r?q=test) ayrı bulgudur. */
export function findingKey(category: Category, { target, detection_method }: TestResult): string {
  return JSON.stringify([
    category,
    target?.url ?? null,
    target?.param_name ?? null,
    target?.param_source ?? null,
    detection_method ?? null,
  ]);
}

/** Canlı gelen tek bulguyu ekler; aynısı zaten varsa listeyi değiştirmez. */
export function addFinding(results: TestResult[], category: Category, finding: TestResult): TestResult[] {
  // error dolu olsa da vulnerable:true geçerli bulgudur; belirleyici olan vulnerable.
  if (!finding?.vulnerable) return results;
  const key = findingKey(category, finding);
  const exists = results.some((r) => r.vulnerable && findingKey(category, r) === key);
  return exists ? results : [...results, finding];
}

/**
 * Aşama sonu toplu sonucu canlı bulgularla uzlaştırır: canlı gelen tekrar
 * eklenmez, toplu mesajda olmayan canlı bulgu da kaybolmaz. Temiz ve test
 * edilemeyen hedefler toplu mesajdan aynen alınır.
 */
export function mergeBatch(live: TestResult[], category: Category, batch: TestResult[]): TestResult[] {
  const findings = live.filter((r) => r.vulnerable);
  const seen = new Set(findings.map((r) => findingKey(category, r)));
  const rest = batch.filter((r) => {
    if (!r.vulnerable) return true;
    const key = findingKey(category, r);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...findings, ...rest];
}

/** Test hata verdiyse hedef "güvenli" değildir: sonuç bilinmiyor. */
export function isUntested(result: TestResult): boolean {
  return !result.vulnerable && Boolean(result.error || result.stored_check?.error);
}

export function getUntestedReason(result: TestResult): string {
  return result.error || result.stored_check?.error || "";
}

function getLevel(result: TestResult): Level {
  if (!result.vulnerable) return "untested";
  const severity = result.severity as Level;
  return severity !== "untested" && LEVELS.includes(severity) ? severity : "unclassified";
}

/** Bulgular ve test edilemeyenler, önem sırasıyla. */
export function buildFindingItems({ sqli, xss }: Results): FindingItem[] {
  const toItems = (results: TestResult[], category: Category): FindingItem[] =>
    results
      .map((result, index) => ({
        // Test edilemeyenlerin kimliği tekil olmayabilir; sıra numarası ayırır.
        id: findingKey(category, result) + (result.vulnerable ? "" : `#${index}`),
        category,
        level: getLevel(result),
        result,
      }))
      .filter(({ result }) => result.vulnerable || isUntested(result));

  return [...toItems(sqli, "sqli"), ...toItems(xss, "xss")].sort(
    (a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level),
  );
}

export interface ScanCounts {
  total: number;
  tested: number;
  vulnerable: number;
  safe: number;
  untested: number;
}

export function countResults({ sqli, xss }: Results): ScanCounts {
  const all = [...sqli, ...xss];
  const vulnerable = all.filter((r) => r.vulnerable).length;
  const untested = all.filter(isUntested).length;
  const tested = all.length - untested;
  return { total: all.length, tested, vulnerable, safe: tested - vulnerable, untested };
}

export const METHOD_KEYS = {
  error_based: "methodErrorBased",
  boolean_based: "methodBooleanBased",
  union_based: "methodUnionBased",
  auth_bypass: "methodAuthBypass",
  dom_execution: "methodDomExecution",
  dom_execution_reflected: "methodDomReflected",
  dom_execution_stored: "methodDomStored",
} as const;

export type Method = keyof typeof METHOD_KEYS;

export type Certainty = "proven" | "strong";

/**
 * Önemden ayrı bir bilgidir. Hata ve mantıksal testler yalnızca cevabın
 * değiştiğini görür; veri okunduğunu ya da kod çalıştığını göstermez.
 */
const STRONG_SIGN: ReadonlySet<Method> = new Set<Method>(["error_based", "boolean_based"]);

export function getCertainty(result: TestResult): Certainty | null {
  const method = toMethod(result.detection_method);
  if (!result.vulnerable || !method) return null;
  return STRONG_SIGN.has(method) ? "strong" : "proven";
}

/** Tanınmayan yöntemde null; arayüz o durumda genel metne düşer. */
export function toMethod(method: string | null | undefined): Method | null {
  return method && method in METHOD_KEYS ? (method as Method) : null;
}

/**
 * Listede okunacak kısa adres. Adres üzerinden XSS'te sorgu ve hash denemenin
 * kendisidir, atılır (parametre ayrıca yazılır); #/yol biçimindeki rotalar kalır.
 * Hedeften farklı bir sunucudaysa adı başa eklenir.
 */
export function getDisplayPath({ url, param_source }: ScanTarget, targetUrl: string): string {
  if (!URL.canParse(url)) return url;
  const { host, pathname, hash } = new URL(url);
  const route = hash.startsWith("#/") ? hash.split("?")[0]! : "";
  const path = param_source === "url_dom_xss" ? pathname + route : getTargetPath(url);
  const sameHost = !URL.canParse(targetUrl) || new URL(targetUrl).host === host;
  return sameHost ? path : host + path;
}

/** Adı ve kimliği olmayan alanlara motorun verdiği __field_0_1 adı okunur hale gelir. */
export function getParamLabel(name: string | undefined, t: Translate): string {
  const match = /^__field_(\d+)_(\d+)$/.exec(name ?? "");
  return match ? t("unnamedField", { form: Number(match[1]) + 1, field: Number(match[2]) + 1 }) : (name ?? "");
}

/** Sorgu ve hash dahildir: /r ile /r?q=test ayrı bulgudur, ayırt edilebilmeli. */
export function getTargetPath(url: string): string {
  try {
    const { pathname, search, hash } = new URL(url);
    return pathname + search + hash;
  } catch {
    return url;
  }
}
