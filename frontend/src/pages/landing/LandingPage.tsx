import type { ReactNode } from "react";
import { Link } from "react-router";
import labDark from "../../assets/lab-dark.webp";
import labLight from "../../assets/lab-light.webp";
import labMobileDark from "../../assets/lab-mobile-dark.webp";
import labMobileLight from "../../assets/lab-mobile-light.webp";
import { usePreferences } from "../../app/preferences.context.tsx";
import { ButtonLink } from "../../ui/Button.tsx";
import LogLine from "../../ui/LogLine.tsx";
import Mark from "../../ui/Mark.tsx";
import SiteHeader, { HeaderLink } from "../../ui/SiteHeader.tsx";
import { COPY } from "./copy.ts";
import { FINAL, FOUND } from "./recording.ts";
import Sounding from "./Sounding.tsx";
import TargetForm from "./TargetForm.tsx";

const WRAP = "mx-auto max-w-[1360px] px-4 sm:px-8";
const SECTION = `${WRAP} py-16 lg:py-24`;

const SQLI_SAMPLE = FINAL.logs.filter((log) => log.raw?.includes("/api/search'") && log.raw.includes("[SQLi]")).slice(-6);
const STORED_XSS = FOUND.find(({ result }) => result.detection_method === "dom_execution_stored");

function SectionTitle({ title, lead, id }: { title: string; lead: string; id?: string }) {
  return (
    <div className="max-w-3xl">
      <h2 id={id} tabIndex={-1} className="type-wide text-2xl font-bold outline-none">{title}</h2>
      <p className="mt-3 text-base text-secondary">{lead}</p>
    </div>
  );
}

function Steps() {
  const { lang } = usePreferences();
  const copy = COPY[lang];

  // Her adımın yanında kayıttan gerçek bir çıktı durur
  const samples: ReactNode[] = [
    <ul key="pages" aria-label={copy.pagesLabel} className="space-y-1.5 font-mono text-xs text-secondary">
      {FINAL.pages.map(({ url }) => <li key={url}>{url}</li>)}
    </ul>,
    <div key="sqli" className="space-y-1.5">
      {SQLI_SAMPLE.map((log, index) => <LogLine key={index} log={log} />)}
    </div>,
    <p key="xss" className="font-mono text-xs text-secondary [overflow-wrap:anywhere]">{STORED_XSS?.result.evidence}</p>,
    <div key="report">
      <p className="text-sm font-semibold">{copy.reportHas}</p>
      <ul className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-secondary sm:grid-cols-2">
        {copy.reportItems.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="mt-3 text-sm text-muted">{copy.reportFormat}</p>
    </div>,
  ];

  return (
    <ol className="mt-12">
      {copy.steps.map(({ title, body }, index) => (
        <li key={title} className="grid grid-cols-1 gap-x-16 gap-y-5 border-t border-line py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h3 className="text-lg font-bold">
              <span className="tabular mr-3 text-muted">{index + 1}</span>
              {title}
            </h3>
            <p className="mt-2 max-w-md text-base text-secondary">{body}</p>
          </div>
          <div className="min-w-0 lg:pt-1">{samples[index]}</div>
        </li>
      ))}
    </ol>
  );
}

export default function LandingPage() {
  const { lang, theme, t } = usePreferences();
  const copy = COPY[lang];

  return (
    <div className="min-h-dvh overflow-x-clip">
      <SiteHeader>
        <HeaderLink to="#how">{copy.navHow}</HeaderLink>
        <HeaderLink to="/docs/vulnerability-modules">{copy.navMethods}</HeaderLink>
        <HeaderLink to="/docs">{t("docs")}</HeaderLink>
      </SiteHeader>

      <main id="content" tabIndex={-1} className="outline-none">
        <section className={`${WRAP} grid grid-cols-1 items-end gap-x-16 gap-y-6 pb-9 pt-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pb-10 lg:pt-11`}>
          <h1 className="type-wide text-hero font-extrabold">{copy.title}</h1>
          <div>
            <p className="max-w-xl text-base text-secondary lg:text-lg">{copy.lead}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink to="/scan" variant="primary">{t("openLab")}</ButtonLink>
              <ButtonLink to="/docs">{copy.install}</ButtonLink>
            </div>
            <p className="mt-3 text-sm text-muted">{copy.installNote}</p>
          </div>
        </section>

        <Sounding />

        <section className={SECTION}>
          <SectionTitle title={copy.labTitle} lead={copy.labBody} />
          <picture>
            <source media="(max-width: 767px)" srcSet={theme === "dark" ? labMobileDark : labMobileLight} width={780} height={1520} />
            <img
              src={theme === "dark" ? labDark : labLight}
              alt={copy.labAlt}
              width={1440}
              height={900}
              loading="lazy"
              className="mt-10 block h-auto w-full rounded border border-line"
            />
          </picture>
        </section>

        <div className="border-t border-line bg-surface">
        <section className={SECTION} aria-labelledby="how">
          <SectionTitle id="how" title={copy.howTitle} lead={copy.howLead} />
          <Steps />
        </section>
        </div>

        <section className={`${SECTION} grid gap-x-16 gap-y-10 lg:grid-cols-2`}>
          <div>
            <SectionTitle title={copy.limitsTitle} lead={copy.limitsLead} />
            <Link to="/docs/vulnerability-modules" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold underline decoration-control underline-offset-4 hover:decoration-fg">
              {copy.limitsMore}
            </Link>
          </div>
          <ul>
            {copy.limits.map((limit) => (
              <li key={limit} className="border-t border-line py-4 text-base first:border-t-0 first:pt-0">{limit}</li>
            ))}
          </ul>
        </section>

        <section className="border-t border-line bg-surface">
          <div className={`${WRAP} grid items-center gap-x-16 gap-y-8 py-20 lg:grid-cols-2`}>
            <div>
              <h2 className="type-wide text-2xl font-bold">{copy.ctaTitle}</h2>
              <p className="mt-3 max-w-md text-base text-secondary">{t("permission")}</p>
            </div>
            <TargetForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-8 text-sm text-muted`}>
          <p className="flex items-center gap-2">
            <Mark size={18} />
            {copy.footer}
          </p>
          <FooterNav />
        </div>
      </footer>
    </div>
  );
}

function FooterNav() {
  const { t } = usePreferences();
  return (
    <nav aria-label="SiberSeyyah" className="-mx-3 flex">
      <FooterLink to="/docs">{t("docs")}</FooterLink>
      <FooterLink to="/scan">{t("openLab")}</FooterLink>
    </nav>
  );
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="flex h-11 items-center rounded px-3 font-semibold text-secondary transition-colors hover:text-fg">
      {children}
    </Link>
  );
}
