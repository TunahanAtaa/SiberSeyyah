/**
 * components/dashboard/ScanScreen.jsx
 * -----------------------------------
 * /scan sayfası: üst çubuk, konsol ve ayar çekmecesi. Tarama state'i burada
 * DEĞİL App'tedir; sayfadan çıkmak taramayı etkilemez.
 */

import { useState } from "react";
import Dashboard from "./Dashboard";
import ScanAnnouncer from "./ScanAnnouncer";
import { FINDINGS_ID, CONTEXT_ID, TERMINAL_ID, MOBILE_PANEL_ID } from "./regions";
import Navbar from "../layout/Navbar";
import SettingsDrawer from "../layout/SettingsDrawer";
import SkipLinks from "../ui/SkipLinks";
import useMediaQuery, { DESKTOP } from "../../hooks/useMediaQuery";

export default function ScanScreen({ scanId, navbar, dashboard, settings, scanStatus, isScanning, currentStep, authNotice, t, format }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const isDesktop = useMediaQuery(DESKTOP);
  const { sqliResults, xssResults } = dashboard;

  return (
    <div className="fixed inset-0 z-10 flex animate-fade-in flex-col overflow-hidden bg-bg">
      <SkipLinks
        label={t("skipLinks")}
        links={
          isDesktop
            ? [
                { targetId: FINDINGS_ID, label: t("skipToFindings") },
                { targetId: CONTEXT_ID, label: t("skipToContext") },
                { targetId: TERMINAL_ID, label: t("skipToTerminal") },
              ]
            : [{ targetId: MOBILE_PANEL_ID, label: t("skipToContent") }]
        }
      />
      <ScanAnnouncer
        scanStatus={scanStatus}
        currentStep={currentStep}
        findingCount={[...sqliResults, ...xssResults].filter((r) => r.vulnerable).length}
        notice={authNotice?.body}
        t={t}
        format={format}
      />
      <Navbar
        {...navbar}
        isScanning={isScanning}
        scanStatus={scanStatus}
        torEnabled={settings.torEnabled}
        authEnabled={settings.authConfig.enabled}
        onOpenSettings={() => setSettingsOpen(true)}
        t={t}
      />
      <Dashboard
        key={scanId}
        {...dashboard}
        isDesktop={isDesktop}
        isScanning={isScanning}
        scanStatus={scanStatus}
        currentStep={currentStep}
        authNotice={authNotice}
        onOpenAuth={() => {
          settings.setAuthConfig((prev) => ({ ...prev, enabled: true }));
          setSettingsOpen(true);
        }}
        t={t}
        format={format}
      />
      <SettingsDrawer
        {...settings}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        disabled={isScanning}
        t={t}
      />
    </div>
  );
}
