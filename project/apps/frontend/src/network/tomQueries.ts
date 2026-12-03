'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { authClient } from '@/lib/authClient';
import {
  createTomFromPdf,
  generateRuneQuestions,
  getJob,
  getRuneTest,
  getTom,
  getTomRunes,
  getToms,
} from './tomNetwork';

export const tomQueryKeys = {
  all: ['toms'] as const,
  lists: () => [...tomQueryKeys.all, 'list'] as const,
  list: (userId: string | null) => [...tomQueryKeys.lists(), userId] as const,
  detail: (userId: string | null, tomId: string) =>
    [...tomQueryKeys.all, 'detail', userId, tomId] as const,
  runes: (userId: string | null, tomId: string) =>
    [...tomQueryKeys.all, 'runes', userId, tomId] as const,
  runesPrefix: () => [...tomQueryKeys.all, 'runes'] as const,
  job: (userId: string | null, jobId: string) =>
    ['jobs', userId, jobId] as const,
  runeTest: (userId: string | null, testId: string) =>
    ['rune-tests', userId, testId] as const,
  runeTestsPrefix: () => ['rune-tests'] as const,
};

export function useTomsQuery() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id ?? null;

  return useQuery({
    queryKey: tomQueryKeys.list(userId),
    queryFn: getToms,
    enabled: !isPending && userId !== null,
  });
}

export function useTomQuery(tomId: string) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id ?? null;

  return useQuery({
    queryKey: tomQueryKeys.detail(userId, tomId),
    queryFn: () => getTom(tomId),
    enabled: !isPending && userId !== null && tomId.length > 0,
  });
}

export function useJobQuery(jobId: string) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id ?? null;

  return useQuery({
    queryKey: tomQueryKeys.job(userId, jobId),
    queryFn: () => getJob(jobId),
    enabled: !isPending && userId !== null && jobId.length > 0,
    refetchInterval: (query) => {
      if (query.state.error || !query.state.data) return false;
      return ['completed', 'failed'].includes(query.state.data.status)
        ? false
        : 2000;
    },
  });
}

export function useRuneTestQuery(testId: string) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id ?? null;

  return useQuery({
    queryKey: tomQueryKeys.runeTest(userId, testId),
    queryFn: () => getRuneTest(testId),
    enabled: !isPending && userId !== null && testId.length > 0,
  });
}

export function useTomRunesQuery(tomId: string, enabled = true) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id ?? null;

  return useQuery({
    queryKey: tomQueryKeys.runes(userId, tomId),
    queryFn: () => getTomRunes(tomId),
    enabled: !isPending && userId !== null && tomId.length > 0 && enabled,
  });
}

export function useCreateTomMutation() {
  return useMutation({
    mutationFn: createTomFromPdf,
  });
}

export function useGenerateRuneQuestionsMutation() {
  return useMutation({
    mutationFn: generateRuneQuestions,
  });
}
