"use client";

import { useMigrationStore } from "@/hooks/use-migration-store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ConversationList } from "@/components/conversation-list";
import { MemoryList } from "@/components/memory-list";
import { Check } from "lucide-react";

export function StepSelect() {
  const {
    conversations,
    selectedConversationIds,
    memories,
    includeMemories,
    customInstructions,
    includeInstructions,
    setStep,
  } = useMigrationStore();

  const selectedCount = selectedConversationIds.size;
  const hasMemories = memories.length > 0;
  const hasInstructions =
    customInstructions.aboutMe.trim() !== "" ||
    customInstructions.responsePreferences.trim() !== "";

  const extrasItems: string[] = [];
  if (hasMemories && includeMemories) {
    extrasItems.push(`메모리 ${memories.length}개`);
  }
  if (hasInstructions && includeInstructions) {
    extrasItems.push("Custom Instructions");
  }

  const hasAnySelection = selectedCount > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>마이그레이션 항목 선택</CardTitle>
        <CardDescription>
          Claude로 가져올 대화와 추가 항목을 선택하세요.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-3">
          <h3 className="text-sm font-medium">대화</h3>
          <ConversationList conversations={conversations} />
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="text-sm font-medium">추가 항목</h3>
          <MemoryList />
        </div>

        <Separator />

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant={hasAnySelection ? "default" : "secondary"}>
            {selectedCount}개 대화 선택됨
          </Badge>
          {extrasItems.length > 0 && (
            <Badge variant="outline" className="gap-1">
              <Check className="size-3" />
              {extrasItems.join(", ")}
            </Badge>
          )}
          {!hasAnySelection && extrasItems.length === 0 && (
            <span className="text-muted-foreground">
              최소 1개 이상 항목을 선택해주세요.
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(3)}>
          이전
        </Button>
        <Button onClick={() => setStep(5)} disabled={!hasAnySelection}>
          다음
        </Button>
      </CardFooter>
    </Card>
  );
}
