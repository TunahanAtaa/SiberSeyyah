import { useId, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { usePreferences } from "../../app/preferences.context.tsx";
import { useScan } from "../../scan/scan.context.tsx";
import Button from "../../ui/Button.tsx";
import { COPY } from "./copy.ts";

/** Adresi laboratuvara taşır; taramayı başlatmaz. */
export default function TargetForm() {
  const { t, lang } = usePreferences();
  const { config, setConfig } = useScan();
  const navigate = useNavigate();
  const id = useId();
  const copy = COPY[lang];

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    navigate("/scan");
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">{copy.formLabel}</label>
      <div className="flex gap-2 max-sm:flex-col">
        <input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          className="field h-14 font-mono"
          placeholder={t("targetPlaceholder")}
          aria-describedby={`${id}-note`}
          value={config.targetUrl}
          onChange={(event) => setConfig((prev) => ({ ...prev, targetUrl: event.target.value }))}
        />
        <Button type="submit" variant="primary" size="lg">{t("openLab")}</Button>
      </div>
      <p id={`${id}-note`} className="mt-2 text-sm text-muted">{copy.formNote}</p>
    </form>
  );
}
