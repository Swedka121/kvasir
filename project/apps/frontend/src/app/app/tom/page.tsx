'use client';

import * as Card from '@org/ui/components/ui/card';
import { Button } from '@org/ui/components/ui/button';
import { Spinner } from '@org/ui/components/ui/spinner';
import { cn } from 'cn';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  tomQueryKeys,
  useGenerateRuneQuestionsMutation,
  useTomQuery,
  useTomRunesQuery,
} from '@/network/tomQueries';
import type { Tom, TomRune } from '@/network/tomNetwork';
import JobProcess from '@/components/blocks/JobProcess';
import { ArrowDown, ArrowUp, MessageCircle } from 'lucide-react';
import Grainient from '@org/ui/components/Grainient';
import { uuidToFiveShades } from '@/lib/colorFromUUID';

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

function RuneCard(rune: TomRune) {
  const [opened, setOpened] = useState(false);
  const router = useRouter();
  const generateQuestions = useGenerateRuneQuestionsMutation();

  return (
    <Card.Card key={rune.id}>
      <Card.CardHeader className="flex flex-row justify-between items-center">
        <Card.CardTitle>{rune.title}</Card.CardTitle>
        <div className="flex flex-row gap-2 items-center">
          <Button
            variant="secondary"
            onClick={() =>
              router.push(`/app/tom/chat?runeId=${encodeURIComponent(rune.id)}`)
            }
          >
            <MessageCircle />
            Feynman chat
          </Button>
          <Button
            variant="secondary"
            disabled={generateQuestions.isPending}
            onClick={() =>
              generateQuestions.mutate(rune.id, {
                onSuccess: ({ id, jobId }) => {
                  router.push(
                    `/app/tom/test?id=${encodeURIComponent(id)}&jobId=${encodeURIComponent(jobId)}`,
                  );
                },
              })
            }
          >
            {generateQuestions.isPending ? 'Generating...' : 'Generate test'}
          </Button>
          <Button variant="ghost" onClick={() => setOpened((prev) => !prev)}>
            {opened ? <ArrowDown /> : <ArrowUp />}
          </Button>
        </div>
      </Card.CardHeader>
      {generateQuestions.error ? (
        <p role="alert" className="px-6 pb-3 text-sm text-destructive">
          {generateQuestions.error.message}
        </p>
      ) : null}
      <Card.CardContent className={cn(opened ? null : 'hidden')}>
        <p className="p-2 font-light">{rune.body}</p>
        <div className="flex flex-row justify-between items-center w-full h-max mt-4">
          <h2 className="font-semibold">Tests</h2>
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
            <p>Click Generate Test button to make something appear here</p>
          ) : (
            rune.tests.map((test) => (
              <Card.Card
                key={test.id}
                className="flex flex-row items-center justify-between gap-4 p-4"
              >
                <div>
                  <p className="font-medium">{test.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {test.errorMessage ?? `${test.questions.length} questions`}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() =>
                    router.push(
                      `/app/tom/test?id=${encodeURIComponent(test.id)}${test.jobId ? `&jobId=${encodeURIComponent(test.jobId)}` : ''}`,
                    )
                  }
                >
                  Open test
                </Button>
              </Card.Card>
            ))
          )}
        </div>
      </Card.CardContent>
    </Card.Card>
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
      <div className="w-full h-100 relative rounded-md overflow-hidden mt-5">
        <div className="absolute w-full h-full -z-10">
          <div className="w-full h-full relative">
            <Grainient
              className="absolute -z-10 w-full h-full top-0 left-0"
              colors={uuidToFiveShades(tom.id)}
              angle={55}
              flow={0.8}
              silk={0.35}
              grainAmount={0.08}
              type="linear"
              bands={1}
              softness={1}
              scale={1}
              speed={1}
              grainSize={1.2}
              grainAnimated
              contrast={1}
              saturation={1}
              variation={0}
              interactive
              stir={1}
              clickSwirl
              intro
              lightMode={false}
            />
          </div>
        </div>
        <h2 className="p-5 text-3xl font-black">{tom.name}</h2>
      </div>

      <div className="w-full h-max flex flex-col gap-4 mt-5">
        <h3 className="font-semibold">Runes</h3>
        {runesQuery.data?.map((rune) => (
          <RuneCard key={rune.id} {...rune} />
        ))}
      </div>
    </section>
  );
}
