/**
 * components/layout/SettingsDrawer.jsx
 * ------------------------------------
 * Tarama ayarları çekmecesi: Tor ve kimlikli tarama.
 */

import { useId } from "react";
import { Key, Shield } from "lucide-react";
import Dialog from "../ui/Dialog";
import Switch from "../ui/Switch";

function Field({ label, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-secondary">{label}</label>
      <input id={id} className="field h-10" {...props} />
    </div>
  );
}

function SettingSwitch({ icon: Icon, label, ...props }) {
  return (
    <Switch label={label} className="w-full justify-between" {...props}>
      <span className="flex items-center gap-2 text-sm font-semibold text-fg">
        <Icon size={16} aria-hidden="true" className="text-secondary" />
        {label}
      </span>
    </Switch>
  );
}

export default function SettingsDrawer({
  open,
  onClose,
  disabled,
  torEnabled,
  onTorChange,
  authConfig,
  setAuthConfig,
  t,
}) {
  const fieldProps = (name) => ({
    name,
    value: authConfig[name],
    onChange: (e) => setAuthConfig((prev) => ({ ...prev, [name]: e.target.value })),
    disabled,
  });

  return (
    <Dialog open={open} onClose={onClose} title={t("settings")} closeLabel={t("close")} variant="drawer">
      <div className="flex flex-col gap-6">
        {disabled && <p className="text-sm text-secondary">{t("settingsLocked")}</p>}

        <section className="flex flex-col gap-2">
          <SettingSwitch icon={Shield} label={t("torModeBtn")} checked={torEnabled} onChange={onTorChange} disabled={disabled} />
          <p className="text-xs text-muted">{t("torDescription")}</p>
        </section>

        <section className="flex flex-col gap-3 border-t border-line pt-6">
          <SettingSwitch
            icon={Key}
            label={t("authSwitchLabel")}
            checked={authConfig.enabled}
            onChange={(enabled) => setAuthConfig((prev) => ({ ...prev, enabled }))}
            disabled={disabled}
          />
          <p className="text-xs text-muted">{t("authToggleHint")}</p>
          {authConfig.enabled && (
            <>
              <Field label={t("authLoginPath")} type="text" placeholder="/login" {...fieldProps("login_path")} />
              <Field label={t("authUsername")} type="text" autoComplete="off" {...fieldProps("username")} />
              <Field label={t("authPassword")} type="password" autoComplete="off" {...fieldProps("password")} />
              <p className="text-xs text-muted">{t("authPrivacyNote")}</p>
            </>
          )}
        </section>
      </div>
    </Dialog>
  );
}
