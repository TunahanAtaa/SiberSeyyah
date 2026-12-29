/**
 * components/ui/Button.jsx
 * ------------------------
 * variant: primary (kehribar, ekranın ana eylemi) | secondary | danger | ghost
 * size:    sm (32px) | md (40px) | lg (48px)
 * to:      verilirse buton görünümlü sayfa bağlantısı olur
 */

import { Link } from "react-router";
import cx from "../../utils/cx";

const VARIANTS = {
  primary: "bg-accent text-on-accent shadow-sm hover:bg-accent-hover hover:shadow",
  secondary: "border border-control bg-inset text-fg hover:bg-line",
  danger: "border border-critical text-critical hover:bg-critical/10",
  ghost: "text-secondary hover:bg-inset hover:text-fg",
};

const SIZES = {
  sm: "min-h-8 px-3 py-1 text-xs",
  md: "min-h-10 px-4 py-2 text-sm",
  lg: "min-h-12 px-6 py-3 text-base",
};

export default function Button({
  variant = "secondary",
  size = "md",
  to,
  icon: Icon,
  iconClassName,
  className,
  children,
  ...props
}) {
  const Tag = to ? Link : "button";
  return (
    <Tag
      {...(to ? { to } : { type: "button" })}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-md font-semibold",
        "transition duration-micro ease-standard active:scale-[0.97]",
        "disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {Icon && <Icon size={16} aria-hidden="true" className={cx("shrink-0", iconClassName)} />}
      {children}
    </Tag>
  );
}
