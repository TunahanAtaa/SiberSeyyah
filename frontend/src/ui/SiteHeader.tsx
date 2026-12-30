/** Tanıtım ve belgeler sayfalarının ortak üst çubuğu. */

import { Languages, Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { usePreferences } from "../app/preferences.context.tsx";
import { ButtonLink, IconButton } from "./Button.tsx";
import Mark from "./Mark.tsx";

export default function SiteHeader({ children }: { children?: ReactNode }) {
  const { t, theme, toggleTheme, toggleLang } = usePreferences();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-action focus:px-4 focus:py-2 focus:font-semibold focus:text-on-action"
      >
        {t("skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-1 px-4 sm:px-8">
        <Link to="/" className="mr-auto flex items-center gap-2 rounded text-base font-bold tracking-tight">
          <Mark size={26} className="text-action" />
          SiberSeyyah
        </Link>
        {children}
        <IconButton icon={Languages} label={t("switchLanguage")} onClick={toggleLang} />
        <IconButton
          icon={theme === "dark" ? Sun : Moon}
          label={t(theme === "dark" ? "toLightTheme" : "toDarkTheme")}
          onClick={toggleTheme}
        />
        <ButtonLink to="/scan" variant="primary" className="ml-2 max-sm:hidden">
          {t("openLab")}
        </ButtonLink>
      </div>
    </header>
  );
}

export function HeaderLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="flex h-11 items-center rounded px-3 text-sm font-semibold text-secondary transition-colors hover:text-fg max-md:hidden">
      {children}
    </Link>
  );
}
