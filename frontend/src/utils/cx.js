/** Koşullu sınıf adlarını birleştirir: cx("a", ok && "b") */
export default function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}
