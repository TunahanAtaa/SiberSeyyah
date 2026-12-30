/** İlk ziyarette bir kez gösterilen kullanım uyarısı. */

import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button.tsx";
import Dialog from "../ui/Dialog.tsx";
import { usePreferences } from "./preferences.context.tsx";

const SEEN_KEY = "siberseyyah-disclaimer";

export default function Disclaimer() {
  const { t } = usePreferences();
  const [open, setOpen] = useState(() => localStorage.getItem(SEEN_KEY) === null);

  const acceptRef = useRef<HTMLButtonElement>(null);

  // Tarayıcı odağı çarpıya verir; onun ipucu metnin üstüne biner
  useEffect(() => acceptRef.current?.focus(), []);

  // Düğme, çarpı, Esc ya da dışarı tıklama: hepsi okundu sayılır
  function close() {
    localStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
  }

  return (
    <Dialog open={open} onClose={close} title={t("disclaimerTitle")} closeLabel={t("close")}>
      <div className="space-y-4 p-5 text-base text-secondary">
        <p>{t("disclaimerPurpose")}</p>
        <p className="font-semibold text-fg">{t("disclaimerPermission")}</p>
        <p>{t("disclaimerLiability")}</p>
        <div className="flex justify-end pt-2">
          <Button ref={acceptRef} variant="primary" onClick={close}>{t("disclaimerAccept")}</Button>
        </div>
      </div>
    </Dialog>
  );
}
