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

/** Arayüzün kendi adresi hedef olamaz; localhost ile 127.0.0.1 aynı yerdir. */
export function isOwnAddress(raw: string, own: string): boolean {
  if (!URL.canParse(raw.trim()) || !URL.canParse(own)) return false;
  const [target, self] = [new URL(raw.trim()), new URL(own)];
  if (target.port !== self.port || target.protocol !== self.protocol) return false;
  return target.hostname === self.hostname || (isLocalTarget(raw) && isLocalTarget(own));
}

export function getHost(raw: string): string {
  try {
    return new URL(raw.trim()).host;
  } catch {
    return raw;
  }
}
