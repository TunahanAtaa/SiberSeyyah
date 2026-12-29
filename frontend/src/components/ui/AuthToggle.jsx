/**
 * components/ui/AuthToggle.jsx
 * ----------------------------
 * Kimlikli tarama: anahtar butonu formu açar, yanındaki anahtar özelliği
 * açıp kapatır.
 */

import { useEffect, useId, useRef, useState } from "react";
import { Key } from "lucide-react";
import cx from "../../utils/cx";
import IconButton from "./IconButton";
import Switch from "./Switch";

function Field({ label, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-secondary">{label}</label>
      <input id={id} className="field h-8" {...props} />
    </div>
  );
}

export default function AuthToggle({ authConfig, setAuthConfig, disabled, t }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const enabled = Boolean(authConfig?.enabled);

  // Dışarıya tıklanınca formu kapat
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAuthConfig((prev) => ({ ...prev, [name]: value }));
  };

  const fieldProps = (name) => ({
    name,
    value: authConfig?.[name] || "",
    onChange: handleChange,
    disabled,
  });

  return (
    <div
      ref={containerRef}
      className="relative flex shrink-0 items-center"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <IconButton
        icon={Key}
        size="sm"
        label={t("authSettings")}
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cx(enabled && "text-accent-text")}
      />
      <Switch
        checked={enabled}
        disabled={disabled}
        label={t("authSwitch")}
        className="px-1"
        onChange={(next) => {
          setAuthConfig((prev) => ({ ...prev, enabled: next }));
          setOpen(next);
        }}
      />

      {open && (
        <div className="absolute left-1/2 top-[calc(100%+8px)] z-50 flex w-72 -translate-x-1/2 animate-fade-in flex-col gap-3 rounded-lg border border-line bg-surface p-4 shadow-xl md:left-auto md:right-0 md:translate-x-0">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
            <Key size={16} aria-hidden="true" className="text-accent-text" /> {t("authTitle")}
          </h3>
          <Field label={t("authLoginPath")} type="text" placeholder="/login" {...fieldProps("login_path")} />
          <Field label={t("authUsername")} type="text" autoComplete="off" {...fieldProps("username")} />
          <Field label={t("authPassword")} type="password" autoComplete="off" {...fieldProps("password")} />
          <p className="text-xs text-muted">{t("authPrivacyNote")}</p>
          <p className="text-xs text-muted">{t("authToggleHint")}</p>
        </div>
      )}
    </div>
  );
}
