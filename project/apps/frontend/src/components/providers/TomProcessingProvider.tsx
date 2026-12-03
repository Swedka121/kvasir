'use client';

import type { PropsWithChildren } from 'react';
import { createContext, useContext } from 'react';
import { useJobProcessingSocket } from '@/network/useJobProcessingSocket';

type TomProcessingContextValue = ReturnType<typeof useJobProcessingSocket>;

const JobProcessingContext = createContext<TomProcessingContextValue | null>(
  null,
);

export function JobProcessingProvider({ children }: PropsWithChildren) {
  const processing = useJobProcessingSocket();

  return (
    <JobProcessingContext.Provider value={processing}>
      {children}
    </JobProcessingContext.Provider>
  );
}

export function useJobProcessing() {
  const processing = useContext(JobProcessingContext);
  if (!processing) {
    throw new Error(
      'useJobProcessing must be used within a JobProcessingProvider.',
    );
  }

  return processing;
}
