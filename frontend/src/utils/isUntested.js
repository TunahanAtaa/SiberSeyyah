/**
 * utils/isUntested.js
 * -------------------
 * Test hata verdiyse hedef "güvenli" değildir: sonuç bilinmiyor.
 * Bulgular paneli ve rapor aynı kuralı kullanır.
 */

export default function isUntested(result) {
  return !result.vulnerable && Boolean(result.error || result.stored_check?.error);
}
