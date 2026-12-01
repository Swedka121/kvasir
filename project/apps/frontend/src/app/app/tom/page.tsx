'use client';

import * as Card from '@org/ui/components/ui/card';
import { Button } from '@org/ui/components/ui/button';
import { Spinner } from '@org/ui/components/ui/spinner';
import { useTomProcessing } from '@/components/providers/TomProcessingProvider';
import {
  tomQueryKeys,
  useTomQuery,
  useTomRunesQuery,
} from '@/network/tomQueries';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { Progress } from '@org/ui/components/ui/progress';
import { cn } from 'cn';

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <Spinner className="size-8" />
        </div>
      }
    >
      <TomPageContent />
    </Suspense>
  );
}

function TomPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const tomId = searchParams.get('id') || '';
  const tomQuery = useTomQuery(tomId);
  const tom = tomQuery.data;
  const { updates } = useTomProcessing();
  const processingUpdate = updates[tomId];
  const isFailed = processingUpdate?.status === 'failed';
  const isCompleted =
    tom?.processingStatus === 'completed' ||
    processingUpdate?.status === 'completed';
  const runesQuery = useTomRunesQuery(tomId, isCompleted);

  useEffect(() => {
    if (!tomId) router.replace('/app');
  }, [router, tomId]);

  useEffect(() => {
    if (
      processingUpdate?.status !== 'completed' &&
      processingUpdate?.status !== 'failed'
    ) {
      return;
    }

    void queryClient.invalidateQueries({ queryKey: tomQueryKeys.all });
  }, [processingUpdate, queryClient]);

  if (!tomId) return null;

  if (isFailed) {
    return (
      <section className="flex flex-col items-center gap-4 py-16">
        <h2 className="text-3xl font-bold">Tom creation failed</h2>
        <p role="alert" className="text-destructive">
          {processingUpdate.message}
        </p>
        <Button onClick={() => router.replace('/app')}>
          Upload another PDF
        </Button>
      </section>
    );
  }

  if (tomQuery.isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (tomQuery.isError || !tom) {
    return (
      <section className="flex flex-col items-center gap-4 py-16">
        <h2 className="text-3xl font-bold">Tom not found</h2>
        <p>This Tom may have expired or been removed.</p>
        <Button onClick={() => router.replace('/app')}>Back to Toms</Button>
      </section>
    );
  }

  if (!isCompleted) {
    const current = processingUpdate?.current ?? tom.processingCurrent ?? 0;
    const total = processingUpdate?.total ?? tom.processingTotal ?? 0;
    const message =
      processingUpdate?.message ??
      tom.processingMessage ??
      'Waiting for PDF processing to start.';

    return (
      <section className="h-screen flex flex-col gap-4 py-8">
        <p className="text-sm font-light">Creating Tom</p>
        <h2 className="text-3xl font-bold">{tom.name}</h2>

        {total > 0 ? (
          <div className="flex-1 w-full flex justify-center items-center flex-col gap-2">
            <Progress
              className="w-1/2"
              value={current}
              max={total}
              aria-label="PDF processing progress"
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

  if (runesQuery.isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (runesQuery.isError) {
    return (
      <p role="alert" className="text-destructive">
        Could not load this Tom`s runes.
      </p>
    );
  }

  return (
    <section className="flex-col gap-4">
      <div className="w-full h-max flex justify-between">
        <p className="text-sm font-light">Tom</p>
        <p className="text-sm font-light">
          {new Date(tom.createdAt).toLocaleString()}
        </p>
      </div>
      <h2 className="text-3xl font-bold">{tom.name}</h2>
      <div className="w-full h-max flex flex-col gap-4 mt-20">
        <h3 className="font-semibold">Runes</h3>
        {runesQuery.data?.map((rune) => (
          <Card.Card key={rune.id}>
            <Card.CardHeader>
              <Card.CardTitle>{rune.title}</Card.CardTitle>
            </Card.CardHeader>
            <Card.CardContent>
              <p className="p-2 font-light">{rune.body}</p>
              <div className="flex flex-row justify-between items-center w-full h-max mt-4">
                <h2 className="font-semibold">Tests</h2>
                <Button variant={'secondary'}>Generate test</Button>
              </div>
              <div
                className={cn(
                  'min-h-50 w-full flex p-2',
                  rune.tests.length == 0
                    ? 'items-center justify-center'
                    : 'flex-col gap-2',
                )}
              >
                {rune.tests.length == 0 ? (
                  <p>
                    Click Generate Test button to make something appear here
                  </p>
                ) : (
                  rune.tests.map((test) => (
                    <Card.Card key={test.id}></Card.Card>
                  ))
                )}
              </div>
            </Card.CardContent>
          </Card.Card>
        ))}
      </div>
    </section>
  );
}
