"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, FileArchive, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMigrationStore } from "@/hooks/use-migration-store";
import { useDropZone } from "@/hooks/use-drop-zone";
import { parseZipFile } from "@/lib/chatgpt/parser";

export function StepUpload() {
  const { conversations, setConversations, setStep } = useMigrationStore();
  const { isDragging, handleDragOver, handleDragLeave, handleDrop } =
    useDropZone();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);

  const hasConversations = conversations.length > 0;

  const processFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith(".zip")) {
        toast.error("ZIP 파일만 업로드할 수 있습니다.");
        return;
      }

      setIsParsing(true);
      try {
        const result = await parseZipFile(file);
        setConversations(result.conversations);
        toast.success(
          `${result.conversations.length}개 대화를 성공적으로 파싱했습니다.`
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "ZIP 파일을 처리하는 중 오류가 발생했습니다.";
        toast.error(message);
      } finally {
        setIsParsing(false);
      }
    },
    [setConversations]
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        processFile(file);
      }
    },
    [processFile]
  );

  const handleDropZone = useCallback(
    (e: React.DragEvent) => {
      handleDrop(e, processFile);
    },
    [handleDrop, processFile]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>ChatGPT 데이터 업로드</CardTitle>
        <CardDescription>
          ChatGPT에서 내보낸 ZIP 파일을 업로드하세요.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div
          role="button"
          tabIndex={0}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDropZone}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-12 transition-colors cursor-pointer ${
            isDragging
              ? "border-primary bg-primary/5"
              : hasConversations
                ? "border-green-500/50 bg-green-500/5"
                : "border-muted-foreground/25 hover:border-muted-foreground/50"
          }`}
        >
          {isParsing ? (
            <>
              <Loader2 className="size-12 text-muted-foreground animate-spin" />
              <p className="text-sm text-muted-foreground">
                파일을 분석하고 있습니다...
              </p>
            </>
          ) : hasConversations ? (
            <>
              <CheckCircle2 className="size-12 text-green-500" />
              <div className="text-center space-y-1">
                <p className="text-sm font-medium">
                  {conversations.length}개 대화를 찾았습니다
                </p>
                <p className="text-xs text-muted-foreground">
                  다른 파일을 업로드하려면 클릭하거나 드래그하세요.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-full bg-muted p-4">
                {isDragging ? (
                  <FileArchive className="size-8 text-primary" />
                ) : (
                  <Upload className="size-8 text-muted-foreground" />
                )}
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm font-medium">
                  ZIP 파일을 드래그하거나 클릭하여 업로드
                </p>
                <p className="text-xs text-muted-foreground">
                  ChatGPT Settings &gt; Data Controls &gt; Export data
                </p>
              </div>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip"
            onChange={handleFileInputChange}
            className="hidden"
            aria-label="ZIP 파일 업로드"
          />
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() => setStep(2)}
            disabled={!hasConversations}
          >
            다음
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
