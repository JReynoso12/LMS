import { useAuthStore } from '../stores/auth';

const BASE = '/api';

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { token } = useAuthStore.getState();
  const headers: HeadersInit = { ...(options.headers as HeadersInit) };
  if (token) (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) (headers as Record<string, string>)['Content-Type'] = 'application/json';
  const res = await fetch(BASE + path, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error || res.statusText);
  }
  return res.json();
}

export function apiGet<T>(path: string) {
  return api<T>(path);
}
export function apiPost<T>(path: string, body: unknown) {
  return api<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
}
export function apiPatch<T>(path: string, body: unknown) {
  return api<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined });
}
export function apiDelete<T>(path: string) {
  return api<T>(path, { method: 'DELETE' });
}
