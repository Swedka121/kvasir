'use client';

import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import {
  getBackendUrl,
  type RuneTestProcessingUpdate,
  type TomProcessingUpdate,
} from './tomNetwork';

export function useTomProcessingSocket() {
  const backend = useMemo(() => {
    try {
      return { url: getBackendUrl(), error: null };
    } catch (error) {
      return {
        url: null,
        error:
          error instanceof Error
            ? error.message
            : 'Unable to configure the processing connection.',
      };
    }
  }, []);
  const [isReady, setIsReady] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [updates, setUpdates] = useState<
    Record<string, TomProcessingUpdate>
  >({});
  const [runeTestUpdates, setRuneTestUpdates] = useState<
    Record<string, RuneTestProcessingUpdate>
  >({});

  useEffect(() => {
    if (!backend.url) return;

    const socket = io(backend.url, { withCredentials: true });
    socket.on('tom:ready', () => {
      setIsReady(true);
      setConnectionError(null);
    });
    socket.on('disconnect', () => setIsReady(false));
    socket.on('connect_error', (error) => {
      setIsReady(false);
      setConnectionError(error.message);
    });
    socket.on('tom:progress', (update: TomProcessingUpdate) => {
      setUpdates((current) => {
        const next = { ...current };
        delete next[update.jobId];
        next[update.jobId] = update;
        return Object.fromEntries(Object.entries(next).slice(-10));
      });
    });
    socket.on(
      'rune-test:progress',
      (update: RuneTestProcessingUpdate) => {
        setRuneTestUpdates((current) => {
          const next = { ...current };
          delete next[update.testId];
          next[update.testId] = update;
          return Object.fromEntries(Object.entries(next).slice(-10));
        });
      },
    );

    return () => {
      socket.disconnect();
    };
  }, [backend.url]);

  return {
    isReady,
    connectionError: connectionError ?? backend.error,
    updates,
    runeTestUpdates,
  };
}
