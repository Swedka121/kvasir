'use client';

import type { PropsWithChildren } from 'react';
import { createContext, useContext } from 'react';
import { useTomProcessingSocket } from '@/network/useTomProcessingSocket';

type TomProcessingContextValue = ReturnType<typeof useTomProcessingSocket>;

const TomProcessingContext =
  createContext<TomProcessingContextValue | null>(null);

export function TomProcessingProvider({ children }: PropsWithChildren) {
  const processing = useTomProcessingSocket();

  return (
    <TomProcessingContext.Provider value={processing}>
      {children}
    </TomProcessingContext.Provider>
  );
}

export function useTomProcessing() {
  const processing = useContext(TomProcessingContext);
  if (!processing) {
    throw new Error(
      'useTomProcessing must be used within a TomProcessingProvider.',
    );
  }

  return processing;
}
