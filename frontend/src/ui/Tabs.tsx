import type { LucideIcon } from "lucide-react";
import type { ComponentProps, KeyboardEvent } from "react";
import cx from "../lib/cx.ts";

export interface TabItem<Id extends string> {
  id: Id;
  label: string;
  icon?: LucideIcon;
  count?: number;
}

interface Props<Id extends string> {
  /** Sekme ve panel kimliklerinin ön eki; TabPanel ile aynı olmalı. */
  name: string;
  label: string;
  items: TabItem<Id>[];
  active: Id;
  onChange: (id: Id) => void;
  /** line: görünüm sekmeleri · segment: küçük seçici · bar: mobil alt çubuk */
  variant?: "line" | "segment" | "bar";
}

const LIST = {
  line: "flex h-full items-stretch gap-1",
  segment: "inline-flex rounded border border-control p-0.5",
  bar: "grid auto-cols-fr grid-flow-col border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]",
};

const TAB = {
  line: "relative gap-2 px-3 text-sm font-semibold after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:bg-action after:transition-transform after:duration-slow after:ease-out",
  segment: "h-8 rounded-sm px-3 text-sm font-semibold",
  bar: "h-14 flex-col gap-0.5 text-xs font-semibold",
};

const SELECTED = {
  line: "text-fg after:scale-x-100",
  segment: "bg-raised text-fg shadow-[inset_0_0_0_1px_rgb(var(--control))]",
  bar: "text-fg shadow-[inset_0_2px_0_rgb(var(--action))]",
};

export default function Tabs<Id extends string>({ name, label, items, active, onChange, variant = "line" }: Props<Id>) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = items.findIndex((item) => item.id === active);
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const next = items[targets[event.key] ?? -1];
    if (!next) return;
    event.preventDefault();
    onChange(next.id);
    document.getElementById(`${name}-tab-${next.id}`)?.focus();
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={LIST[variant]}>
      {items.map(({ id, label: text, icon: Icon, count }) => {
        const selected = id === active;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${name}-tab-${id}`}
            aria-selected={selected}
            aria-controls={`${name}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(id)}
            className={cx(
              "flex items-center justify-center whitespace-nowrap transition-colors -outline-offset-2",
              TAB[variant],
              selected ? SELECTED[variant] : "text-secondary after:scale-x-0 hover:text-fg",
            )}
          >
            {Icon && <Icon size={variant === "bar" ? 20 : 16} strokeWidth={1.75} aria-hidden="true" />}
            <span>
              {text}
              {count !== undefined && <span className="tabular ml-1.5 font-medium text-muted">{count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({ name, active, ...props }: { name: string; active: string } & ComponentProps<"div">) {
  return <div role="tabpanel" id={`${name}-panel`} aria-labelledby={`${name}-tab-${active}`} {...props} />;
}
