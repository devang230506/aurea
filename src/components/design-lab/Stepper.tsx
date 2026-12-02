"use client";
import { cn } from "@/lib/utils";

interface StepperProps {
  steps: { id: number; label: string }[];
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function Stepper({ steps, currentStep, onStepClick }: StepperProps) {
  return (
    <div className="hidden lg:flex items-center gap-3 mb-8 pb-4 border-b border-line">
      {steps.map((step, i) => {
        const canClick = onStepClick && step.id < currentStep;
        return (
          <div key={step.id} className="flex items-center gap-2 flex-1 last:flex-none">
            <button
              type="button"
              disabled={!canClick}
              onClick={() => canClick && onStepClick(step.id)}
              className={cn(
                "flex items-center justify-center w-8 h-8 rounded-full text-xs font-medium transition-colors",
                currentStep > step.id
                  ? "bg-theme-accent text-theme-accent-fg cursor-pointer"
                  : currentStep === step.id
                  ? "bg-theme-emerald text-theme-emerald-fg"
                  : "bg-theme-border text-theme-muted cursor-default"
              )}
            >
              {currentStep > step.id ? "✓" : step.id}
            </button>
            <span className={cn("text-sm hidden sm:block", currentStep >= step.id ? "font-medium text-ink" : "text-muted")}>
              {step.label}
            </span>
            {i < steps.length - 1 && <div className="h-px bg-line flex-1 min-w-[16px]" />}
          </div>
        );
      })}
    </div>
  );
}
