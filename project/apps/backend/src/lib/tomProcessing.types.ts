export enum TomProcessingState {
  Pending = 'pending',
  Processing = 'processing',
  Completed = 'completed',
}

export type TomProcessingStatus =
  'queued' | 'processing' | 'completed' | 'failed';

export type TomProcessingStage =
  | 'queued'
  | 'starting'
  | 'embedding_images'
  | 'extracting_chunks'
  | 'embedding_themes'
  | 'saving_images'
  | 'completed'
  | 'failed';

export type TomProcessingProgress = {
  stage: Extract<
    TomProcessingStage,
    | 'extracting_chunks'
    | 'embedding_themes'
    | 'saving_images'
    | 'embedding_images'
  >;
  current: number;
  total: number;
  message: string;
};

export type TomProcessingProgressHandler = (
  progress: TomProcessingProgress,
) => void | Promise<void>;

export type TomProcessingUpdate = {
  jobId: string;
  status: TomProcessingStatus;
  stage: TomProcessingStage;
  current?: number;
  total?: number;
  message: string;
  tomId?: string;
};

export type RuneTestProcessingStatus =
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed';

export type RuneTestProcessingStage =
  | 'queued'
  | 'starting'
  | 'generating_questions'
  | 'saving_questions'
  | 'completed'
  | 'failed';

export type RuneTestProcessingUpdate = {
  jobId: string;
  testId: string;
  runeId: string;
  status: RuneTestProcessingStatus;
  stage: RuneTestProcessingStage;
  current: number;
  total: number;
  message: string;
};
