'use client';

import * as Card from '@org/ui/components/ui/card';
import { Button } from '@org/ui/components/ui/button';
import { Spinner } from '@org/ui/components/ui/spinner';
import { cn } from 'cn';
import { Suspense, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  tomQueryKeys,
  useTomQuery,
  useTomRunesQuery,
} from '@/network/tomQueries';
import type { Tom } from '@/network/tomNetwork';
import JobProcess from '@/components/blocks/JobProcess';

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
  const requestedJobId = searchParams.get('jobId');
  const tomQuery = useTomQuery(tomId);
  const tom = tomQuery.data;
  const invalidateToms = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: tomQueryKeys.all });
  }, [queryClient]);

  useEffect(() => {
    if (!tomId) router.replace('/app');
  }, [router, tomId]);

  if (!tomId) return null;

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

  return (
    <JobProcess jobId={requestedJobId || tom.jobId} onSettled={invalidateToms}>
      <TomContent tom={tom} />
    </JobProcess>
  );
}

function TomContent({ tom }: { tom: Tom }) {
  const runesQuery = useTomRunesQuery(tom.id);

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
        Could not load this Tom&apos;s runes.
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
                <Button variant="secondary">Generate test</Button>
              </div>
              <div
                className={cn(
                  'min-h-50 w-full flex p-2',
                  rune.tests.length === 0
                    ? 'items-center justify-center'
                    : 'flex-col gap-2',
                )}
              >
                {rune.tests.length === 0 ? (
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
