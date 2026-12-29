/**
 * components/ui/Toast.jsx
 * -----------------------
 * Bildirim kartı ve sabit sağ alt yığın (mobilde alt sekmelerin üstünde). Ekran okuyucu duyurusunu ScanAnnouncer yapar.
 * tone: success | danger | notice
 */

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCheck, Info, X } from "lucide-react";
import cx from "../../utils/cx";
import IconButton from "./IconButton";

const TONES = {
  success: { icon: CheckCheck, className: "text-success" },
  danger: { icon: AlertTriangle, className: "text-critical" },
  notice: { icon: Info, className: "text-accent-text" },
};

const HIDDEN = { opacity: 0, x: 80, y: 24, scale: 0.95 };
const SPRING = { type: "spring", damping: 24, stiffness: 280, mass: 0.75 };

/** Çocuklar koşullu <Toast key="…"> olmalıdır; giriş/çıkış animasyonunu yığın yönetir. */
export function ToastStack({ children }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-3 bottom-20 z-50 flex flex-col items-end gap-3 lg:inset-x-auto lg:bottom-6 lg:right-6"
    >
      <AnimatePresence mode="popLayout">{children}</AnimatePresence>
    </div>
  );
}

export default function Toast({ ref, tone = "success", title, body, action, onClose, closeLabel }) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <motion.div
      ref={ref}
      layout
      initial={HIDDEN}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={HIDDEN}
      transition={{ ...SPRING, layout: SPRING }}
      className="pointer-events-auto flex w-96 max-w-full items-start gap-3 rounded-lg border border-line bg-surface p-4 shadow-xl"
    >
      <Icon size={20} aria-hidden="true" className={cx("shrink-0", className)} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-fg">{title}</p>
        <div className="mt-1 text-sm text-secondary">{body}</div>
        {action && <div className="mt-3 flex justify-end">{action}</div>}
      </div>
      <IconButton icon={X} size="sm" label={closeLabel} onClick={onClose} className="-mr-2 -mt-2" />
    </motion.div>
  );
}
