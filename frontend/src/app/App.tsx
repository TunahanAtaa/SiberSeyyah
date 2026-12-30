import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import useScrollOnNavigate from "../lib/useScrollOnNavigate.ts";
import Mark from "../ui/Mark.tsx";
import Disclaimer from "./Disclaimer.tsx";
import { usePreferences } from "./preferences.context.tsx";

const LandingPage = lazy(() => import("../pages/landing/LandingPage.tsx"));
const DocsPage = lazy(() => import("../pages/docs/DocsPage.tsx"));
const LabPage = lazy(() => import("../pages/lab/LabPage.tsx"));

function PageLoading() {
  const { t } = usePreferences();
  return (
    <div role="status" className="grid min-h-dvh animate-[enter_300ms_250ms_both] place-content-center">
      <Mark size={32} className="text-muted" />
      <span className="sr-only">{t("loading")}</span>
    </div>
  );
}

export default function App() {
  useScrollOnNavigate();
  return (
    <Suspense fallback={<PageLoading />}>
      <Disclaimer />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/docs" element={<Navigate to="/docs/getting-started" replace />} />
        <Route path="/docs/:section" element={<DocsPage />} />
        <Route path="/scan" element={<LabPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
