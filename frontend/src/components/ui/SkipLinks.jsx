/**
 * components/ui/SkipLinks.jsx
 * ---------------------------
 * Klavye kullanıcıları için bölge atlama bağlantıları; yalnız odaklanınca görünür.
 * links: [{ targetId, label }] — hedef öğe tabIndex={-1} taşımalıdır.
 */

export default function SkipLinks({ label, links }) {
  return (
    <nav aria-label={label} className="absolute left-6 top-2 z-50 flex gap-2">
      {links.map(({ targetId, label: linkLabel }) => (
        <a
          key={targetId}
          href={`#${targetId}`}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById(targetId)?.focus();
          }}
          className="sr-only rounded-md bg-accent px-4 py-2 text-sm font-semibold text-on-accent focus:not-sr-only focus:px-4 focus:py-2"
        >
          {linkLabel}
        </a>
      ))}
    </nav>
  );
}
