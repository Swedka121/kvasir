'use client';

import * as Card from '@org/ui/components/ui/card';
import { Button } from '@org/ui/components/ui/button';
import { Spinner } from '@org/ui/components/ui/spinner';
import { useQueryClient } from '@tanstack/react-query';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import JobProcess from '@/components/blocks/JobProcess';
import { tomQueryKeys, useRuneTestQuery } from '@/network/tomQueries';
import type { RuneTestQuestion } from '@/network/tomNetwork';

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center">
          <Spinner className="size-8" />
        </div>
      }
    >
      <RuneTestPageContent />
    </Suspense>
  );
}

function RuneTestPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const testId = searchParams.get('id') ?? '';
  const jobId = searchParams.get('jobId');
  const testQuery = useRuneTestQuery(testId);
  const refreshTest = useCallback(() => {
    if (!testId) return;
    void queryClient.invalidateQueries({
      queryKey: tomQueryKeys.runeTestsPrefix(),
    });
    void queryClient.invalidateQueries({
      queryKey: tomQueryKeys.runesPrefix(),
    });
  }, [queryClient, testId]);

  useEffect(() => {
    if (!testId) router.replace('/app');
  }, [router, testId]);

  if (!testId) return null;

  return (
    <JobProcess jobId={jobId} onSettled={refreshTest}>
      <RuneTestContent
        title={testQuery.data?.title}
        isPending={testQuery.isPending}
        isError={testQuery.isError}
        error={testQuery.error}
        questions={testQuery.data?.questions}
        errorMessage={testQuery.data?.errorMessage}
        onRetry={() => void testQuery.refetch()}
      />
    </JobProcess>
  );
}

type RuneTestContentProps = {
  title?: string;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  questions?: RuneTestQuestion[];
  errorMessage: string | null | undefined;
  onRetry: () => void;
};

function RuneTestContent({
  title,
  isPending,
  isError,
  error,
  questions,
  errorMessage,
  onRetry,
}: RuneTestContentProps) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  if (isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (isError || !questions) {
    return (
      <section className="flex flex-col items-center gap-4 py-16">
        <h1 className="text-3xl font-bold">Could not load this test</h1>
        <p role="alert" className="text-destructive">
          {error instanceof Error
            ? error.message
            : 'An unexpected error occurred while loading this test.'}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.replace('/app')}>
            Back to Toms
          </Button>
          <Button onClick={onRetry}>Retry</Button>
        </div>
      </section>
    );
  }

  if (errorMessage || questions.length === 0) {
    return (
      <section className="flex flex-col items-center gap-4 py-16">
        <h1 className="text-3xl font-bold">{title ?? 'Test unavailable'}</h1>
        <p role="alert" className="text-destructive">
          {errorMessage ?? 'No questions were generated for this test.'}
        </p>
        <Button variant="outline" onClick={() => router.replace('/app')}>
          Back to Toms
        </Button>
      </section>
    );
  }

  const unansweredCount = questions.filter(
    (question) => answers[question.id] === undefined,
  ).length;
  const score = questions.reduce(
    (total, question) =>
      total + (isCorrectAnswer(question, answers[question.id]) ? 1 : 0),
    0,
  );

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Rune test</p>
          <h1 className="text-3xl font-bold">{title}</h1>
        </div>
        <Button variant="outline" onClick={() => router.replace('/app')}>
          Back to Toms
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {questions.map((question, index) => (
          <QuestionCard
            key={question.id}
            question={question}
            index={index}
            selectedAnswer={answers[question.id]}
            submitted={submitted}
            onSelect={(answer) =>
              setAnswers((current) => ({ ...current, [question.id]: answer }))
            }
          />
        ))}
      </div>

      {submitted ? (
        <p role="status" aria-live="polite">
          You scored {score} out of {questions.length}.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          {unansweredCount === 0
            ? 'All questions answered.'
            : `${unansweredCount} question${unansweredCount === 1 ? '' : 's'} remaining`}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          disabled={unansweredCount > 0}
          onClick={() => setSubmitted(true)}
        >
          Check answers
        </Button>
        {submitted ? (
          <Button
            variant="outline"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
          >
            Try again
          </Button>
        ) : null}
      </div>
    </section>
  );
}

function QuestionCard({
  question,
  index,
  selectedAnswer,
  submitted,
  onSelect,
}: {
  question: RuneTestQuestion;
  index: number;
  selectedAnswer: string | undefined;
  submitted: boolean;
  onSelect: (answer: string) => void;
}) {
  const options =
    question.type === 'true_false'
      ? ['True', 'False']
      : question.answer.options;
  const correctValue =
    question.type === 'true_false'
      ? question.answer.correctAnswer
        ? 'True'
        : 'False'
      : String(question.answer.correctAnswerIndex);
  const isCorrect = selectedAnswer === correctValue;

  return (
    <Card.Card className="overflow-hidden">
      <Card.CardHeader className="relative">
        {submitted ? (
          isCorrect ? (
            <div className="w-full h-10 bg-green-400 absolute left-0 -mt-12"></div>
          ) : (
            <div className="w-full h-10 bg-red-400 absolute left-0 -mt-12"></div>
          )
        ) : null}

        <Card.CardTitle>
          {index + 1}. {question.question}
        </Card.CardTitle>
      </Card.CardHeader>
      <Card.CardContent className="flex flex-col gap-3">
        {options.map((option, optionIndex) => {
          const value =
            question.type === 'true_false' ? option : String(optionIndex);

          return (
            <label
              key={`${question.id}-${optionIndex}`}
              className="flex cursor-pointer items-center gap-3 rounded-md border p-3"
            >
              <input
                type="radio"
                name={question.id}
                value={value}
                checked={selectedAnswer === value}
                disabled={submitted}
                onChange={() => onSelect(value)}
              />
              <span>{option}</span>
              {submitted && value === correctValue ? (
                <span className="ml-auto text-sm text-green-700">
                  Correct answer
                </span>
              ) : null}
            </label>
          );
        })}
        {submitted ? (
          <p
            className={isCorrect ? 'text-green-700' : 'text-destructive'}
            role="status"
          >
            {isCorrect ? 'Correct' : 'Incorrect'}
          </p>
        ) : null}
      </Card.CardContent>
    </Card.Card>
  );
}

function isCorrectAnswer(
  question: RuneTestQuestion,
  answer: string | undefined,
) {
  if (answer === undefined) return false;
  if (question.type === 'true_false') {
    return answer === (question.answer.correctAnswer ? 'True' : 'False');
  }

  return Number(answer) === question.answer.correctAnswerIndex;
}
