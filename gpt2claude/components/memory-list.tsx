"use client";

import { useMigrationStore } from "@/hooks/use-migration-store";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export function MemoryList() {
  const {
    memories,
    includeMemories,
    setIncludeMemories,
    customInstructions,
    includeInstructions,
    setIncludeInstructions,
  } = useMigrationStore();

  const hasMemories = memories.length > 0;
  const hasInstructions =
    customInstructions.aboutMe.trim() !== "" ||
    customInstructions.responsePreferences.trim() !== "";
  const hasAnything = hasMemories || hasInstructions;

  if (!hasAnything) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        추가 항목이 없습니다. Step 2에서 입력할 수 있습니다.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {hasMemories && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="include-memories"
              checked={includeMemories}
              onCheckedChange={(checked) =>
                setIncludeMemories(checked === true)
              }
            />
            <Label htmlFor="include-memories" className="cursor-pointer">
              메모리 포함 ({memories.length}개 항목)
            </Label>
          </div>
          {includeMemories && (
            <ul className="ml-6 space-y-1">
              {memories.slice(0, 5).map((memory, index) => (
                <li
                  key={index}
                  className="text-xs text-muted-foreground truncate"
                >
                  {memory}
                </li>
              ))}
              {memories.length > 5 && (
                <li className="text-xs text-muted-foreground">
                  ...외 {memories.length - 5}개 항목
                </li>
              )}
            </ul>
          )}
        </div>
      )}

      {hasInstructions && (
        <div className="flex items-center gap-2">
          <Checkbox
            id="include-instructions"
            checked={includeInstructions}
            onCheckedChange={(checked) =>
              setIncludeInstructions(checked === true)
            }
          />
          <Label htmlFor="include-instructions" className="cursor-pointer">
            Custom Instructions 포함
          </Label>
        </div>
      )}
    </div>
  );
}
