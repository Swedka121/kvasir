import { createAuthClient } from 'better-auth/react';
import { oneTimeTokenClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
  baseURL: `${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'}/api/auth`,
  plugins: [oneTimeTokenClient()],
});
