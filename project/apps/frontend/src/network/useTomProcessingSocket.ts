'use client';

import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import {
  getBackendUrl,
  type JobProcessingUpdate,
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
  const [updates, setUpdates] = useState<Record<string, JobProcessingUpdate>>(
    {},
  );

  useEffect(() => {
    if (!backend.url) return;

    const socket = io(backend.url, { withCredentials: true });
    const handleReady = () => {
      setIsReady(true);
      setConnectionError(null);
    };
    socket.on('job:ready', handleReady);
    socket.on('disconnect', () => setIsReady(false));
    socket.on('connect_error', (error) => {
      setIsReady(false);
      setConnectionError(error.message);
    });
    socket.on('job:progress', (update: JobProcessingUpdate) => {
      setUpdates((current) => {
        const next = { ...current };
        delete next[update.jobId];
        next[update.jobId] = update;
        return Object.fromEntries(Object.entries(next).slice(-10));
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [backend.url]);

  return {
    isReady,
    connectionError: connectionError ?? backend.error,
    updates,
  };
}
