/**
 * utils/findings.js
 * -----------------
 * Canlı "finding" mesajları ile aşama sonu toplu sonuçların birleştirilmesi.
 * Bulgular paneli ve state bu dosyadaki kimlik kuralını kullanır.
 */

import isUntested from "./isUntested.js";

/** Bir bulgunun kimliği. Farklı URL'ler (/r ve /r?q=test) ayrı bulgudur. */
export function findingKey(category, finding) {
  const target = finding.target || {};
  return JSON.stringify([
    category,
    target.url ?? null,
    target.param_name ?? null,
    target.param_source ?? null,
    finding.detection_method ?? null,
  ]);
}

/** Canlı gelen tek bulguyu ekler; aynısı zaten varsa listeyi değiştirmez. */
export function addFinding(results, category, finding) {
  // error dolu olsa da vulnerable:true geçerli bulgudur; belirleyici olan vulnerable.
  if (!finding?.vulnerable) return results;
  const key = findingKey(category, finding);
  const exists = results.some((r) => r.vulnerable && findingKey(category, r) === key);
  return exists ? results : [...results, finding];
}

/**
 * Aşama sonu toplu sonucu canlı bulgularla uzlaştırır.
 * Toplu mesaj temiz ve test edilemeyen hedefleri de içerir, bunlar aynen alınır.
 * Zaten canlı gelen bulgular tekrar eklenmez; toplu mesajda olmayan canlı bulgu
 * da kaybolmaz.
 */
export function mergeBatch(live, category, batch) {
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

const METHOD_KEYS = {
  error_based: "methodErrorBased",
  boolean_based: "methodBooleanBased",
  union_based: "methodUnionBased",
  auth_bypass: "methodAuthBypass",
  dom_execution: "methodDomExecution",
  dom_execution_reflected: "methodDomReflected",
  dom_execution_stored: "methodDomStored",
};

export function getMethodLabel(method, t) {
  if (!method) return t("unknown");
  return METHOD_KEYS[method] ? t(METHOD_KEYS[method]) : method;
}

/** Yönteme özel metin ("reason" / "meaning"); tanınmayan yöntemde genel metin. */
export function getMethodText(kind, method, t) {
  return t(`${kind}_${METHOD_KEYS[method] ? method : "unknown"}`);
}

/** Sorgu ve hash dahildir: /r ile /r?q=test ayrı bulgudur, ayırt edilebilmeli. */
export function getTargetPath(url) {
  try {
    const { pathname, search, hash } = new URL(url);
    return pathname + search + hash;
  } catch {
    return url;
  }
}

/** Listede ve sayaçlarda kullanılan sıra. "untested" bir severity değildir. */
export const LEVELS = ["critical", "high", "medium", "low", "info", "unclassified", "untested"];

function getLevel(result) {
  if (!result.vulnerable) return "untested";
  return LEVELS.includes(result.severity) ? result.severity : "unclassified";
}

/** Sonuçlardan liste satırları üretir: bulgular + test edilemeyenler, önem sırasıyla. */
export function buildFindingItems(sqliResults, xssResults) {
  const toItems = (results, category) =>
    results
      .map((result, index) => ({
        // Test edilemeyenlerin kimliği tekil olmayabilir; sıra numarası ayırır.
        id: findingKey(category, result) + (result.vulnerable ? "" : `#${index}`),
        category,
        level: getLevel(result),
        result,
      }))
      .filter(({ result }) => result.vulnerable || isUntested(result));

  return [...toItems(sqliResults, "sqli"), ...toItems(xssResults, "xss")].sort(
    (a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)
  );
}
