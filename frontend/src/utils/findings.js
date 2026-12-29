/**
 * utils/findings.js
 * -----------------
 * Canlı "finding" mesajları ile aşama sonu toplu sonuçların birleştirilmesi.
 * Bulgular paneli ve state bu dosyadaki kimlik kuralını kullanır.
 */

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
