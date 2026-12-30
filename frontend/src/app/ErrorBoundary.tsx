/** Çizim hatasını yakalar: "page" tüm uygulama, "panel" tek bölge içindir. */

import { Component, type ErrorInfo, type ReactNode } from "react";
import type { MessageKey } from "../i18n/index.ts";
import Button from "../ui/Button.tsx";
import { usePreferences } from "./preferences.context.tsx";

interface Props {
  variant?: "page" | "panel";
  children: ReactNode;
}

function Fallback({ variant, onRetry }: { variant: "page" | "panel"; onRetry: () => void }) {
  const { t } = usePreferences();
  const text = (part: "Title" | "Body" | "Action") =>
    t(`${variant === "page" ? "app" : "panel"}Error${part}` as MessageKey);
  return (
    <div role="alert" className={variant === "page" ? "grid min-h-dvh place-content-center p-6" : "grid h-full place-content-center p-6"}>
      <h2 className="text-lg font-bold">{text("Title")}</h2>
      <p className="mb-5 mt-1 text-sm text-secondary">{text("Body")}</p>
      <Button onClick={onRetry} className="justify-self-start">{text("Action")}</Button>
    </div>
  );
}

export default class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Arayüz hatası:", error.message, info.componentStack);
  }

  render() {
    const { variant = "panel", children } = this.props;
    if (!this.state.failed) return children;
    const retry = variant === "page" ? () => window.location.reload() : () => this.setState({ failed: false });
    return <Fallback variant={variant} onRetry={retry} />;
  }
}
