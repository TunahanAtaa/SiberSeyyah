/** Loglanacak veriden şifre ve benzeri gizli değerleri maskeler (kopya döner). */

const MASK = "••••";
const SENSITIVE_KEY = /password|passwd|^pass$|pwd|parola|sifre|şifre|secret|token|csrf/i;

/**
 * @param secret Kullanıcının girdiği şifre; bu değere birebir eşit alanlar,
 *   adı ne olursa olsun maskelenir.
 */
export default function redactSecrets<T>(value: T, secret = ""): T {
  const walk = (node: unknown): unknown => {
    if (typeof node === "string") return secret && node === secret ? MASK : node;
    if (Array.isArray(node)) return node.map(walk);
    if (node && typeof node === "object") {
      return Object.fromEntries(
        Object.entries(node).map(([key, val]) => [
          key,
          typeof val === "string" && val && SENSITIVE_KEY.test(key) ? MASK : walk(val),
        ]),
      );
    }
    return node;
  };
  return walk(value) as T;
}
