import JSZip from "jszip";
import type { ChatGPTExport, ParsedConversation } from "./types";
import { linearize } from "./linearize";

export class ChatGPTParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChatGPTParseError";
  }
}

export async function parseZipFile(
  file: File
): Promise<{ conversations: ParsedConversation[]; rawCount: number }> {
  const zip = await JSZip.loadAsync(file);

  const conversationsFile = zip.file("conversations.json");
  if (!conversationsFile) {
    throw new ChatGPTParseError(
      "conversations.json not found in the ZIP archive"
    );
  }

  const rawJson = await conversationsFile.async("string");

  let rawConversations: ChatGPTExport[];
  try {
    rawConversations = JSON.parse(rawJson);
  } catch {
    throw new ChatGPTParseError(
      "Failed to parse conversations.json: invalid JSON"
    );
  }

  if (!Array.isArray(rawConversations)) {
    throw new ChatGPTParseError(
      "conversations.json does not contain a JSON array"
    );
  }

  const conversations: ParsedConversation[] = rawConversations.map(
    (raw) => {
      const messages = linearize(raw);
      return {
        id: raw.conversation_id,
        title: raw.title || "Untitled",
        createTime: raw.create_time,
        updateTime: raw.update_time,
        messageCount: messages.length,
        messages,
      };
    }
  );

  return {
    conversations,
    rawCount: rawConversations.length,
  };
}
