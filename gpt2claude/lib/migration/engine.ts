import { RateLimiter } from "./rate-limiter";
import type { MigrationItem } from "./types";

interface MigrationCallbacks {
  onItemStart: (id: string) => void;
  onItemSuccess: (id: string, fileId: string, sizeBytes: number) => void;
  onItemError: (id: string, error: string) => void;
  onComplete: () => void;
}

const MAX_RETRIES = 3;
const BACKOFF_BASE_MS = 1000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function uploadWithRetry(
  item: MigrationItem,
  apiKey: string,
): Promise<{ fileId: string; sizeBytes: number }> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch("/api/upload-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey,
          filename: item.filename,
          content: item.content,
        }),
      });

      if (response.status === 401) {
        const data = await response.json();
        throw new Error(data.error || "API key is invalid");
      }

      if (response.status === 429) {
        const data = await response.json();
        const retryAfter = data.retryAfter || 5;
        await sleep(retryAfter * 1000);
        continue;
      }

      if (response.status >= 500) {
        const data = await response.json().catch(() => ({}));
        lastError = new Error(
          (data as { error?: string }).error || `Server error (${response.status})`,
        );
        if (attempt < MAX_RETRIES) {
          await sleep(BACKOFF_BASE_MS * Math.pow(2, attempt));
          continue;
        }
        throw lastError;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          (data as { error?: string }).error || `HTTP ${response.status}`,
        );
      }

      const data = await response.json();
      return { fileId: data.fileId, sizeBytes: data.sizeBytes };
    } catch (error) {
      if (
        error instanceof TypeError &&
        error.message.includes("fetch")
      ) {
        lastError = new Error("Network error");
        if (attempt < MAX_RETRIES) {
          await sleep(BACKOFF_BASE_MS * Math.pow(2, attempt));
          continue;
        }
      }
      throw error;
    }
  }

  throw lastError || new Error("Upload failed after retries");
}

export async function runMigration(
  items: MigrationItem[],
  apiKey: string,
  callbacks: MigrationCallbacks,
): Promise<void> {
  const limiter = new RateLimiter(80, 60_000);

  for (const item of items) {
    await limiter.waitForSlot();
    callbacks.onItemStart(item.id);

    try {
      const { fileId, sizeBytes } = await uploadWithRetry(item, apiKey);
      callbacks.onItemSuccess(item.id, fileId, sizeBytes);
    } catch (error) {
      callbacks.onItemError(
        item.id,
        error instanceof Error ? error.message : "Unknown error",
      );
    }
  }

  callbacks.onComplete();
}

export async function retrySingleItem(
  item: MigrationItem,
  apiKey: string,
  callbacks: Pick<MigrationCallbacks, "onItemStart" | "onItemSuccess" | "onItemError">,
): Promise<void> {
  callbacks.onItemStart(item.id);

  try {
    const { fileId, sizeBytes } = await uploadWithRetry(item, apiKey);
    callbacks.onItemSuccess(item.id, fileId, sizeBytes);
  } catch (error) {
    callbacks.onItemError(
      item.id,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
}
