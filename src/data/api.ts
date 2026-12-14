import { AppDatabase, BookingRecord, UserAccount } from './store';

export interface ServerStatus {
  mode: 'local' | 'mysql';
  configured: boolean;
  hasAdminPassword: boolean;
  dbError?: string;
}

// Keep session token strictly in JS memory (never localStorage/sessionStorage).
let memoryAuthToken: string | null = null;

export function getMemoryAuthToken(): string | null {
  return memoryAuthToken;
}

export function setMemoryAuthToken(token: string | null): void {
  memoryAuthToken = token;
}

async function apiFetch<T>(
  action: string,
  options?: { method?: 'GET' | 'POST'; body?: unknown }
): Promise<T> {
  const method = options?.method || 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (method === 'POST') {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryAuthToken) {
    headers['Authorization'] = `Bearer ${memoryAuthToken}`;
    headers['X-TP-Session'] = memoryAuthToken;
  }

  const res = await fetch(`./api/index.php?action=${encodeURIComponent(action)}`, {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(options?.body ?? {}) : undefined,
    cache: 'no-store',
  });

  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) {
    throw new Error('PHP_NOT_EXECUTED');
  }

  const data = (await res.json()) as T & { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

export async function fetchServerStatus(): Promise<ServerStatus> {
  try {
    const res = await fetch('./api/index.php?action=status', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) {
      return { mode: 'local', configured: false, hasAdminPassword: false };
    }
    const data = (await res.json()) as {
      ok?: boolean;
      mode?: string;
      configured?: boolean;
      hasAdminPassword?: boolean;
      dbError?: string;
    };
    if (data.mode !== 'mysql') {
      return { mode: 'local', configured: false, hasAdminPassword: false };
    }
    return {
      mode: 'mysql',
      configured: Boolean(data.configured),
      hasAdminPassword: Boolean(data.hasAdminPassword),
      dbError: data.dbError,
    };
  } catch {
    return { mode: 'local', configured: false, hasAdminPassword: false };
  }
}

export async function fetchBootstrap(): Promise<{
  user: UserAccount | null;
  db: AppDatabase;
}> {
  return apiFetch<{ ok: true; user: UserAccount | null; db: AppDatabase }>('bootstrap');
}

export async function setupMysqlInstall(payload: {
  dbHost: string;
  dbPort: string;
  dbName: string;
  dbUser: string;
  dbPass: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
}): Promise<{ token: string; user: UserAccount }> {
  const res = await apiFetch<{ ok: true; token: string; user: UserAccount }>(
    'setup_install',
    { method: 'POST', body: payload }
  );
  memoryAuthToken = res.token;
  return { token: res.token, user: res.user };
}

export async function claimMysqlAdmin(payload: {
  adminName: string;
  adminEmail: string;
  adminPassword: string;
}): Promise<{ token: string; user: UserAccount }> {
  const res = await apiFetch<{ ok: true; token: string; user: UserAccount }>(
    'claim_admin',
    { method: 'POST', body: payload }
  );
  memoryAuthToken = res.token;
  return { token: res.token, user: res.user };
}

export async function apiLogin(
  identifier: string,
  password: string
): Promise<{ token: string; user: UserAccount }> {
  const res = await apiFetch<{ ok: true; token: string; user: UserAccount }>(
    'login',
    { method: 'POST', body: { identifier, password } }
  );
  memoryAuthToken = res.token;
  return { token: res.token, user: res.user };
}

export async function apiRegister(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'guest' | 'partner';
  organization?: string;
}): Promise<{ token: string; user: UserAccount }> {
  const res = await apiFetch<{ ok: true; token: string; user: UserAccount }>(
    'register',
    { method: 'POST', body: payload }
  );
  memoryAuthToken = res.token;
  return { token: res.token, user: res.user };
}

export async function apiLogout(): Promise<void> {
  try {
    if (memoryAuthToken) {
      await apiFetch('logout', { method: 'POST', body: {} });
    }
  } catch {
    // Ignore logout errors
  } finally {
    memoryAuthToken = null;
  }
}

export async function apiAction<T = { ok: boolean; booking?: BookingRecord; refCode?: string }>(
  action: string,
  body?: Record<string, unknown>
): Promise<T> {
  return apiFetch<T>(action, { method: 'POST', body: body || {} });
}
