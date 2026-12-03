'use client';

import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/lib/authClient';
import { getChatRune } from './chatNetwork';

export function useChatRuneQuery(runeId: string) {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const userId = session?.user.id ?? null;
  const query = useQuery({
    queryKey: ['chat', 'runes', userId, runeId],
    queryFn: () => getChatRune(runeId),
    enabled: !isSessionPending && userId !== null && runeId.length > 0,
  });

  return {
    ...query,
    isSessionPending,
    isAuthenticated: userId !== null,
  };
}
