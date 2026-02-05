"use client";

import { useMigrationStore } from "@/hooks/use-migration-store";
import { WizardHeader } from "./wizard-header";
import { StepUpload } from "./step-upload";
import { StepExtras } from "./step-extras";
import { StepApiKey } from "./step-api-key";
import { StepSelect } from "./step-select";
import { StepMigrate } from "./step-migrate";
import { StepComplete } from "./step-complete";

function CurrentStep() {
  const step = useMigrationStore((s) => s.step);

  switch (step) {
    case 1:
      return <StepUpload />;
    case 2:
      return <StepExtras />;
    case 3:
      return <StepApiKey />;
    case 4:
      return <StepSelect />;
    case 5:
      return <StepMigrate />;
    case 6:
      return <StepComplete />;
    default:
      return null;
  }
}

export function WizardContainer() {
  const step = useMigrationStore((s) => s.step);

  return (
    <div>
      <WizardHeader currentStep={step} />
      <CurrentStep />
    </div>
  );
}
