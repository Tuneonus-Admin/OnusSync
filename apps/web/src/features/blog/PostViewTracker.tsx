'use client';

import { useEffect } from 'react';

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

/** Counts one view of this post for the admin blog list. Shows nothing; a failed call is ignored. */
export default function PostViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    if (!apiUrl) return;
    const key = `viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // Private mode can block storage; the API still counts once per visitor per day.
    }
    fetch(`${apiUrl}/api/blog/posts/${encodeURIComponent(slug)}/view`, { method: 'POST', keepalive: true }).catch(() => {});
  }, [slug]);
  return null;
}
