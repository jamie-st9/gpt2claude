"use client";

import { useState, useMemo, useCallback } from "react";
import type { ParsedConversation } from "@/lib/chatgpt/types";
import { useMigrationStore } from "@/hooks/use-migration-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConversationPreview } from "@/components/conversation-preview";
import { Search, ArrowUpDown, MessageSquare, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "oldest" | "messages" | "title";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "newest", label: "최신순" },
  { value: "oldest", label: "오래된순" },
  { value: "messages", label: "메시지 많은순" },
  { value: "title", label: "제목순" },
];

interface ConversationListProps {
  conversations: ParsedConversation[];
}

export function ConversationList({ conversations }: ConversationListProps) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [previewConversation, setPreviewConversation] =
    useState<ParsedConversation | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const {
    selectedConversationIds,
    toggleConversation,
    selectAllConversations,
    deselectAllConversations,
  } = useMigrationStore();

  const filteredAndSorted = useMemo(() => {
    let result = conversations;

    if (search.trim()) {
      const query = search.trim().toLowerCase();
      result = result.filter((c) => c.title.toLowerCase().includes(query));
    }

    result = [...result].sort((a, b) => {
      switch (sortKey) {
        case "newest":
          return b.createTime - a.createTime;
        case "oldest":
          return a.createTime - b.createTime;
        case "messages":
          return b.messageCount - a.messageCount;
        case "title":
          return a.title.localeCompare(b.title, "ko");
        default:
          return 0;
      }
    });

    return result;
  }, [conversations, search, sortKey]);

  const allSelected =
    conversations.length > 0 &&
    conversations.every((c) => selectedConversationIds.has(c.id));

  const handleToggleAll = useCallback(() => {
    if (allSelected) {
      deselectAllConversations();
    } else {
      selectAllConversations();
    }
  }, [allSelected, selectAllConversations, deselectAllConversations]);

  const handlePreview = useCallback(
    (e: React.MouseEvent, conversation: ParsedConversation) => {
      e.stopPropagation();
      setPreviewConversation(conversation);
      setPreviewOpen(true);
    },
    []
  );

  const cycleSortKey = useCallback(() => {
    setSortKey((prev) => {
      const currentIndex = sortOptions.findIndex((o) => o.value === prev);
      const nextIndex = (currentIndex + 1) % sortOptions.length;
      return sortOptions[nextIndex].value;
    });
  }, []);

  const currentSortLabel = sortOptions.find((o) => o.value === sortKey)?.label;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="대화 검색..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={cycleSortKey}
          className="gap-1.5 shrink-0"
        >
          <ArrowUpDown className="size-3.5" />
          <span className="hidden sm:inline">{currentSortLabel}</span>
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={handleToggleAll}>
          {allSelected ? "전체 해제" : "전체 선택"}
        </Button>
        <span className="text-xs text-muted-foreground">
          {filteredAndSorted.length}개 대화
        </span>
      </div>

      <ScrollArea className="h-[340px] rounded-md border">
        <div className="divide-y">
          {filteredAndSorted.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
              {search.trim()
                ? "검색 결과가 없습니다."
                : "대화가 없습니다."}
            </div>
          ) : (
            filteredAndSorted.map((conversation) => {
              const isSelected = selectedConversationIds.has(conversation.id);
              const formattedDate = new Date(
                conversation.createTime * 1000
              ).toLocaleDateString("ko-KR");

              return (
                <div
                  key={conversation.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleConversation(conversation.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleConversation(conversation.id);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors hover:bg-accent/50",
                    isSelected && "bg-accent/30"
                  )}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleConversation(conversation.id)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`${conversation.title} 선택`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">
                        {conversation.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">
                        {formattedDate}
                      </span>
                      <Badge variant="secondary" className="gap-0.5 text-[10px] px-1.5 py-0">
                        <MessageSquare className="size-2.5" />
                        {conversation.messageCount}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={(e: React.MouseEvent) => handlePreview(e, conversation)}
                    aria-label={`${conversation.title} 미리보기`}
                  >
                    <Eye className="size-3.5" />
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>

      <ConversationPreview
        conversation={previewConversation}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
    </div>
  );
}
