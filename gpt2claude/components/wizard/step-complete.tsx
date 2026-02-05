"use client";

import { useState, useCallback } from "react";
import {
  PartyPopper,
  Copy,
  Download,
  RotateCcw,
  Check,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useMigrationStore } from "@/hooks/use-migration-store";
import type { MigrationItem } from "@/lib/claude/types";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function typeBadgeVariant(type: MigrationItem["type"]) {
  switch (type) {
    case "conversation":
      return "default" as const;
    case "memory":
      return "secondary" as const;
    case "instructions":
      return "outline" as const;
  }
}

function typeLabel(type: MigrationItem["type"]) {
  switch (type) {
    case "conversation":
      return "대화";
    case "memory":
      return "메모리";
    case "instructions":
      return "지침";
  }
}

export function StepComplete() {
  const { migrationItems, reset, setStep } = useMigrationStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const successItems = migrationItems.filter(
    (item) => item.status === "success"
  );
  const failedItems = migrationItems.filter((item) => item.status === "error");
  const totalSize = migrationItems.reduce(
    (sum, item) => sum + (item.sizeBytes ?? 0),
    0
  );

  const firstFileId = successItems[0]?.fileId ?? "file-abc123";

  const codeSnippet = `import anthropic

client = anthropic.Anthropic()

# Use uploaded files in a conversation
response = client.messages.create(
    model="claude-sonnet-4-20250514",
    max_tokens=1024,
    messages=[{
        "role": "user",
        "content": [
            {
                "type": "file",
                "source": {
                    "type": "file",
                    "file_id": "${firstFileId}",
                },
            },
            {
                "type": "text",
                "text": "이 대화 내용을 요약해주세요.",
            },
        ],
    }],
)`;

  const copyFileId = useCallback(async (fileId: string) => {
    await navigator.clipboard.writeText(fileId);
    setCopiedId(fileId);
    toast.success("복사되었습니다");
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  const copyAllFileIds = useCallback(async () => {
    const ids = successItems
      .map((item) => item.fileId)
      .filter(Boolean)
      .join("\n");
    await navigator.clipboard.writeText(ids);
    toast.success("전체 파일 ID가 복사되었습니다");
  }, [successItems]);

  const copyCode = useCallback(async () => {
    await navigator.clipboard.writeText(codeSnippet);
    setCodeCopied(true);
    toast.success("코드가 복사되었습니다");
    setTimeout(() => setCodeCopied(false), 2000);
  }, [codeSnippet]);

  const downloadManifest = useCallback(() => {
    const manifest = {
      exportDate: new Date().toISOString(),
      items: successItems.map((item) => ({
        filename: item.filename,
        fileId: item.fileId,
        type: item.type,
        sizeBytes: item.sizeBytes,
      })),
    };

    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gpt2claude-manifest-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [successItems]);

  const handleReset = useCallback(() => {
    reset();
    setStep(1);
  }, [reset, setStep]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3 py-6">
        <PartyPopper className="size-16 text-amber-500" />
        <h2 className="text-2xl font-bold tracking-tight">
          마이그레이션 완료!
        </h2>
        <p className="text-muted-foreground">
          ChatGPT 데이터가 Claude Files에 업로드되었습니다
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>결과 요약</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">전체 항목</p>
              <p className="text-2xl font-bold">{migrationItems.length}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">성공</p>
              <p className="text-2xl font-bold text-green-600">
                {successItems.length}
              </p>
            </div>
            {failedItems.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">실패</p>
                <p className="text-2xl font-bold text-red-600">
                  {failedItems.length}
                </p>
              </div>
            )}
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">총 크기</p>
              <p className="text-2xl font-bold">{formatBytes(totalSize)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {successItems.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>업로드된 파일 목록</CardTitle>
              <Button variant="outline" size="sm" onClick={copyAllFileIds}>
                <Copy />
                전체 복사
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              <div className="space-y-0">
                {successItems.map((item, index) => (
                  <div key={item.id}>
                    {index > 0 && <Separator />}
                    <div className="flex items-center gap-3 py-2.5">
                      <FileText className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {item.filename}
                      </span>
                      <Badge variant={typeBadgeVariant(item.type)}>
                        {typeLabel(item.type)}
                      </Badge>
                      {item.fileId && (
                        <button
                          onClick={() => copyFileId(item.fileId!)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border bg-muted/50 px-2 py-1 font-mono text-xs transition-colors hover:bg-muted"
                        >
                          <span className="max-w-[140px] truncate">
                            {item.fileId}
                          </span>
                          {copiedId === item.fileId ? (
                            <Check className="size-3 text-green-600" />
                          ) : (
                            <Copy className="size-3 text-muted-foreground" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Claude에서 파일 활용하기</CardTitle>
          <CardDescription>
            업로드된 파일을 Claude API에서 사용하는 예제입니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-sm leading-relaxed">
              <code>{codeSnippet}</code>
            </pre>
            <Button
              variant="outline"
              size="sm"
              className="absolute right-3 top-3"
              onClick={copyCode}
            >
              {codeCopied ? <Check /> : <Copy />}
              {codeCopied ? "복사됨" : "코드 복사"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={downloadManifest}>
          <Download />
          매니페스트 다운로드 (JSON)
        </Button>
        <Button variant="outline" onClick={handleReset}>
          <RotateCcw />
          처음부터 다시
        </Button>
      </div>
    </div>
  );
}
