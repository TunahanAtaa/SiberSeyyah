import { useState, type KeyboardEvent } from "react";

/** Satırı kimliğiyle bulup odaklar; satır listede yoksa false döner. */
export function focusRow(id: string): boolean {
  const row = document.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(id)}"]`);
  row?.focus();
  return Boolean(row);
}

/**
 * Uzun listelerde klavye gezinmesi: liste tek Tab durağıdır, satırlar arasında
 * ↑/↓/Home/End ile gezilir.
 * @param preferredId Henüz gezinilmediyse Tab'ın gideceği satır
 */
export default function useRovingList(ids: string[], preferredId?: string | null) {
  const [currentId, setCurrentId] = useState<string | null>(null);
  const tabStop = [currentId, preferredId].find((id) => id != null && ids.includes(id)) ?? ids[0];

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-row-id]")];
    const index = rows.indexOf(document.activeElement as HTMLElement);
    if (index === -1) return;
    const targets: Record<string, number> = {
      ArrowDown: Math.min(index + 1, rows.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: rows.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    rows[next]?.focus();
  }

  return {
    onKeyDown,
    getRowProps: (id: string) => ({
      "data-row-id": id,
      tabIndex: id === tabStop ? 0 : -1,
      onFocus: () => setCurrentId(id),
    }),
  };
}
