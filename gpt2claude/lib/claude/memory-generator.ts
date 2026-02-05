export function generateMemoryDocument(memories: string[]): string {
  const lines: string[] = [
    "# ChatGPT Memories",
    "",
    `Total memories: ${memories.length}`,
    "",
    "---",
    "",
  ];

  for (const memory of memories) {
    lines.push(`- ${memory}`);
  }

  return lines.join("\n");
}

export function generateInstructionsDocument(
  aboutMe: string,
  responsePreferences: string
): string {
  const lines: string[] = [
    "# Custom Instructions",
    "",
  ];

  if (aboutMe) {
    lines.push("## About Me", "", aboutMe, "");
  }

  if (responsePreferences) {
    lines.push("## Response Preferences", "", responsePreferences, "");
  }

  return lines.join("\n");
}
