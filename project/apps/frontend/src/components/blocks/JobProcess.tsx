'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Button } from '@org/ui/components/ui/button';
import { Progress } from '@org/ui/components/ui/progress';
import { Spinner } from '@org/ui/components/ui/spinner';
import { useTomProcessing } from '@/components/providers/TomProcessingProvider';
import { useJobQuery } from '@/network/tomQueries';

type JobProcessProps = {
  jobId: string | null;
  onSettled?: () => void;
  children: ReactNode;
};

export default function JobProcess({
  jobId,
  onSettled,
  children,
}: JobProcessProps) {
  const activeJobId = jobId ?? '';
  const jobQuery = useJobQuery(activeJobId);
  const { updates } = useTomProcessing();
  const processingUpdate = updates[activeJobId];
  const isFailed =
    processingUpdate?.status === 'failed' ||
    jobQuery.data?.status === 'failed';
  const isCompleted =
    !activeJobId ||
    jobQuery.data?.status === 'completed' ||
    processingUpdate?.status === 'completed';
  const isSettled = activeJobId.length > 0 && (isFailed || isCompleted);

  useEffect(() => {
    if (isSettled) onSettled?.();
  }, [isSettled, onSettled]);

  if (!activeJobId) return children;

  if (isFailed) {
    return (
      <section className="flex flex-col items-center gap-4 py-16">
        <h2 className="text-3xl font-bold">Job failed</h2>
        <p role="alert" className="text-destructive">
          {processingUpdate?.message ??
            jobQuery.data?.errorMessage ??
            'Job processing failed.'}
        </p>
      </section>
    );
  }

  if (isCompleted) return children;

  if (jobQuery.isError) {
    return (
      <section className="flex flex-col items-center gap-4 py-16">
        <h2 className="text-3xl font-bold">Could not load job status</h2>
        <p role="alert" className="text-destructive">
          {jobQuery.error instanceof Error
            ? jobQuery.error.message
            : 'An unexpected error occurred while loading this job.'}
        </p>
        <Button onClick={() => void jobQuery.refetch()}>Retry</Button>
      </section>
    );
  }

  const current = processingUpdate?.current ?? jobQuery.data?.current ?? 0;
  const total = processingUpdate?.total ?? jobQuery.data?.total ?? 0;
  const message =
    processingUpdate?.message ??
    jobQuery.data?.message ??
    'Waiting for processing to start.';

  return (
    <section className="h-screen flex flex-col gap-4 py-8">
      {total > 0 ? (
        <div className="flex-1 w-full flex justify-center items-center flex-col gap-2">
          <Progress
            className="w-1/2"
            value={current}
            max={total}
            aria-label="Job processing progress"
          />
          <p
            role="status"
            aria-live="polite"
            className="text-sm font-light w-1/2"
          >
            {message}
          </p>
        </div>
      ) : (
        <div className="flex-1 w-full flex justify-center items-center">
          <Spinner />
        </div>
      )}
    </section>
  );
}
