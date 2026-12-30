import type { ReactNode } from "react";
import { Link, Navigate, useParams } from "react-router";
import { usePreferences } from "../../app/preferences.context.tsx";
import type { Lang } from "../../i18n/index.ts";
import cx from "../../lib/cx.ts";
import CopyButton from "../../ui/CopyButton.tsx";
import Notice from "../../ui/Notice.tsx";
import SiteHeader from "../../ui/SiteHeader.tsx";
import { DEFAULT_SECTION, DOCS, type Block } from "./content.ts";

const TEXT: Record<Lang, { sections: string; onPage: string; next: string }> = {
  tr: { sections: "Belge bölümleri", onPage: "Bu sayfada", next: "Sonraki bölüm" },
  en: { sections: "Documentation sections", onPage: "On this page", next: "Next section" },
};

function inline(text: string): ReactNode[] {
  return text.split("`").map((part, index) =>
    index % 2 ? <code key={index} className="rounded-sm bg-raised px-1 py-0.5 text-[0.85em]">{part}</code> : part,
  );
}

function BlockView({ block }: { block: Block }) {
  const { t } = usePreferences();
  switch (block.type) {
    case "h":
      return <h2 id={block.id} tabIndex={-1} className="mt-12 text-lg font-bold outline-none">{block.text}</h2>;
    case "p":
      return <p className="mt-4 text-base text-secondary">{inline(block.text)}</p>;
    case "list":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base text-secondary marker:text-control">
          {block.items.map((item) => <li key={item}>{inline(item)}</li>)}
        </ul>
      );
    case "code":
      return (
        <div className="mt-4 rounded border border-line bg-surface">
          <pre tabIndex={0} className="overflow-x-auto p-4 text-xs leading-6">{block.text}</pre>
          <div className="border-t border-line px-4 py-1"><CopyButton text={block.text} label={t("copy")} /></div>
        </div>
      );
    case "note":
      return <div className="mt-6"><Notice tone={block.tone}>{inline(block.text)}</Notice></div>;
  }
}

export default function DocsPage() {
  const { section: id } = useParams();
  const { lang } = usePreferences();
  const sections = DOCS[lang];
  const index = sections.findIndex((entry) => entry.id === id);
  const section = sections[index];

  if (!section) return <Navigate to={`/docs/${DEFAULT_SECTION}`} replace />;

  const text = TEXT[lang];
  const next = sections[index + 1];
  const headings = section.blocks.filter((block) => block.type === "h");

  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <div className="mx-auto grid grid-cols-1 max-w-[1360px] gap-x-16 px-4 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_200px]">
        <nav
          aria-label={text.sections}
          className="border-line py-4 max-lg:border-b lg:sticky lg:top-16 lg:h-[calc(100dvh-64px)] lg:py-12"
        >
          <ul className="flex flex-wrap gap-x-1 lg:flex-col">
            {sections.map((entry) => (
              <li key={entry.id}>
                <Link
                  to={`/docs/${entry.id}`}
                  aria-current={entry.id === section.id ? "page" : undefined}
                  className={cx(
                    "-ml-3 flex min-h-11 items-center rounded px-3 text-sm font-semibold transition-colors",
                    entry.id === section.id ? "text-fg underline decoration-action decoration-2 underline-offset-8" : "text-secondary hover:text-fg",
                  )}
                >
                  {entry.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <main id="content" tabIndex={-1} key={section.id} className="min-w-0 outline-none max-w-[68ch] animate-enter pb-24 pt-8 lg:pt-12">
          <h1 className="type-wide text-2xl font-bold">{section.title}</h1>
          <p className="mt-4 text-lg text-secondary">{section.lead}</p>
          {section.blocks.map((block, i) => <BlockView key={i} block={block} />)}
          {next && (
            <Link to={`/docs/${next.id}`} className="group mt-16 block rounded border-t border-line pt-6">
              <span className="block text-sm text-muted">{text.next}</span>
              <span className="mt-1 block text-lg font-bold underline-offset-4 group-hover:underline">{next.title}</span>
            </Link>
          )}
        </main>

        <nav aria-label={text.onPage} className="sticky top-16 h-fit py-12 max-xl:hidden">
          <p className="mb-2 text-sm font-semibold text-muted">{text.onPage}</p>
          <ul>
            {headings.map((block) => (
              <li key={block.id}>
                <Link to={`#${block.id}`} className="block rounded py-1.5 text-sm text-secondary transition-colors hover:text-fg">
                  {block.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
