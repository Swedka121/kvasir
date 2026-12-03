import axios, { type AxiosRequestConfig } from 'axios';
import type { Icons } from '@org/types';

export type Tom = {
  id: string;
  name: string;
  icon: Icons;
  finished: boolean;
  jobId: string | null;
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
  errorMessage: string | null;
  jobId: string | null;
  createdAt: string;
  updatedAt: string;
  runeId: string;
  questions: RuneTestQuestion[];
};

export type GeneratedRuneTest = Pick<
  RuneTest,
  'id' | 'title' | 'createdAt' | 'updatedAt'
> & {
  jobId: string;
};

type RuneTestQuestionBase = {
  id: string;
  question: string;
  open: boolean;
  createdAt: string;
  updatedAt: string;
  runeTestId: string;
};

export type RuneTestQuestion = RuneTestQuestionBase &
  (
    | {
        type: 'true_false';
        answer: { type: 'true_false'; correctAnswer: boolean };
      }
    | {
        type: 'single_choice';
        answer: {
          type: 'single_choice';
          options: string[];
          correctAnswerIndex: number;
        };
      }
  );

export type TomProcessingJob = {
  jobId: string;
  tomId: string;
};

export type JobProcessingUpdate = {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  stage: string;
  message: string;
  current?: number;
  total?: number;
};

export type Job = JobProcessingUpdate & {
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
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

function getJobsUrl() {
  return `${getBackendUrl()}/api/jobs`;
}

function getRuneQuestionsUrl() {
  return `${getBackendUrl()}/api`;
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

async function requestJsonFrom<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  try {
    const response = await axios.request<T>({
      ...config,
      url,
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

function requestJson<T>(path = '', config?: AxiosRequestConfig) {
  return requestJsonFrom<T>(`${getTomsUrl()}${path}`, config);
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

export function getJob(jobId: string) {
  return requestJsonFrom<Job>(
    `${getJobsUrl()}/${encodeURIComponent(jobId)}`,
  );
}

export function generateRuneQuestions(runeId: string) {
  return requestJsonFrom<GeneratedRuneTest>(
    `${getRuneQuestionsUrl()}/runes/${encodeURIComponent(runeId)}/questions`,
    { method: 'POST' },
  );
}

export function getRuneTest(testId: string) {
  return requestJsonFrom<RuneTest>(
    `${getRuneQuestionsUrl()}/rune-tests/${encodeURIComponent(testId)}`,
  );
}

export function createTomFromPdf(pdf: File) {
  const formData = new FormData();
  formData.append('pdf', pdf);

  return requestJson<TomProcessingJob>('', {
    method: 'POST',
    data: formData,
  });
}
