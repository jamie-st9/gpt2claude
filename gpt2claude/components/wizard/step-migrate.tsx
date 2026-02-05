"use client";

import { useCallback, useEffect, useRef } from "react";
import { Rocket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MigrationProgress } from "@/components/migration-progress";
import { useMigrationStore } from "@/hooks/use-migration-store";
import { convertToMarkdown, generateFilename } from "@/lib/chatgpt/converter";
import {
  generateMemoryDocument,
  generateInstructionsDocument,
} from "@/lib/claude/memory-generator";
import { runMigration, retrySingleItem } from "@/lib/migration/engine";
import type { MigrationItem } from "@/lib/migration/types";

function buildMigrationItems(
  store: ReturnType<typeof useMigrationStore.getState>,
): MigrationItem[] {
  const items: MigrationItem[] = [];

  const selectedConversations = store.conversations.filter((c) =>
    store.selectedConversationIds.has(c.id),
  );

  for (const conversation of selectedConversations) {
    items.push({
      type: "conversation",
      id: `conv-${conversation.id}`,
      title: conversation.title,
      filename: generateFilename(conversation),
      content: convertToMarkdown(conversation),
      status: "pending",
    });
  }

  if (store.includeMemories && store.memories.length > 0) {
    items.push({
      type: "memory",
      id: "memories",
      title: "ChatGPT Memories",
      filename: "chatgpt_memories.md",
      content: generateMemoryDocument(store.memories),
      status: "pending",
    });
  }

  if (store.includeInstructions) {
    const { aboutMe, responsePreferences } = store.customInstructions;
    if (aboutMe || responsePreferences) {
      items.push({
        type: "instructions",
        id: "instructions",
        title: "Custom Instructions",
        filename: "custom_instructions.md",
        content: generateInstructionsDocument(aboutMe, responsePreferences),
        status: "pending",
      });
    }
  }

  return items;
}

export function StepMigrate() {
  const store = useMigrationStore();
  const {
    migrationItems,
    setMigrationItems,
    updateMigrationItem,
    isMigrating,
    setIsMigrating,
    apiKey,
    setStep,
  } = store;

  const hasStarted = useRef(false);

  const startMigration = useCallback(async () => {
    if (isMigrating) return;

    const items = buildMigrationItems(useMigrationStore.getState());
    if (items.length === 0) {
      toast.error("마이그레이션할 항목이 없습니다.");
      return;
    }

    setMigrationItems(items);
    setIsMigrating(true);

    await runMigration(items, apiKey, {
      onItemStart: (id) => {
        updateMigrationItem(id, { status: "uploading", error: undefined });
      },
      onItemSuccess: (id, fileId, sizeBytes) => {
        updateMigrationItem(id, { status: "success", fileId, sizeBytes });
      },
      onItemError: (id, error) => {
        updateMigrationItem(id, { status: "error", error });
      },
      onComplete: () => {
        setIsMigrating(false);
        const finalItems = useMigrationStore.getState().migrationItems;
        const failed = finalItems.filter((i) => i.status === "error").length;
        if (failed === 0) {
          toast.success("마이그레이션이 완료되었습니다!");
          setStep(6);
        } else {
          toast.warning(`${failed}개 항목이 실패했습니다. 재시도할 수 있습니다.`);
        }
      },
    });
  }, [
    isMigrating,
    apiKey,
    setMigrationItems,
    setIsMigrating,
    updateMigrationItem,
    setStep,
  ]);

  useEffect(() => {
    if (!hasStarted.current && migrationItems.length === 0) {
      hasStarted.current = true;
      startMigration();
    }
  }, [startMigration, migrationItems.length]);

  const handleRetry = useCallback(
    async (id: string) => {
      const item = migrationItems.find((i) => i.id === id);
      if (!item) return;

      await retrySingleItem(
        { ...item, status: "pending" },
        apiKey,
        {
          onItemStart: (retryId) => {
            updateMigrationItem(retryId, { status: "uploading", error: undefined });
          },
          onItemSuccess: (retryId, fileId, sizeBytes) => {
            updateMigrationItem(retryId, { status: "success", fileId, sizeBytes });
            const currentItems = useMigrationStore.getState().migrationItems;
            const remaining = currentItems.filter((i) => i.status === "error").length;
            if (remaining === 0) {
              toast.success("모든 항목이 성공적으로 업로드되었습니다!");
              setStep(6);
            }
          },
          onItemError: (retryId, error) => {
            updateMigrationItem(retryId, { status: "error", error });
          },
        },
      );
    },
    [migrationItems, apiKey, updateMigrationItem, setStep],
  );

  const isComplete =
    migrationItems.length > 0 &&
    migrationItems.every((i) => i.status === "success" || i.status === "error");
  const hasFailed = migrationItems.some((i) => i.status === "error");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="size-5" />
          마이그레이션
        </CardTitle>
        <CardDescription>
          선택한 항목을 Claude에 업로드하고 있습니다.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {migrationItems.length > 0 ? (
          <MigrationProgress items={migrationItems} onRetry={handleRetry} />
        ) : (
          <div className="flex flex-col items-center gap-4 py-8 text-muted-foreground">
            <Rocket className="size-10" />
            <p className="text-sm">마이그레이션을 준비하고 있습니다...</p>
          </div>
        )}

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setStep(4)}
            disabled={isMigrating}
          >
            이전
          </Button>
          {isComplete && hasFailed && (
            <Button onClick={() => setStep(6)}>
              결과 확인
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
