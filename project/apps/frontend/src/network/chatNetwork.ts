import axios from 'axios';
import { getBackendUrl } from './tomNetwork';

export type ChatRune = {
  id: string;
  title: string;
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

export type ChatCompleteEvent = {
  runeId: string;
  understandingConfidence: number;
};

export async function getChatRune(runeId: string): Promise<ChatRune> {
  try {
    const response = await axios.get<ChatRune>(
      `${getBackendUrl()}/api/chat/runes/${encodeURIComponent(runeId)}`,
      { withCredentials: true },
    );
    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;

    const data: unknown = error.response?.data;
    if (
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof data.message === 'string'
    ) {
      throw new Error(data.message, { cause: error });
    }

    throw error;
  }
}
