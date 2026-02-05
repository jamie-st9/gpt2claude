export interface ClaudeFileUploadResponse {
  id: string;
  filename: string;
  size_bytes: number;
  created_at: string;
}

export interface MigrationItem {
  type: "conversation" | "memory" | "instructions";
  id: string;
  title: string;
  filename: string;
  content: string;
  status: "pending" | "uploading" | "success" | "error";
  fileId?: string;
  error?: string;
  sizeBytes?: number;
}
