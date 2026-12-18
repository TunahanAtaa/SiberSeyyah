/**
 * components/dashboard/Stepper.jsx
 * ---------------------------------
 * 5 adımlı tarama ilerleme çubuğu.
 */

import React from "react";
import { Check } from "lucide-react";

export default function Stepper({ currentStep, scanStatus, t }) {
  const steps = t("stepper") || [];
  const isCompleted = scanStatus === "completed";

  const totalWidth = isCompleted
    ? 100
    : steps.length > 1
    ? (currentStep / (steps.length - 1)) * 100
    : 0;

  return (
    <div className="mx-6 mt-5 shrink-0">
      <div className="glass-panel p-6 relative">
        <div className="flex items-center justify-between relative max-w-5xl mx-auto">
          {/* Arkaplan çizgi */}
          <div className="absolute left-[5%] right-[5%] top-[14px] h-[3px] bg-slate-700 -z-10 rounded-full" />
          {/* Aktif ilerleme */}
          <div
            className="absolute left-[5%] top-[14px] h-[3px] -z-10 rounded-full stepper-line"
            style={{ width: `${totalWidth}%` }}
          />

          {/* Adımlar */}
          <div className="w-full flex justify-between">
            {steps.map((stepName, index) => {
              let nodeClass = "w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs bg-bginset border-slate-600 text-slate-500 transition-all duration-[250ms] ease-out";
              let textClass = "absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-medium whitespace-nowrap text-slate-500 transition-colors duration-[250ms] ease-out";
              let showCheck = false;

              if (isCompleted || index < currentStep) {
                nodeClass = "w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs bg-[var(--accent)] border-[var(--accent)] text-[#0B1220] transition-all duration-[250ms] ease-out";
                textClass = "absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-medium whitespace-nowrap text-[var(--accent-hover)] transition-colors duration-[250ms] ease-out";
                showCheck = true;
              } else if (index === currentStep) {
                nodeClass = "w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs bg-bginset border-[var(--accent)] text-[var(--accent)] transition-all duration-[250ms] ease-out";
                textClass = "absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-medium whitespace-nowrap text-[var(--accent)] transition-colors duration-[250ms] ease-out";
              }

              return (
                <div className="relative flex flex-col items-center z-10" key={index}>
                  <div className={nodeClass}>
                    {showCheck ? (
                      <Check size={14} className="text-[#0B1220]" strokeWidth={3} />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <span className={textClass}>
                    <span key={stepName} className="fade-in inline-block">{stepName}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
