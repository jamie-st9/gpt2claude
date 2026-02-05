"use client";

import { create } from "zustand";
import type { ParsedConversation } from "@/lib/chatgpt/types";
import type { MigrationItem } from "@/lib/claude/types";
import type { WizardStep } from "@/lib/migration/types";

interface MigrationStore {
  // Wizard
  step: WizardStep;
  setStep: (step: WizardStep) => void;

  // Step 1: Upload
  conversations: ParsedConversation[];
  setConversations: (conversations: ParsedConversation[]) => void;

  // Step 2: Extras
  memories: string[];
  setMemories: (memories: string[]) => void;
  customInstructions: { aboutMe: string; responsePreferences: string };
  setCustomInstructions: (instructions: {
    aboutMe: string;
    responsePreferences: string;
  }) => void;

  // Step 3: API Key
  apiKey: string;
  setApiKey: (key: string) => void;
  apiKeyValid: boolean;
  setApiKeyValid: (valid: boolean) => void;

  // Step 4: Selection
  selectedConversationIds: Set<string>;
  toggleConversation: (id: string) => void;
  selectAllConversations: () => void;
  deselectAllConversations: () => void;
  includeMemories: boolean;
  setIncludeMemories: (include: boolean) => void;
  includeInstructions: boolean;
  setIncludeInstructions: (include: boolean) => void;

  // Step 5: Migration
  migrationItems: MigrationItem[];
  setMigrationItems: (items: MigrationItem[]) => void;
  updateMigrationItem: (id: string, update: Partial<MigrationItem>) => void;
  isMigrating: boolean;
  setIsMigrating: (migrating: boolean) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  step: 1 as WizardStep,
  conversations: [] as ParsedConversation[],
  memories: [] as string[],
  customInstructions: { aboutMe: "", responsePreferences: "" },
  apiKey: "",
  apiKeyValid: false,
  selectedConversationIds: new Set<string>(),
  includeMemories: true,
  includeInstructions: true,
  migrationItems: [] as MigrationItem[],
  isMigrating: false,
};

export const useMigrationStore = create<MigrationStore>()((set, get) => ({
  ...initialState,

  setStep: (step) => set({ step }),

  setConversations: (conversations) => set({ conversations }),

  setMemories: (memories) => set({ memories }),
  setCustomInstructions: (customInstructions) => set({ customInstructions }),

  setApiKey: (apiKey) => set({ apiKey }),
  setApiKeyValid: (apiKeyValid) => set({ apiKeyValid }),

  toggleConversation: (id) => {
    const current = get().selectedConversationIds;
    const next = new Set(current);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    set({ selectedConversationIds: next });
  },
  selectAllConversations: () => {
    const ids = get().conversations.map((c) => c.id);
    set({ selectedConversationIds: new Set(ids) });
  },
  deselectAllConversations: () => {
    set({ selectedConversationIds: new Set() });
  },
  setIncludeMemories: (includeMemories) => set({ includeMemories }),
  setIncludeInstructions: (includeInstructions) => set({ includeInstructions }),

  setMigrationItems: (migrationItems) => set({ migrationItems }),
  updateMigrationItem: (id, update) => {
    const items = get().migrationItems.map((item) =>
      item.id === id ? { ...item, ...update } : item
    );
    set({ migrationItems: items });
  },
  setIsMigrating: (isMigrating) => set({ isMigrating }),

  reset: () => set(initialState),
}));
