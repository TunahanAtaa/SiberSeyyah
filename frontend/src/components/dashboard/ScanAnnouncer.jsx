/**
 * components/dashboard/ScanAnnouncer.jsx
 * --------------------------------------
 * Ekran okuyucuya tarama durumunu ve bulgu sayısını duyurur. Terminal satırları
 * bilinçli olarak duyurulmaz.
 */

const END_KEYS = {
  completed: ["scanCompletedTitle"],
  stopped: ["scanStoppedBody"],
  failed: ["scanFailedTitle", "scanFailedBody"],
  disconnected: ["scanDisconnectedTitle", "scanDisconnectedBody"],
};

export default function ScanAnnouncer({ scanStatus, currentStep, findingCount, notice, t, format }) {
  let status = "";
  if (scanStatus === "scanning") status = `${t("announceScanning")}: ${t("stepper")[currentStep]}`;
  else if (END_KEYS[scanStatus]) status = END_KEYS[scanStatus].map(t).join(". ");

  return (
    <div className="sr-only">
      <p role="status">{status}</p>
      <p role="status">{findingCount > 0 ? format("announceFindings", { n: findingCount }) : ""}</p>
      <p role="status">{notice}</p>
    </div>
  );
}
