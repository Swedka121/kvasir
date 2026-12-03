'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { getBackendUrl } from './tomNetwork';
import type { ChatAiMessage, ChatCompleteEvent } from './chatNetwork';

type ChatMessage =
  | { id: string; sender: 'user'; body: string }
  | (ChatAiMessage & { id: string });

type ChatConnectionState = 'connecting' | 'ready' | 'disconnected' | 'error';

export function useFeynmanChatSocket(runeId: string) {
  const backend = useMemo(() => {
    try {
      return { url: getBackendUrl(), error: null };
    } catch (connectionError) {
      return {
        url: null,
        error:
          connectionError instanceof Error
            ? connectionError.message
            : 'Unable to configure the chat connection.',
      };
    }
  }, []);
  const socketRef = useRef<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connectionState, setConnectionState] = useState<ChatConnectionState>(
    backend.url ? 'connecting' : 'error',
  );
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(backend.error);
  const [completion, setCompletion] = useState<ChatCompleteEvent | null>(null);

  useEffect(() => {
    if (!backend.url) return;

    const socket = io(`${backend.url}/chat`, {
      autoConnect: false,
      withCredentials: true,
      auth: { runeId },
      path: '/chat',
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setError(null);
    });
    socket.on('chat:ready', () => {
      setConnectionState('ready');
      setError(null);
    });
    socket.on('chat:send', (message: ChatAiMessage) => {
      setMessages((current) => [
        ...current,
        { ...message, id: crypto.randomUUID() },
      ]);
      setIsSending(false);
    });
    socket.on('chat:complete', (event: ChatCompleteEvent) => {
      setCompletion(event);
    });
    socket.on('chat:error', (event: { message?: string }) => {
      setError(event.message ?? 'The chat could not process your message.');
      setIsSending(false);
    });
    socket.on('connect_error', (connectionError: Error) => {
      setConnectionState('error');
      setError(connectionError.message);
      setIsSending(false);
    });
    socket.on('disconnect', () => {
      setConnectionState('disconnected');
      setIsSending(false);
    });

    socket.connect();
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [backend.url, runeId]);

  const sendMessage = useCallback(
    (body: string) => {
      const normalizedBody = body.trim();
      const socket = socketRef.current;
      if (
        !normalizedBody ||
        !socket?.connected ||
        connectionState !== 'ready' ||
        isSending
      ) {
        return false;
      }

      setError(null);
      setIsSending(true);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          sender: 'user',
          body: normalizedBody,
        },
      ]);
      socket.emit('chat:send', { sender: 'user', body: normalizedBody });
      return true;
    },
    [connectionState, isSending],
  );

  return {
    messages,
    connectionState,
    isSending,
    error: error ?? backend.error,
    completion,
    sendMessage,
  };
}
