import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router";
import cx from "../lib/cx.ts";

const VARIANTS = {
  primary: "bg-action text-on-action hover:bg-action-hover",
  secondary: "border border-control text-fg hover:border-fg hover:bg-raised",
  ghost: "text-secondary hover:bg-raised hover:text-fg",
  // Sayfadaki dolu kırmızı bulgulara aittir; "Durdur" onlarla yarışmaz
  dangerOutline: "border border-critical text-critical hover:bg-critical/10 [&>svg]:fill-current",
  danger: "bg-critical-fill text-on-critical hover:brightness-110",
};

const SIZES = {
  sm: "h-9 gap-1.5 px-3 text-sm",
  md: "h-11 gap-2 px-4 text-sm",
  lg: "h-14 gap-3 px-6 text-base",
};

const BASE =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded font-semibold transition active:translate-y-px disabled:pointer-events-none disabled:opacity-45";

interface Style {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: LucideIcon;
  children?: ReactNode;
}

function Content({ icon: Icon, children }: Pick<Style, "icon" | "children">) {
  return (
    <>
      {Icon && <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />}
      {children}
    </>
  );
}

export default function Button({
  variant = "secondary",
  size = "md",
  icon,
  className,
  children,
  ...props
}: Style & ComponentProps<"button">) {
  return (
    <button type="button" className={cx(BASE, VARIANTS[variant], SIZES[size], className)} {...props}>
      <Content icon={icon}>{children}</Content>
    </button>
  );
}

export function ButtonLink({
  variant = "secondary",
  size = "md",
  icon,
  className,
  children,
  ...props
}: Style & ComponentProps<typeof Link>) {
  return (
    <Link className={cx(BASE, VARIANTS[variant], SIZES[size], className)} {...props}>
      <Content icon={icon}>{children}</Content>
    </Link>
  );
}

/** label hem erişilebilir ad hem ipucu metnidir. */
export function IconButton({
  icon: Icon,
  label,
  className,
  ...props
}: { icon: LucideIcon; label: string } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      data-tip={label}
      className={cx(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded text-secondary transition hover:bg-raised hover:text-fg active:translate-y-px disabled:pointer-events-none disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
