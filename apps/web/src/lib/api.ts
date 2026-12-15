import { getAccessToken } from '@/features/auth/auth.storage';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveMediaUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return `${API_ORIGIN}${normalizedPath}`;
}

export class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages.join('. '));
    this.status = status;
    this.messages = messages;
  }
}

interface NestErrorPayload {
  message?: string | string[];
  error?: string;
}

/**
 * Helper tipado para comunicarse con el backend NestJS:
 * - Adjunta automáticamente `Authorization: Bearer <token>` si hay sesión
 * - Extrae los mensajes de error de ValidationPipe / HttpException
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(init?.headers);

  const isFormData =
    typeof FormData !== 'undefined' && init?.body instanceof FormData;

  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers,
  });

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as unknown) : null;

  if (!response.ok) {
    const errPayload = (payload ?? {}) as NestErrorPayload;
    const rawMessage = errPayload.message;
    const messages = Array.isArray(rawMessage)
      ? rawMessage
      : rawMessage
        ? [rawMessage]
        : [`Error HTTP ${response.status}`];

    throw new ApiError(response.status, messages);
  }

  return payload as T;
}

export function getErrorMessages(err: unknown, fallback: string): string[] {
  if (err instanceof ApiError) {
    return err.messages;
  }
  if (err instanceof Error && err.message) {
    return [err.message];
  }
  return [fallback];
}
