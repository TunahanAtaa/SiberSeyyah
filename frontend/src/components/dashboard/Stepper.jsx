/**
 * components/dashboard/Stepper.jsx
 * ---------------------------------
 * 5 adımlı tarama ilerleme çubuğu.
 */

import { Check } from "lucide-react";
import cx from "../../utils/cx";

export default function Stepper({ currentStep, scanStatus, t }) {
  const steps = t("stepper") || [];
  const isCompleted = scanStatus === "completed";
  const progress = isCompleted ? 100 : steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0;

  return (
    <div className="mx-6 mt-4 shrink-0">
      <div className="rounded-lg border border-line bg-surface px-12 pb-8 pt-4">
        <div className="relative mx-auto max-w-5xl">
          {/* Çizgi, ilk ve son adımın merkezleri arasındadır */}
          <div className="absolute left-4 right-4 top-[15px] h-0.5 bg-line">
            <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progress}%` }} />
          </div>

          <ol className="relative flex justify-between">
            {steps.map((stepName, index) => {
              const done = isCompleted || index < currentStep;
              const active = !done && index === currentStep;
              return (
                <li key={index} aria-current={active ? "step" : undefined} className="relative">
                  <span
                    className={cx(
                      "flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-colors",
                      done && "border-accent bg-accent text-on-accent",
                      active && "border-accent-text bg-inset text-accent-text",
                      !done && !active && "border-control bg-inset text-muted"
                    )}
                  >
                    {done ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : index + 1}
                  </span>
                  <span
                    className={cx(
                      "absolute left-1/2 top-9 -translate-x-1/2 whitespace-nowrap text-xs font-medium",
                      active ? "text-accent-text" : done ? "text-fg" : "text-muted"
                    )}
                  >
                    {stepName}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
