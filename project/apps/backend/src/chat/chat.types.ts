export type ChatHistoryMessage = {
  sender: 'user' | 'ai';
  body: string;
};

export type ChatRagItem = {
  id: string;
  type: 'text' | 'image_summary';
  content: string;
  similarity: number;
};

export type ChatAiMessage = {
  sender: 'ai';
  body: string;
  usedRagItems: ChatRagItem[];
  understandingConfidence: number;
};

export type ChatSendPayload = {
  sender: 'user';
  body: string;
};
