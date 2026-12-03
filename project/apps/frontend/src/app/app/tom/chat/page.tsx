'use client';

import { Button } from '@org/ui/components/ui/button';
import {
  InputGroup,
  InputGroupButton,
  InputGroupTextarea,
} from '@org/ui/components/ui/input-group';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@org/ui/components/ui/message-scroller';
import {
  Bubble,
  BubbleContent,
} from '@org/ui/components/ui/bubble';
import {
  Message,
  MessageContent,
  MessageHeader,
} from '@org/ui/components/ui/message';
import { Spinner } from '@org/ui/components/ui/spinner';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import { useChatRuneQuery } from '@/network/chatQueries';
import { useFeynmanChatSocket } from '@/network/useFeynmanChatSocket';
import type { ChatAiMessage } from '@/network/chatNetwork';

type ChatMessageView =
  | { id: string; sender: 'user'; body: string }
  | (ChatAiMessage & { id: string });

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spinner className="size-8" />
        </div>
      }
    >
      <ChatPageContent />
    </Suspense>
  );
}

function ChatPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const runeId = searchParams.get('runeId') ?? '';
  const runeQuery = useChatRuneQuery(runeId);

  if (!runeId) {
    return (
      <ChatError
        title="Choose a rune to chat about"
        message="Open Feynman chat from one of your runes to start a focused conversation."
        onBack={() => router.back()}
      />
    );
  }

  if (
    runeQuery.isSessionPending ||
    (runeQuery.isPending && runeQuery.isAuthenticated)
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (!runeQuery.isAuthenticated) {
    return (
      <ChatError
        title="Sign in to start chatting"
        message="Your session is required to retrieve study material for this rune."
        onBack={() => router.replace('/login')}
      />
    );
  }

  if (runeQuery.isError || !runeQuery.data) {
    return (
      <ChatError
        title="Could not load this rune"
        message={
          runeQuery.error instanceof Error
            ? runeQuery.error.message
            : 'This rune may be unavailable.'
        }
        onBack={() => router.replace('/app')}
      />
    );
  }

  return (
    <FeynmanChat
      key={runeId}
      runeId={runeId}
      runeTitle={runeQuery.data.title}
    />
  );
}

function FeynmanChat({
  runeId,
  runeTitle,
}: {
  runeId: string;
  runeTitle: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState('');
  const {
    messages,
    connectionState,
    isSending,
    error,
    completion,
    sendMessage,
  } = useFeynmanChatSocket(runeId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendMessage(draft)) setDraft('');
  }

  return (
    <main className="mx-auto flex h-screen w-full max-w-4xl flex-col gap-4 overflow-hidden p-4 md:p-8">
      <header className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to Toms"
          onClick={() => router.push('/app')}
        >
          <ArrowLeft />
        </Button>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Feynman chat</p>
          <h1 className="truncate text-2xl font-bold">{runeTitle}</h1>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <header className="border-b pb-4">
          <h2 className="font-heading text-base font-medium">
            Teach the theme in your own words
          </h2>
          <p className="text-sm text-muted-foreground">
            Teach me this theme. I’ll respond as a curious beginner and ask
            questions when I need clarification.
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-hidden">
          {messages.length === 0 && !isSending ? (
            <p className="flex h-full items-center justify-center px-6 text-center text-muted-foreground">
              Start by teaching me {runeTitle} in your own words.
            </p>
          ) : (
            <MessageScrollerProvider>
              <MessageScroller>
                <MessageScrollerViewport>
                  <MessageScrollerContent
                    aria-busy={isSending}
                    className="p-4"
                  >
                    {messages.map((message) => (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={message.sender === 'user'}
                      >
                        <ChatBubble message={message} />
                      </MessageScrollerItem>
                    ))}
                    {isSending ? (
                      <MessageScrollerItem
                        messageId={`pending-${runeId}`}
                        key={`pending-${runeId}`}
                      >
                        <div
                          role="status"
                          className="flex items-center gap-2 text-sm"
                        >
                          <Spinner className="size-4" />
                          Learner is thinking…
                        </div>
                      </MessageScrollerItem>
                    ) : null}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
          )}
        </div>

        {completion ? (
          <div
            className="flex items-center gap-2 border-t px-4 py-3 text-sm text-green-700"
            role="status"
          >
            <CheckCircle2 className="size-4" />
            You demonstrated a strong understanding of this theme (confidence{' '}
            {completion.understandingConfidence}%).
          </div>
        ) : null}

        {error ? (
          <p
            className="border-t px-4 py-2 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <form className="border-t pt-4" onSubmit={handleSubmit}>
          <InputGroup className="h-auto min-h-16">
            <InputGroupTextarea
              aria-label="Your explanation"
              placeholder="Teach me what you know about this theme…"
              value={draft}
              maxLength={4000}
              disabled={connectionState !== 'ready' || isSending}
              onChange={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <InputGroupButton
              type="submit"
              size="icon-sm"
              aria-label="Send message"
              disabled={
                connectionState !== 'ready' || isSending || !draft.trim()
              }
            >
              <Send />
            </InputGroupButton>
          </InputGroup>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>
              {connectionState === 'ready'
                ? 'Connected'
                : connectionState === 'connecting'
                  ? 'Connecting to chat…'
                  : connectionState === 'disconnected'
                    ? 'Disconnected'
                    : 'Connection error'}
            </span>
            <span>Enter to send · Shift+Enter for a new line</span>
          </div>
        </form>
      </div>
    </main>
  );
}

function ChatBubble({ message }: { message: ChatMessageView }) {
  const isUser = message.sender === 'user';
  const aiMessage = message.sender === 'ai' ? message : null;

  return (
    <Message align={isUser ? 'end' : 'start'}>
      <MessageContent className="max-w-[90%]">
        <MessageHeader className={isUser ? 'justify-end' : undefined}>
          {isUser ? 'You' : 'Learner'}
        </MessageHeader>
        <Bubble
          variant={isUser ? 'default' : 'muted'}
          className="max-w-full"
        >
          <BubbleContent className="whitespace-pre-wrap">
            {message.body}
          </BubbleContent>
        </Bubble>
        {aiMessage ? (
          <>
            <p className="px-3 text-xs text-muted-foreground">
              Understanding confidence: {aiMessage.understandingConfidence}%
            </p>
            {aiMessage.usedRagItems.length > 0 ? (
              <details className="px-3 text-xs">
                <summary className="cursor-pointer">
                  Study sources ({aiMessage.usedRagItems.length})
                </summary>
                <ul className="mt-2 list-disc space-y-2 pl-4">
                  {aiMessage.usedRagItems.map((item) => (
                    <li key={`${item.type}-${item.id}`}>
                      <span className="font-medium">
                        {item.type === 'text' ? 'Rune text' : 'Image summary'}
                      </span>
                      <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                        {item.content}
                      </p>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <p className="px-3 text-xs text-muted-foreground">
                No matching study sources were found.
              </p>
            )}
          </>
        ) : null}
      </MessageContent>
    </Message>
  );
}

function ChatError({
  title,
  message,
  onBack,
}: {
  title: string;
  message: string;
  onBack: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">{title}</h1>
          <p className="text-muted-foreground">{message}</p>
        </div>
        <Button onClick={onBack}>Back to Toms</Button>
      </div>
    </main>
  );
}
