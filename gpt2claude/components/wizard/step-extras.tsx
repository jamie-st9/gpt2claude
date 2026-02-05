"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useMigrationStore } from "@/hooks/use-migration-store";

export function StepExtras() {
  const { memories, setMemories, customInstructions, setCustomInstructions, setStep } =
    useMigrationStore();

  const [memoriesText, setMemoriesText] = useState(memories.join("\n"));
  const [aboutMe, setAboutMe] = useState(customInstructions.aboutMe);
  const [responsePreferences, setResponsePreferences] = useState(
    customInstructions.responsePreferences
  );

  const memoryCount = memoriesText
    .split("\n")
    .filter((line) => line.trim().length > 0).length;

  const handleMemoriesChange = (value: string) => {
    setMemoriesText(value);
    const lines = value
      .split("\n")
      .filter((line) => line.trim().length > 0);
    setMemories(lines);
  };

  const handleAboutMeChange = (value: string) => {
    setAboutMe(value);
    setCustomInstructions({ aboutMe: value, responsePreferences });
  };

  const handleResponsePreferencesChange = (value: string) => {
    setResponsePreferences(value);
    setCustomInstructions({ aboutMe, responsePreferences: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>추가 데이터 (선택사항)</CardTitle>
        <CardDescription>
          메모리와 Custom Instructions를 추가하면 Claude가 더 잘 이해할 수
          있습니다.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="memories">ChatGPT 메모리</Label>
            <p className="text-xs text-muted-foreground">
              ChatGPT의 메모리 내용을 복사하여 붙여넣으세요 (줄 단위로
              파싱됩니다)
            </p>
          </div>
          <textarea
            id="memories"
            value={memoriesText}
            onChange={(e) => handleMemoriesChange(e.target.value)}
            placeholder="메모리 항목을 한 줄씩 붙여넣으세요..."
            rows={6}
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none resize-y"
          />
          {memoryCount > 0 && (
            <p className="text-xs text-muted-foreground">
              {memoryCount}개 메모리 항목
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Custom Instructions</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="about-me" className="text-xs font-normal text-muted-foreground">
              About Me (What would you like ChatGPT to know about you?)
            </Label>
            <textarea
              id="about-me"
              value={aboutMe}
              onChange={(e) => handleAboutMeChange(e.target.value)}
              placeholder="자신에 대해 ChatGPT에 알려준 내용을 붙여넣으세요..."
              rows={4}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none resize-y"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="response-prefs" className="text-xs font-normal text-muted-foreground">
              Response Preferences (How would you like ChatGPT to respond?)
            </Label>
            <textarea
              id="response-prefs"
              value={responsePreferences}
              onChange={(e) =>
                handleResponsePreferencesChange(e.target.value)
              }
              placeholder="응답 스타일에 대한 설정을 붙여넣으세요..."
              rows={4}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none resize-y"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setStep(1)}>
            이전
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => setStep(3)}
            >
              건너뛰기
            </Button>
            <Button onClick={() => setStep(3)}>
              다음
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
