/**
 * utils/targetUrl.js
 * ------------------
 * Tarama hedefi doğrulaması (backend'deki HttpUrl kuralıyla uyumlu).
 */

export function isValidTargetUrl(raw) {
  const value = (raw || "").trim();
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}
