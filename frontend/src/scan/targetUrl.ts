/** Hedef doğrulaması; backend'deki HttpUrl kuralıyla uyumlu. */
export function isValidTargetUrl(raw: string): boolean {
  const value = raw.trim();
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}

export function isLocalTarget(raw: string): boolean {
  try {
    const { hostname } = new URL(raw.trim());
    return hostname === "localhost" || hostname === "[::1]" || hostname.startsWith("127.");
  } catch {
    return false;
  }
}

export function getHost(raw: string): string {
  try {
    return new URL(raw.trim()).host;
  } catch {
    return raw;
  }
}
