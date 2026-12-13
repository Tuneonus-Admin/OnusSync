'use client';

import { useEffect, useRef } from 'react';

// Cloudflare Turnstile bot check. Without NEXT_PUBLIC_TURNSTILE_SITE_KEY nothing renders and forms skip it.
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
export const turnstileEnabled = Boolean(siteKey);

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window { turnstile?: TurnstileApi }
}

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { scriptPromise = null; reject(new Error('Turnstile failed to load')); };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Renders the widget and reports its token. Change `resetKey` to get a fresh token (tokens work once). */
export default function Turnstile({ onToken, resetKey = 0, className }: {
  onToken: (token: string) => void; resetKey?: number; className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const report = useRef(onToken);
  useEffect(() => { report.current = onToken; }, [onToken]);

  useEffect(() => {
    if (!siteKey || !box.current) return;
    let id: string | undefined;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !box.current || !window.turnstile) return;
      id = window.turnstile.render(box.current, {
        sitekey: siteKey,
        theme: 'auto',
        callback: (token: string) => report.current(token),
        'expired-callback': () => report.current(''),
        'error-callback': () => report.current(''),
      });
    }).catch(() => report.current(''));
    return () => { cancelled = true; if (id) window.turnstile?.remove(id); };
  }, [resetKey]);

  if (!siteKey) return null;
  return <div ref={box} className={className} />;
}
