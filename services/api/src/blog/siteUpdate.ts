import { config } from '../config';

export type SiteUpdate = 'started' | 'failed' | 'not-configured' | 'not-needed';

// www.tuneonus.com is a static site, so new blog posts appear after a rebuild.
// A Vercel Deploy Hook (WEB_DEPLOY_HOOK_URL) starts that rebuild.
export async function triggerSiteRebuild(): Promise<SiteUpdate> {
  if (!config.webDeployHookUrl) return 'not-configured';
  try {
    const res = await fetch(config.webDeployHookUrl, { method: 'POST', signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Deploy hook answered ${res.status}`);
    return 'started';
  } catch (e) {
    console.error('Website rebuild failed to start:', e instanceof Error ? e.message : e);
    return 'failed';
  }
}
