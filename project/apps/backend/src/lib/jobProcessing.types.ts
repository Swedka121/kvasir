import { JobStatus } from '../entities/job';

export type JobProcessingUpdate = {
  jobId: string;
  status: JobStatus;
  stage: string;
  message: string;
  current?: number;
  total?: number;
};

export type JobDetails = JobProcessingUpdate & {
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
};
