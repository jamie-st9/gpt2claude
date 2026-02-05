import type { MigrationItem } from "@/lib/claude/types";

export type { MigrationItem };

export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6;

export interface MigrationStats {
  total: number;
  completed: number;
  failed: number;
  inProgress: number;
}

export interface MigrationResult {
  items: MigrationItem[];
  stats: MigrationStats;
  startedAt: Date;
  completedAt?: Date;
}
