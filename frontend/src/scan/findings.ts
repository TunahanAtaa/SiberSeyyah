/** Bulguların kimliği, birleştirilmesi ve listeye dönüştürülmesi. */

import type { Category, Severity, TestResult } from "./protocol.ts";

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

/** Tanınmayan yöntemde null; arayüz o durumda genel metne düşer. */
export function toMethod(method: string | null | undefined): Method | null {
  return method && method in METHOD_KEYS ? (method as Method) : null;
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
