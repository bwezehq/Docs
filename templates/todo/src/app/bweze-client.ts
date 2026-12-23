import { createClient } from "@bweze/platform";

export const bweze = createClient({
  baseUrl: process.env.NEXT_PUBLIC_BWEZE_URL!,
  anonKey: process.env.NEXT_PUBLIC_BWEZE_ANON_KEY!,
});
