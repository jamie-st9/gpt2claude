export interface ChatGPTExport {
  title: string;
  create_time: number;
  update_time: number;
  mapping: Record<string, ChatGPTNode>;
  current_node: string;
  conversation_id: string;
}

export interface ChatGPTNode {
  id: string;
  message: ChatGPTMessage | null;
  parent: string | null;
  children: string[];
}

export interface ChatGPTMessage {
  id: string;
  author: {
    role: "system" | "user" | "assistant" | "tool";
  };
  content: {
    content_type: string;
    parts: (string | object)[];
  };
  create_time: number | null;
  metadata: Record<string, unknown>;
}

export interface LinearMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number | null;
}

export interface ParsedConversation {
  id: string;
  title: string;
  createTime: number;
  updateTime: number;
  messageCount: number;
  messages: LinearMessage[];
}
