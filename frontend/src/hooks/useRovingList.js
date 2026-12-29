/**
 * hooks/useRovingList.js
 * ----------------------
 * Uzun listelerde klavye gezinmesi: liste tek Tab durağıdır, satırlar arasında
 * ↑/↓/Home/End ile gezilir.
 */

import { useState } from "react";

/** Satırı kimliğiyle bulup odaklar; satır listede yoksa false döner. */
export function focusRow(id) {
  const row = [...document.querySelectorAll("[data-row-id]")].find((el) => el.dataset.rowId === id);
  row?.focus();
  return Boolean(row);
}

/**
 * @param {string[]} ids - Görünen satırların kimlikleri, sırayla
 * @param {string} [preferredId] - Henüz gezinilmediyse Tab'ın gideceği satır
 */
export default function useRovingList(ids, preferredId) {
  const [currentId, setCurrentId] = useState(null);
  const tabStop = [currentId, preferredId].find((id) => ids.includes(id)) ?? ids[0];

  function onKeyDown(e) {
    const rows = [...e.currentTarget.querySelectorAll("[data-row-id]")];
    const index = rows.indexOf(document.activeElement);
    if (index === -1) return;
    const next = {
      ArrowDown: Math.min(index + 1, rows.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: rows.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    rows[next].focus();
  }

  return {
    onKeyDown, // <ul> öğesine verilir
    getRowProps: (id) => ({
      "data-row-id": id,
      tabIndex: id === tabStop ? 0 : -1,
      onFocus: () => setCurrentId(id),
    }),
  };
}
