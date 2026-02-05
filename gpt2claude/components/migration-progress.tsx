"use client";

import { Loader2, Check, X, RotateCcw } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MigrationItem } from "@/lib/migration/types";

interface MigrationProgressProps {
  items: MigrationItem[];
  onRetry?: (id: string) => void;
}

function StatusIcon({ status }: { status: MigrationItem["status"] }) {
  switch (status) {
    case "uploading":
      return <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />;
    case "success":
      return <Check className="size-4 shrink-0 text-green-500" />;
    case "error":
      return <X className="size-4 shrink-0 text-destructive" />;
    default:
      return <div className="size-4 shrink-0 rounded-full border-2 border-muted" />;
  }
}

function StatusBadge({ status }: { status: MigrationItem["status"] }) {
  switch (status) {
    case "uploading":
      return <Badge variant="secondary">업로드 중</Badge>;
    case "success":
      return <Badge className="bg-green-500/15 text-green-700 border-green-500/25 hover:bg-green-500/15">완료</Badge>;
    case "error":
      return <Badge variant="destructive">실패</Badge>;
    default:
      return <Badge variant="outline">대기 중</Badge>;
  }
}

export function MigrationProgress({ items, onRetry }: MigrationProgressProps) {
  const total = items.length;
  const completed = items.filter((i) => i.status === "success").length;
  const failed = items.filter((i) => i.status === "error").length;
  const progressValue = total > 0 ? ((completed + failed) / total) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {completed}/{total} 완료
            {failed > 0 && (
              <span className="text-destructive">, {failed}개 실패</span>
            )}
          </span>
          <span className="font-medium tabular-nums">
            {Math.round(progressValue)}%
          </span>
        </div>
        <Progress value={progressValue} />
      </div>

      <ScrollArea className="h-[320px] rounded-md border">
        <div className="p-4 space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-lg border p-3"
            >
              <StatusIcon status={item.status} />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <StatusBadge status={item.status} />
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {item.filename}
                </p>
                {item.status === "error" && item.error && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <p className="text-xs text-destructive truncate">
                      {item.error}
                    </p>
                    {onRetry && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => onRetry(item.id)}
                      >
                        <RotateCcw className="size-3" />
                        재시도
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
