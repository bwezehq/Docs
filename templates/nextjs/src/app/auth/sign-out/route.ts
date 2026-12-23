import { NextResponse } from "next/server";

import { clearAuthCookies } from "@/lib/auth-cookies";
import { getBwezeServerClient } from "@/lib/bweze";

export async function POST(request: Request) {
  const bweze = getBwezeServerClient();

  try {
    await bweze.auth.signOut();
  } catch {
    // Clear local cookies even if the upstream sign-out call fails.
  }

  await clearAuthCookies();
  return NextResponse.redirect(new URL("/auth/sign-in", request.url));
}
