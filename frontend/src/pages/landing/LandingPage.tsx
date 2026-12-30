import type { ReactNode } from "react";
import { Link } from "react-router";
import labDark from "../../assets/lab-dark.webp";
import labLight from "../../assets/lab-light.webp";
import { usePreferences } from "../../app/preferences.context.tsx";
import { METHOD_KEYS } from "../../scan/findings.ts";
import LogLine from "../../ui/LogLine.tsx";
import Mark from "../../ui/Mark.tsx";
import { SeverityLabel } from "../../ui/Severity.tsx";
import SiteHeader, { HeaderLink } from "../../ui/SiteHeader.tsx";
import { COPY, METHOD_ROWS } from "./copy.ts";
import { FINAL, getFound } from "./recording.ts";
import Replay from "./Replay.tsx";
import TargetForm from "./TargetForm.tsx";

const WRAP = "mx-auto max-w-[1360px] px-4 sm:px-8";
const SECTION = `${WRAP} py-16 lg:py-24`;

const SQLI_SAMPLE = FINAL.logs.filter((log) => log.raw?.includes("/api/search'") && log.raw.includes("[SQLi]")).slice(-6);
const STORED_XSS = getFound(FINAL).find(({ item }) => item.result.detection_method === "dom_execution_stored");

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
    <ul key="pages" aria-label={copy.noMatchPages} className="space-y-1.5 font-mono text-xs text-secondary">
      {FINAL.pages.map(({ url }) => <li key={url}>{url}</li>)}
    </ul>,
    <div key="sqli" className="space-y-1.5">
      {SQLI_SAMPLE.map((log, index) => <LogLine key={index} log={log} />)}
    </div>,
    <p key="xss" className="font-mono text-xs text-secondary [overflow-wrap:anywhere]">{STORED_XSS?.item.result.evidence}</p>,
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

function Methods() {
  const { lang, t } = usePreferences();
  const copy = COPY[lang];
  return (
    <table className="mt-12 w-full border-collapse text-left max-md:block">
      <thead className="max-md:sr-only">
        <tr className="border-b border-control text-sm text-muted">
          <th scope="col" className="py-3 pr-8 font-semibold">{copy.colMethod}</th>
          <th scope="col" className="py-3 pr-8 font-semibold">{copy.colProof}</th>
          <th scope="col" className="py-3 font-semibold">{copy.colLevel}</th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {METHOD_ROWS.map(({ method, kind, severity }) => (
          <tr key={method} className="border-b border-line max-md:block max-md:py-4">
            <th scope="row" className="py-4 pr-8 text-base font-semibold max-md:block max-md:p-0">
              {t(METHOD_KEYS[method])}
              <span className="ml-2 text-sm font-medium text-muted">{kind}</span>
            </th>
            <td className="py-4 pr-8 text-base text-secondary max-md:block max-md:px-0 max-md:py-1">{copy.proofs[method]}</td>
            <td className="py-4 max-md:block max-md:p-0"><SeverityLabel level={severity} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function LandingPage() {
  const { lang, theme, t } = usePreferences();
  const copy = COPY[lang];

  return (
    <div className="min-h-dvh overflow-x-clip">
      <SiteHeader>
        <HeaderLink to="#how">{copy.navHow}</HeaderLink>
        <HeaderLink to="#methods">{copy.navMethods}</HeaderLink>
        <HeaderLink to="/docs">{t("docs")}</HeaderLink>
      </SiteHeader>

      <main id="content" tabIndex={-1} className="outline-none">
        <section className={`${WRAP} pb-10 pt-10 lg:pb-12 lg:pt-14`}>
          <h1 className="type-wide max-w-[15ch] text-hero font-extrabold sm:max-w-[19ch]">{copy.title}</h1>
          <div className="mt-7 grid grid-cols-1 items-start gap-x-16 gap-y-8 lg:mt-9 lg:grid-cols-2">
            <p className="max-w-xl text-lg text-secondary">{copy.lead}</p>
            <TargetForm />
          </div>
        </section>

        <Replay />

        <section className={SECTION} aria-labelledby="how">
          <SectionTitle id="how" title={copy.howTitle} lead={copy.howLead} />
          <Steps />
        </section>

        <section className="border-t border-line" aria-labelledby="methods">
          <div className={SECTION}>
            <SectionTitle id="methods" title={copy.methodsTitle} lead={copy.methodsLead} />
            <Methods />
          </div>
        </section>

        <section className="border-t border-line bg-surface">
          <div className={SECTION}>
            <SectionTitle title={copy.labTitle} lead={copy.labBody} />
            <img
              src={theme === "dark" ? labDark : labLight}
              alt={copy.labAlt}
              width={1440}
              height={900}
              loading="lazy"
              className="mt-12 block h-auto w-full rounded border border-line"
            />
            <dl className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-3">
              {copy.labPoints.map(({ title, body }) => (
                <div key={title}>
                  <dt className="text-base font-bold">{title}</dt>
                  <dd className="mt-1.5 text-sm text-secondary">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={`${SECTION} grid gap-x-16 gap-y-10 lg:grid-cols-2`}>
          <SectionTitle title={copy.limitsTitle} lead={copy.limitsLead} />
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
