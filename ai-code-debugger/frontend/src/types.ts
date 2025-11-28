export interface ExecutionResponse {
  success: boolean;
  output: string;
  error: string;
}

export interface ExecutionRecord extends ExecutionResponse {
  id: string;
  timestamp: string;
}

export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  status?: 'error';
}

export interface ChatContextPayload {
  language: string;
  code: string;
  errorDescription?: string;
  latestResult?: ExecutionRecord;
}

export interface ChatResponse {
  response: string;
}
