let memoryToken: string | null = null;

export interface AuthStatusResponse {
  authenticated: boolean;
  setupRequired: boolean;
  authSource: 'env' | 'store' | 'unconfigured';
  companyEmail?: string;
  expiresAt?: number;
}

export interface AuthSuccessResponse {
  token: string;
  companyEmail: string;
  expiresAt: number;
  authSource: 'env' | 'store';
}

export class UnauthorizedError extends Error {
  constructor(message = 'Session expired or unauthorized.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export function setSessionToken(token: string | null): void {
  memoryToken = token;
}

export function getSessionToken(): string | null {
  return memoryToken;
}

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const response = await fetch(input, {
    ...init,
    headers,
    credentials: 'include',
  });

  return response;
}

export async function checkAuthStatus(): Promise<AuthStatusResponse> {
  const res = await apiFetch('/api/auth/status', { method: 'GET' });
  if (!res.ok) {
    throw new Error('Unable to verify authentication status.');
  }
  return (await res.json()) as AuthStatusResponse;
}

export async function setupCompanyCredentials(
  email: string,
  password: string
): Promise<AuthSuccessResponse> {
  const res = await apiFetch('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json()) as Partial<AuthSuccessResponse> & { error?: string };
  if (!res.ok || !data.token || !data.companyEmail) {
    throw new Error(data.error || 'Failed to initialize company credentials.');
  }
  setSessionToken(data.token);
  return data as AuthSuccessResponse;
}

export async function loginCompany(
  email: string,
  password: string
): Promise<AuthSuccessResponse> {
  const res = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json()) as Partial<AuthSuccessResponse> & { error?: string };
  if (!res.ok || !data.token || !data.companyEmail) {
    throw new Error(data.error || 'Invalid company email ID or password.');
  }
  setSessionToken(data.token);
  return data as AuthSuccessResponse;
}

export async function logoutCompany(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } finally {
    setSessionToken(null);
  }
}

export async function getForgotPasswordInfo(): Promise<{
  authSource: 'env' | 'store' | 'unconfigured';
  canRotateInApp: boolean;
}> {
  const res = await apiFetch('/api/auth/forgot-password-info', { method: 'GET' });
  if (!res.ok) {
    throw new Error('Unable to load credential recovery information.');
  }
  return (await res.json()) as {
    authSource: 'env' | 'store' | 'unconfigured';
    canRotateInApp: boolean;
  };
}

export async function changeCompanyPassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const res = await apiFetch('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (res.status === 401) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'Current password is incorrect.');
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update shared company password.');
  }
}
