'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { movedAnchors } from '@/lib/moves.mjs';

const pages: Record<string, Record<string, string>> = movedAnchors;

/** Sends a reader who arrives on a section that moved to another page (lib/moves.mjs) there. */
export function MovedAnchors({ page }: { page: string }) {
  const router = useRouter();
  useEffect(() => {
    const target = pages[page]?.[window.location.hash.slice(1)];
    if (target) router.replace(target);
  }, [page, router]);
  return null;
}
