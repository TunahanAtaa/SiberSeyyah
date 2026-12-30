import { BookOpen, Check, FileDown, Languages, Moon, Plus, RotateCw, Square, Sun, Unplug, X, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { usePreferences } from "../../app/preferences.context.tsx";
import type { MessageKey } from "../../i18n/index.ts";
import cx from "../../lib/cx.ts";
import { formatDuration } from "../../lib/time.ts";
import useMediaQuery, { DESKTOP } from "../../lib/useMediaQuery.ts";
import { useScan } from "../../scan/scan.context.tsx";
import type { ScanState, ScanStatus } from "../../scan/state.ts";
import { IS_DEMO } from "../../scan/socket.ts";
import { getHost } from "../../scan/targetUrl.ts";
import Button from "../../ui/Button.tsx";
import Mark from "../../ui/Mark.tsx";
import Menu from "../../ui/Menu.tsx";

const STATUS: Record<Exclude<ScanStatus, "idle">, { label: MessageKey; className: string; icon?: LucideIcon }> = {
  scanning: { label: "statusScanning", className: "text-action" },
  completed: { label: "statusCompleted", className: "text-clean", icon: Check },
  stopped: { label: "statusStopped", className: "text-secondary", icon: Square },
  failed: { label: "statusFailed", className: "text-critical", icon: X },
  disconnected: { label: "statusDisconnected", className: "text-critical", icon: Unplug },
};

/** Saniyede bir yalnız kendisini yeniler. */
export function Elapsed({ scan }: { scan: ScanState }) {
  const running = scan.status === "scanning";
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return <span className="tabular">{formatDuration(running ? now - scan.startedAt : scan.duration)}</span>;
}

function Status({ scan }: { scan: ScanState }) {
  const { t } = usePreferences();
  if (scan.status === "idle") return null;
  const { label, className, icon: Icon } = STATUS[scan.status];
  return (
    <p className="flex items-center gap-2 whitespace-nowrap text-sm text-secondary">
      <span className={cx("flex items-center gap-1.5 font-semibold", className)}>
        {Icon ? (
          <Icon size={14} strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <span aria-hidden="true" className="relative mx-0.5 h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-current" />
            <span className="absolute inset-0 rounded-full bg-current" />
          </span>
        )}
        {t(label)}
      </span>
      <span title={t("elapsed")}><Elapsed scan={scan} /></span>
      {scan.withAuth && <span className="max-sm:hidden">{t("badgeAuth")}</span>}
      {scan.useTor && <span className="max-sm:hidden">{t("badgeTor")}</span>}
    </p>
  );
}

interface Props {
  /** Sunucuya hiç bağlanılamadıysa yeniden deneme düğmesi sayfanın içindedir. */
  unreachable: boolean;
  /** Hiç sonuç alınmadan kesilen taramanın raporu olmaz. */
  hasReport: boolean;
  onNewScan: () => void;
  onRescan: () => void;
  onReport: () => void;
}

export default function LabHeader({ unreachable, hasReport, onNewScan, onRescan, onReport }: Props) {
  const { t, theme, toggleTheme, toggleLang } = usePreferences();
  const { scan, stop } = useScan();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery(DESKTOP);
  const ended = scan.status !== "idle" && scan.status !== "scanning";

  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface px-2 sm:gap-3 sm:px-4">
      <Link to="/" aria-label={`SiberSeyyah, ${t("home")}`} className="flex h-11 shrink-0 items-center gap-2 rounded px-2 text-base font-bold tracking-tight">
        <Mark size={24} className="text-action" />
        <span className={cx(scan.status !== "idle" && "max-lg:hidden")}>SiberSeyyah</span>
      </Link>

      {scan.status !== "idle" && (
        <div className="min-w-0 flex-1 lg:flex lg:items-center lg:gap-5 lg:border-l lg:border-line lg:pl-5">
          <p className="truncate font-mono text-xs" title={scan.targetUrl}>{getHost(scan.targetUrl)}</p>
          {!IS_DEMO && <Status scan={scan} />}
        </div>
      )}

      <div className="ml-auto flex items-center gap-2">
        {scan.status === "scanning" && <Button variant="dangerOutline" icon={Square} onClick={stop}>{t("stopScan")}</Button>}
        {ended && (
          <>
            {isDesktop && !unreachable && (
              <>
                <Button variant="ghost" icon={Plus} onClick={onNewScan}>{t("newScan")}</Button>
                <Button variant={hasReport ? "secondary" : "primary"} icon={RotateCw} onClick={onRescan}>{t("rescan")}</Button>
              </>
            )}
            {hasReport && (
              <Button variant="primary" icon={FileDown} onClick={onReport} aria-label={t("getReport")}>
                <span className="max-sm:hidden">{t("getReport")}</span>
              </Button>
            )}
          </>
        )}
        <Menu
          label={t("moreMenu")}
          items={[
            ...(ended && !isDesktop
              ? [
                  { icon: Plus, label: t("newScan"), onSelect: onNewScan },
                  { icon: RotateCw, label: t("rescan"), onSelect: onRescan },
                ]
              : []),
            {
              icon: theme === "dark" ? Sun : Moon,
              label: t(theme === "dark" ? "toLightTheme" : "toDarkTheme"),
              onSelect: toggleTheme,
            },
            { icon: Languages, label: t("switchLanguage"), onSelect: toggleLang },
            { icon: BookOpen, label: t("docs"), onSelect: () => navigate("/docs") },
          ]}
        />
      </div>
    </header>
  );
}
