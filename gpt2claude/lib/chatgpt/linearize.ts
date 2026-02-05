import type { ChatGPTExport, ChatGPTNode, LinearMessage } from "./types";

function extractTextContent(node: ChatGPTNode): string {
  const message = node.message;
  if (!message || !message.content || !message.content.parts) {
    return "";
  }

  return message.content.parts
    .filter((part): part is string => typeof part === "string")
    .join("\n")
    .trim();
}

function buildParentChain(
  mapping: Record<string, ChatGPTNode>,
  currentNodeId: string
): ChatGPTNode[] {
  const chain: ChatGPTNode[] = [];
  let nodeId: string | null = currentNodeId;

  while (nodeId) {
    const node: ChatGPTNode | undefined = mapping[nodeId];
    if (!node) break;
    chain.push(node);
    nodeId = node.parent;
  }

  return chain.reverse();
}

export function linearize(conversation: ChatGPTExport): LinearMessage[] {
  const chain = buildParentChain(conversation.mapping, conversation.current_node);

  const messages: LinearMessage[] = [];

  for (const node of chain) {
    if (!node.message) continue;

    const role = node.message.author.role;
    if (role !== "user" && role !== "assistant") continue;

    const content = extractTextContent(node);
    if (!content) continue;

    messages.push({
      role,
      content,
      timestamp: node.message.create_time,
    });
  }

  return messages;
}
