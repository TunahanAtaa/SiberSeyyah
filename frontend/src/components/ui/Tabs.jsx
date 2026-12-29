/**
 * components/ui/Tabs.jsx
 * ----------------------
 * Sekme listesi. ←/→/Home/End ile gezilir. İçerik <TabPanel> ile bağlanır.
 */

import cx from "../../utils/cx";

export default function Tabs({ id, label, tabs, active, onChange }) {
  function handleKeyDown(e) {
    const index = tabs.findIndex((tab) => tab.id === active);
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onChange(tabs[next].id);
    document.getElementById(`${id}-tab-${tabs[next].id}`)?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="flex items-center gap-1 rounded-md bg-inset p-1"
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            id={`${id}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${id}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cx(
              "min-h-6 rounded-sm px-3 text-xs font-semibold transition-colors",
              selected ? "bg-accent text-on-accent" : "text-secondary hover:text-fg"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({ id, active, className, children }) {
  return (
    <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className={className}>
      {children}
    </div>
  );
}
