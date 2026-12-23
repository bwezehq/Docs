export const hasEnvVars = Boolean(
  process.env.NEXT_PUBLIC_BWEZE_URL &&
    process.env.NEXT_PUBLIC_BWEZE_ANON_KEY &&
    process.env.NEXT_PUBLIC_APP_URL,
);
