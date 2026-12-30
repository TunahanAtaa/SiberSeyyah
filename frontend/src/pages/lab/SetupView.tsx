/** Tarama öncesi: hedef, giriş ve bağlantı ayarları. Hiçbir istek göndermez. */

import { Eye, EyeOff, Play } from "lucide-react";
import { useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import type { MessageKey } from "../../i18n/index.ts";
import type { AuthConfig } from "../../scan/protocol.ts";
import { useScan } from "../../scan/scan.context.tsx";
import { IS_DEMO, REPO_URL } from "../../scan/socket.ts";
import { getHost, isLocalTarget, isOwnAddress, isValidTargetUrl } from "../../scan/targetUrl.ts";
import Button, { IconButton } from "../../ui/Button.tsx";
import Notice from "../../ui/Notice.tsx";
import Switch from "../../ui/Switch.tsx";

const QUICK_TARGETS = ["http://localhost:3000/", "http://localhost:5173/"].filter((url) => !isOwnAddress(url, location.origin));
const PLAN: MessageKey[] = ["planCrawl", "planSqli", "planXss"];

function Field({ label, hint, action, ...props }: { label: string; hint?: string; action?: ReactNode } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <input
          id={id}
          className="field"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={hint && `${id}-hint`}
          {...props}
        />
        {action && <div className="absolute right-0 top-0">{action}</div>}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export default function SetupView() {
  const { t } = usePreferences();
  const { config, setConfig, start } = useScan();
  const { targetUrl, useTor, auth } = config;
  const [error, setError] = useState<MessageKey | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const urlRef = useRef<HTMLInputElement>(null);
  const urlId = useId();

  function setTarget(url: string) {
    setError(null);
    setConfig((prev) => ({ ...prev, targetUrl: url }));
  }

  function setAuth(patch: Partial<AuthConfig>) {
    setConfig((prev) => ({ ...prev, auth: { ...prev.auth, ...patch } }));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const problem = !targetUrl.trim()
      ? "targetRequired"
      : !isValidTargetUrl(targetUrl)
        ? "targetInvalid"
        : isOwnAddress(targetUrl, location.origin) ? "targetSelf" : null;
    if (problem) {
      setError(problem);
      urlRef.current?.focus();
      return;
    }
    start();
  }

  return (
    <main id="content" tabIndex={-1} className="outline-none min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto grid grid-cols-1 max-w-[1120px] animate-enter gap-x-20 gap-y-12 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-16">
        <form onSubmit={onSubmit} noValidate>
          <h1 className="type-wide text-2xl font-bold">{t("setupTitle")}</h1>
          <p className="mt-3 max-w-xl text-base text-secondary">{t("setupLead")}</p>
          {IS_DEMO && (
            <div className="mt-6 max-w-xl">
              <Notice>
                {t("demoNote")}{" "}
                <a href={REPO_URL} className="font-semibold underline decoration-control underline-offset-4 hover:decoration-fg">{t("demoRepo")}</a>
              </Notice>
            </div>
          )}

          <div className="mt-10">
            <label htmlFor={urlId} className="mb-1.5 block text-sm font-semibold">{t("targetLabel")}</label>
            <input
              ref={urlRef}
              id={urlId}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              className="field h-14 font-mono"
              placeholder={t("targetPlaceholder")}
              value={targetUrl}
              onChange={(event) => setTarget(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${urlId}-error` : undefined}
            />
            {error && <p id={`${urlId}-error`} role="alert" className="mt-1.5 text-sm font-semibold text-critical">{t(error)}</p>}
            <div role="group" aria-label={t("quickTargets")} className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
              <span aria-hidden="true">{t("quickTargets")}</span>
              {QUICK_TARGETS.map((url) => (
                <Button key={url} size="sm" className="font-mono text-xs font-medium" onClick={() => setTarget(url)}>
                  {getHost(url)}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <Switch checked={auth.enabled} onChange={(enabled) => setAuth({ enabled })} label={t("authLabel")} hint={t("authHint")} />
            <div className="collapsible" data-open={auth.enabled}>
              {/* Negatif boşluk: overflow gizliyken odak halkası kesilmesin */}
              <div className="-mx-1 px-1">
                <div className="grid grid-cols-1 gap-5 pb-1 pt-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field
                      label={t("authPath")}
                      hint={t("authPathHint")}
                      className="field font-mono"
                      placeholder="/login"
                      value={auth.login_path}
                      onChange={(event) => setAuth({ login_path: event.target.value })}
                    />
                  </div>
                  <Field label={t("authUser")} value={auth.username} onChange={(event) => setAuth({ username: event.target.value })} />
                  <Field
                    label={t("authPass")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className="field pr-12"
                    value={auth.password}
                    onChange={(event) => setAuth({ password: event.target.value })}
                    action={
                      <IconButton
                        icon={showPassword ? EyeOff : Eye}
                        label={t(showPassword ? "authHide" : "authShow")}
                        onClick={() => setShowPassword(!showPassword)}
                      />
                    }
                  />
                  <p className="text-sm text-muted sm:col-span-2">{t("authPrivacy")}</p>
                  {(!auth.username || !auth.password) && (
                    <div className="sm:col-span-2"><Notice tone="warning">{t("authEmpty")}</Notice></div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-line pt-6">
            <Switch
              checked={useTor}
              onChange={(checked) => setConfig((prev) => ({ ...prev, useTor: checked }))}
              label={t("torLabel")}
              hint={t("torHint")}
            />
            <div role="status">
              {useTor && (
                <div className="mt-4 space-y-3">
                  <Notice tone="warning">{t("torWarning")}</Notice>
                  {isLocalTarget(targetUrl) && <Notice tone="warning">{t("torLocal")}</Notice>}
                </div>
              )}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button type="submit" variant="primary" size="lg" icon={Play} className="max-sm:w-full">{t("startScan")}</Button>
            <p className="max-w-xs text-sm text-secondary">{t("permission")}</p>
          </div>
        </form>

        <aside aria-labelledby="plan-title" className="lg:border-l lg:border-line lg:pl-10">
          <h2 id="plan-title" className="text-base font-bold">{t("planTitle")}</h2>
          <p className="mt-3 text-sm font-semibold">{t("planWrites")}</p>
          <ol className="mt-4 text-sm text-secondary">
            {PLAN.map((key, index) => (
              <li key={key} className="flex gap-3 border-t border-line py-3">
                <span className="tabular font-semibold text-muted">{index + 1}</span>
                {t(key)}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </main>
  );
}
