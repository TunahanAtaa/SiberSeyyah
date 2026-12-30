import { Check, Copy, X } from "lucide-react";
import { usePreferences } from "../app/preferences.context.tsx";
import useCopy from "../lib/useCopy.ts";
import Button from "./Button.tsx";

const ICONS = { idle: Copy, copied: Check, failed: X };

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const { t } = usePreferences();
  const { status, copy } = useCopy();
  const labels = { idle: label, copied: t("copied"), failed: t("copyFailed") };
  return (
    <Button variant="ghost" size="sm" icon={ICONS[status]} className="-ml-3" onClick={() => copy(text)}>
      <span aria-live="polite">{labels[status]}</span>
    </Button>
  );
}
