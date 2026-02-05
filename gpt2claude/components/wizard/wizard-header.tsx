"use client";

import {
  Upload,
  Key,
  ListChecks,
  Rocket,
  PartyPopper,
  FileText,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WizardStep } from "@/lib/migration/types";

interface WizardHeaderProps {
  currentStep: WizardStep;
}

const steps: { step: WizardStep; label: string; icon: typeof Upload }[] = [
  { step: 1, label: "\uC5C5\uB85C\uB4DC", icon: Upload },
  { step: 2, label: "\uCD94\uAC00\uC815\uBCF4", icon: FileText },
  { step: 3, label: "API \uD0A4", icon: Key },
  { step: 4, label: "\uD56D\uBAA9 \uC120\uD0DD", icon: ListChecks },
  { step: 5, label: "\uB9C8\uC774\uADF8\uB808\uC774\uC158", icon: Rocket },
  { step: 6, label: "\uC644\uB8CC", icon: PartyPopper },
];

export function WizardHeader({ currentStep }: WizardHeaderProps) {
  return (
    <nav aria-label="\uB9C8\uC774\uADF8\uB808\uC774\uC158 \uB2E8\uACC4" className="mb-8">
      <ol className="flex items-center justify-between gap-2">
        {steps.map(({ step, label, icon: Icon }, index) => {
          const isCompleted = currentStep > step;
          const isCurrent = currentStep === step;

          return (
            <li key={step} className="flex flex-1 items-center">
              <div className="flex w-full flex-col items-center gap-1.5">
                <div className="flex w-full items-center">
                  {index > 0 && (
                    <div
                      className={cn(
                        "h-px w-full",
                        isCompleted ? "bg-primary" : "bg-border"
                      )}
                    />
                  )}
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      isCompleted &&
                        "border-primary bg-primary text-primary-foreground",
                      isCurrent && "border-primary text-primary",
                      !isCompleted && !isCurrent && "border-muted text-muted-foreground"
                    )}
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        "h-px w-full",
                        isCompleted ? "bg-primary" : "bg-border"
                      )}
                    />
                  )}
                </div>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:block",
                    isCurrent && "text-primary",
                    isCompleted && "text-primary",
                    !isCompleted && !isCurrent && "text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
