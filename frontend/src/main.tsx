import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./styles/index.css";
import App from "./app/App.tsx";
import ErrorBoundary from "./app/ErrorBoundary.tsx";
import { PreferencesProvider } from "./app/preferences.context.tsx";
import { ScanProvider } from "./scan/scan.context.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PreferencesProvider>
      <ErrorBoundary variant="page">
        <BrowserRouter>
          <ScanProvider>
            <App />
          </ScanProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </PreferencesProvider>
  </StrictMode>,
);
