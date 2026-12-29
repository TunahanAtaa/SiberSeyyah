/**
 * components/ErrorBoundary.jsx
 * ----------------------------
 * Beklenmedik render hatalarını yakalar.
 *  - variant="app":   tüm uygulamayı sarar, "sayfayı yenile" sunar.
 *  - variant="panel": tek bir paneli sarar; diğer paneller çalışmaya devam eder.
 */

import { Component } from "react";
import Button from "./ui/Button";
import { getT } from "../i18n/translations";

function currentLang() {
  try {
    return localStorage.getItem("siberseyyah-lang") || "tr";
  } catch {
    return "tr";
  }
}

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleAction = () => {
    if (this.props.variant === "panel") {
      this.setState({ hasError: false });
    } else {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const isPanel = this.props.variant === "panel";
    const t = (key) => getT(currentLang(), key);

    return (
      <div
        role="alert"
        className={`flex flex-col items-center justify-center gap-3 p-6 text-center ${
          isPanel ? "overflow-hidden rounded-lg border border-line bg-surface" : "min-h-screen bg-bg"
        }`}
      >
        <h2 className="text-sm font-semibold text-critical">
          {t(isPanel ? "panelErrorTitle" : "appErrorTitle")}
        </h2>
        <p className="text-sm text-secondary">
          {t(isPanel ? "panelErrorBody" : "appErrorBody")}
        </p>
        <Button size="sm" onClick={this.handleAction}>
          {t(isPanel ? "panelErrorAction" : "appErrorAction")}
        </Button>
      </div>
    );
  }
}
