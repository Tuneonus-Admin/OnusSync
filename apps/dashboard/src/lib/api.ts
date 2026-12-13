// Small fetch client for the TuneOnus API.
// The access token lives only in memory; the refresh token is an httpOnly cookie set by the API.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields?: Record<string, string>) {
    super(message);
  }
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: "admin" | "superadmin";
}

interface SessionResponse {
  accessToken: string;
  user: AdminUser;
}

let accessToken: string | null = null;
let refreshing: Promise<SessionResponse | null> | null = null;
let onSessionLost: (() => void) | null = null;

export const setSessionLostHandler = (fn: () => void) => {
  onSessionLost = fn;
};

async function raw<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  const res = await fetch(`${API_URL}/api${path}`, { ...init, headers, credentials: "include" });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.message || body.error || "Request failed", res.status, body.fields);
  return body as T;
}

// One refresh at a time, shared by every request that hit a 401.
export function refreshSession(): Promise<SessionResponse | null> {
  refreshing ??= raw<SessionResponse>("/auth/refresh", { method: "POST" })
    .then((s) => {
      accessToken = s.accessToken;
      return s;
    })
    .catch(() => {
      accessToken = null;
      return null;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  try {
    return await raw<T>(path, init);
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401) throw e;
    if (!(await refreshSession())) {
      onSessionLost?.();
      throw e;
    }
    return raw<T>(path, init);
  }
}

// Downloads a file (e.g. an invoice PDF) with the same token and refresh handling as api().
export async function download(path: string, fallbackName: string): Promise<void> {
  const get = () => fetch(`${API_URL}/api${path}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    credentials: "include",
  });
  let res = await get();
  if (res.status === 401 && (await refreshSession())) res = await get();
  if (res.status === 401) onSessionLost?.();
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.message || body.error || "Download failed", res.status);
  }
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function login(email: string, password: string): Promise<AdminUser> {
  const s = await raw<SessionResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  accessToken = s.accessToken;
  return s.user;
}

export async function logout(): Promise<void> {
  await raw("/auth/logout", { method: "POST" }).catch(() => undefined);
  accessToken = null;
}
