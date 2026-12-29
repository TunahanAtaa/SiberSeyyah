/**
 * components/ui/TorToggle.jsx
 * ---------------------------
 * Tor modu anahtarı.
 */

import { Shield } from "lucide-react";
import Switch from "./Switch";

export default function TorToggle({ enabled, onToggle, disabled, label }) {
  return (
    <Switch checked={enabled} onChange={onToggle} disabled={disabled} label={label} className="px-2">
      <Shield size={16} aria-hidden="true" />
      <span className="sr-only lg:not-sr-only lg:whitespace-nowrap">{label}</span>
    </Switch>
  );
}
