/**
 * components/ErrorBoundary.jsx
 * ----------------------------
 * Beklenmedik render hatalarını yakalar.
 *  - variant="app":   tüm uygulamayı sarar, "sayfayı yenile" sunar.
 *  - variant="panel": tek bir paneli sarar; diğer paneller çalışmaya devam eder.
 */

import { Component } from "react";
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
          isPanel ? "glass-panel overflow-hidden" : "min-h-screen bg-slate-900"
        }`}
      >
        <h2 className="text-sm font-semibold text-critical">
          {t(isPanel ? "panelErrorTitle" : "appErrorTitle")}
        </h2>
        <p className="text-xs text-slate-400">
          {t(isPanel ? "panelErrorBody" : "appErrorBody")}
        </p>
        <button
          type="button"
          onClick={this.handleAction}
          className="px-3 py-1.5 bg-icon-btn text-slate-200 text-xs font-medium rounded-lg"
        >
          {t(isPanel ? "panelErrorAction" : "appErrorAction")}
        </button>
      </div>
    );
  }
}
