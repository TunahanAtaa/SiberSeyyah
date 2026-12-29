/**
 * utils/escapeHtml.js
 * -------------------
 * Taranan hedeften gelen güvenilmez metni HTML içeriğine/attribute'una
 * koymadan önce kaçışlar.
 */

const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "`": "&#96;",
};

export default function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"'`]/g, (ch) => HTML_ESCAPES[ch]);
}
