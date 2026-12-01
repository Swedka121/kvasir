import axios, { type AxiosRequestConfig } from 'axios';
import type { Icons } from '@org/types';

export type Tom = {
  id: string;
  name: string;
  icon: Icons;
  finished: boolean;
  processingStatus: 'pending' | 'processing' | 'completed';
  processingStage: TomProcessingStage | null;
  processingCurrent: number | null;
  processingTotal: number | null;
  processingMessage: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
};

export type TomRune = {
  id: string;
  title: string;
  body: string;
  open: boolean;
  createdAt: string;
  updatedAt: string;
  tomId: string;
  images: Array<{ id: string; url: string; summary: string }>;
  tests: RuneTest[];
};

export type RuneTest = {
  id: string;
  title: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errorMessage: string | null;
  processingStage: string | null;
  processingCurrent: number | null;
  processingTotal: number | null;
  processingMessage: string | null;
  createdAt: string;
  updatedAt: string;
  runeId: string;
  questions: RuneTestQuestion[];
};

export type RuneTestQuestion = {
  id: string;
  question: string;
  type: 'true_false' | 'single_choice';
  answer:
    | { type: 'true_false'; correctAnswer: boolean }
    | {
        type: 'single_choice';
        options: string[];
        correctAnswerIndex: number;
      };
  open: boolean;
  createdAt: string;
  updatedAt: string;
  runeTestId: string;
};

export type TomProcessingJob = {
  jobId: string;
  tomId: string;
};

export type TomProcessingStage =
  | 'queued'
  | 'starting'
  | 'embedding_images'
  | 'extracting_chunks'
  | 'embedding_themes'
  | 'saving_images'
  | 'completed'
  | 'failed';

export type TomProcessingUpdate = {
  jobId: string;
  tomId?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  stage: TomProcessingStage;
  current?: number;
  total?: number;
  message: string;
};

export type RuneTestProcessingUpdate = {
  jobId: string;
  testId: string;
  runeId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  stage:
    | 'queued'
    | 'starting'
    | 'generating_questions'
    | 'saving_questions'
    | 'completed'
    | 'failed';
  current: number;
  total: number;
  message: string;
};

export function getBackendUrl() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    throw new Error('NEXT_PUBLIC_BACKEND_URL is not configured.');
  }

  return backendUrl.replace(/\/+$/, '');
}

function getTomsUrl() {
  return `${getBackendUrl()}/api/toms`;
}

function getApiErrorMessage(data: unknown): string | undefined {
  if (typeof data === 'string') return data || undefined;
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return undefined;
  }

  const { message } = data;
  if (typeof message === 'string') return message;
  if (
    Array.isArray(message) &&
    message.length > 0 &&
    message.every((item) => typeof item === 'string')
  ) {
    return message.join(', ');
  }

  return undefined;
}

async function requestJson<T>(
  path = '',
  config?: AxiosRequestConfig,
): Promise<T> {
  try {
    const response = await axios.request<T>({
      ...config,
      url: `${getTomsUrl()}${path}`,
      withCredentials: true,
    });

    return response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;

    const message = getApiErrorMessage(error.response?.data);
    if (!message) throw error;

    throw new Error(message, { cause: error });
  }
}

export function getToms() {
  return requestJson<Tom[]>();
}

export function getTom(tomId: string) {
  return requestJson<Tom>(`/${encodeURIComponent(tomId)}`);
}

export function getTomRunes(tomId: string) {
  return requestJson<TomRune[]>(`/${encodeURIComponent(tomId)}/runes`);
}

export function createTomFromPdf(pdf: File) {
  const formData = new FormData();
  formData.append('pdf', pdf);

  return requestJson<TomProcessingJob>('', {
    method: 'POST',
    data: formData,
  });
}
