/**
 * components/dashboard/ContextPanel.jsx
 * -------------------------------------
 * Sağ taraftaki tek bağlam paneli: seçili bulgunun detayı, saldırı yüzeyi veya
 * tarayıcı önizlemesi. Seçim yokken Detay sekmesi yoktur, Yüzey gösterilir.
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { Maximize2, Minimize2, X } from "lucide-react";
import AttackSurface from "./AttackSurface";
import FindingDetail from "./FindingDetail";
import PreviewTab from "./PreviewTab";
import IconButton from "../ui/IconButton";
import Tabs, { TabPanel } from "../ui/Tabs";
import { DUR, EASE } from "../../motion";
import cx from "../../utils/cx";

const TABS_ID = "context";

export default function ContextPanel({
  id,
  selectedItem,
  focusRequest,
  onClearSelection,
  tab,
  onTabChange,
  endpoints,
  rootUrl,
  screenshotSrc,
  isScanning,
  t,
  format,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const active = tab === "detail" && !selectedItem ? "surface" : tab;

  function closeDetail() {
    setIsExpanded(false);
    onClearSelection();
  }

  function handleKeyDown(e) {
    if (e.key !== "Escape") return;
    if (isExpanded) setIsExpanded(false);
    else if (active === "detail") closeDetail();
  }

  return (
    <motion.section
      id={id}
      tabIndex={-1}
      layout
      transition={{ layout: { duration: DUR.base, ease: EASE.standard } }}
      onKeyDown={handleKeyDown}
      aria-label={t("contextPanel")}
      className={cx(
        "flex min-h-0 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-panel",
        isScanning && "panel-glow",
        isExpanded && "panel-expanded"
      )}
    >
      <div className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2">
        <Tabs
          id={TABS_ID}
          label={t("contextPanel")}
          active={active}
          onChange={onTabChange}
          tabs={[
            ...(selectedItem ? [{ id: "detail", label: t("tabDetail") }] : []),
            { id: "surface", label: t("tabSurface") },
            { id: "preview", label: t("tabPreview") },
          ]}
        />
        <div className="flex items-center gap-1">
          <IconButton
            icon={isExpanded ? Minimize2 : Maximize2}
            size="sm"
            label={isExpanded ? t("collapsePanel") : t("expandPanel")}
            onClick={() => setIsExpanded((prev) => !prev)}
          />
          {active === "detail" && (
            <IconButton icon={X} size="sm" label={t("closeDetail")} onClick={closeDetail} />
          )}
        </div>
      </div>

      <TabPanel id={TABS_ID} active={active} className="min-h-0 flex-1 overflow-y-auto bg-inset">
        {/* Sekme değişince içerik yumuşak girer (anlık değil) */}
        <div key={active} className="h-full animate-fade-in">
          {active === "detail" && <FindingDetail key={selectedItem.id} item={selectedItem} focusRequest={focusRequest} t={t} />}
          {active === "surface" && <AttackSurface endpoints={endpoints} rootUrl={rootUrl} t={t} format={format} />}
          {active === "preview" && <PreviewTab screenshotSrc={screenshotSrc} isScanning={isScanning} t={t} />}
        </div>
      </TabPanel>
    </motion.section>
  );
}
