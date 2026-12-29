/**
 * components/ui/Tabs.jsx
 * ----------------------
 * Sekme listesi. ←/→/Home/End ile gezilir. İçerik <TabPanel> ile bağlanır.
 * variant: pill | bar (mobil alt çubuk: ikon + ad, isteğe bağlı count)
 */

import cx from "../../utils/cx";

const VARIANTS = {
  pill: {
    list: "gap-1 rounded-md bg-inset p-1",
    tab: "min-h-6 rounded-sm px-3",
    selected: "bg-accent text-on-accent",
  },
  bar: {
    list: "shrink-0 border-t border-line bg-surface",
    tab: "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 border-t-2 -outline-offset-2",
    selected: "border-accent text-accent-text",
  },
};

export default function Tabs({ id, label, tabs, active, onChange, variant = "pill" }) {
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

  const styles = VARIANTS[variant];

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className={cx("flex items-center", styles.list)}
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        const Icon = tab.icon;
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
              "text-xs font-semibold transition-colors",
              styles.tab,
              selected ? styles.selected : "border-transparent text-secondary hover:text-fg"
            )}
          >
            {Icon && <Icon size={20} aria-hidden="true" />}
            <span>
              {tab.label}
              {tab.count > 0 && <span className="font-mono"> {tab.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({ id, active, children, ...props }) {
  return (
    <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} {...props}>
      {children}
    </div>
  );
}
