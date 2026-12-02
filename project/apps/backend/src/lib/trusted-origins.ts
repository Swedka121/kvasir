const LOCAL_TRUSTED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'tauri://localhost',
  'http://tauri.localhost',
];

export const trustedOrigins = [
  ...new Set([
    ...LOCAL_TRUSTED_ORIGINS,
    ...(process.env.TRUSTED_ORIGINS ?? '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  ]),
];
