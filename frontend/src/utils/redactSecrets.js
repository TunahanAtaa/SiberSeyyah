/**
 * utils/redactSecrets.js
 * ----------------------
 * Loglanacak veriden şifre ve benzeri gizli değerleri maskeler.
 * Orijinal nesneyi değiştirmez; maskelenmiş bir kopya döner.
 */

const MASK = "••••";
const SENSITIVE_KEY = /password|passwd|^pass$|pwd|parola|sifre|şifre|secret|token|csrf/i;

/**
 * @param {*} value - Loglanacak veri
 * @param {string} [secret] - Kullanıcının girdiği şifre; bu değere birebir eşit
 *   alanlar, adı ne olursa olsun maskelenir.
 */
export default function redactSecrets(value, secret = "") {
  if (typeof value === "string") {
    return secret && value === secret ? MASK : value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSecrets(item, secret));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [
        key,
        typeof val === "string" && val && SENSITIVE_KEY.test(key)
          ? MASK
          : redactSecrets(val, secret),
      ])
    );
  }
  return value;
}
