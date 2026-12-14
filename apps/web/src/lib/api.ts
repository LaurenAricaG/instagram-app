export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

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
 * Helper tipado para comunicarse con el backend NestJS y extraer
 * los mensajes de error de ValidationPipe / HttpException.
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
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
