import type { ParsedConversation } from "./types";

export function convertToMarkdown(conversation: ParsedConversation): string {
  const exportDate = new Date(conversation.createTime * 1000).toISOString();

  const lines: string[] = [
    `# ${conversation.title}`,
    "",
    `Exported: ${exportDate}`,
    `Messages: ${conversation.messageCount}`,
    "",
    "---",
  ];

  for (const message of conversation.messages) {
    const heading = message.role === "user" ? "User" : "Assistant";
    lines.push("", `## ${heading}`, "", message.content);
  }

  return lines.join("\n");
}

export function sanitizeFilename(title: string): string {
  return title
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_{2,}/g, "_")
    .replace(/^[._]+|[._]+$/g, "")
    .slice(0, 100)
    || "untitled";
}

export function generateFilename(conversation: ParsedConversation): string {
  const sanitized = sanitizeFilename(conversation.title);
  const shortId = conversation.id.slice(0, 8);
  return `${sanitized}_${shortId}.md`;
}
