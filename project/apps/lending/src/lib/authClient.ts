import { createAuthClient } from 'better-auth/react';
import { oneTimeTokenClient } from 'better-auth/client/plugins';

const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (typeof window === 'undefined'
    ? 'http://localhost:4000'
    : window.location.origin);

export const authClient = createAuthClient({
  baseURL: `${backendUrl}/api/auth`,
  plugins: [oneTimeTokenClient()],
});
