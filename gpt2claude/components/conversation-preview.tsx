"use client";

import { cn } from "@/lib/utils";
import type { ParsedConversation } from "@/lib/chatgpt/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { MessageSquare } from "lucide-react";

interface ConversationPreviewProps {
  conversation: ParsedConversation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConversationPreview({
  conversation,
  open,
  onOpenChange,
}: ConversationPreviewProps) {
  if (!conversation) return null;

  const formattedDate = new Date(
    conversation.createTime * 1000
  ).toLocaleDateString("ko-KR");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{conversation.title}</DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            <span>{formattedDate}</span>
            <Badge variant="secondary" className="gap-1">
              <MessageSquare className="size-3" />
              {conversation.messageCount}
            </Badge>
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1 max-h-[60vh] pr-4">
          <div className="space-y-3">
            {conversation.messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "rounded-lg px-4 py-3",
                  message.role === "user"
                    ? "bg-primary/10 ml-8"
                    : message.role === "assistant"
                      ? "bg-muted mr-8"
                      : "bg-muted/50 text-muted-foreground text-xs"
                )}
              >
                <div
                  className={cn(
                    "mb-1 text-xs font-medium",
                    message.role === "user"
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  {message.role === "user" ? "사용자" : "어시스턴트"}
                </div>
                <div className="text-sm whitespace-pre-wrap break-words">
                  {message.content}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
