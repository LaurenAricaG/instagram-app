'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, Server } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface HealthResponse {
  status: string;
  service: string;
  environment: string;
  timestamp: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

const SWAGGER_URL = API_BASE_URL.replace(/\/api\/?$/, '/api/docs');

/**
 * Tarjeta interactiva que consulta GET /api/health en NestJS
 * y muestra el estado en tiempo real.
 */
export function ApiHealthCard() {
  const [data, setData] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = (await response.json()) as HealthResponse;
      setData(json);
    } catch (err) {
      setData(null);
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con la API NestJS',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const badge = loading
    ? { tone: 'loading' as const, label: 'Conectando...' }
    : data
      ? { tone: 'online' as const, label: 'API Conectada' }
      : { tone: 'offline' as const, label: 'API Desconectada' };

  return (
    <section className="rounded-xl border border-ig-border bg-ig-elevated p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-ig-secondary border border-ig-border flex items-center justify-center">
            <Server className="h-4 w-4 text-ig-text" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ig-text">
              Conexión Backend NestJS
            </h2>
            <p className="text-xs text-ig-muted">{API_BASE_URL}/health</p>
          </div>
        </div>

        <StatusBadge tone={badge.tone} label={badge.label} />
      </div>

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg bg-ig-secondary border border-ig-border p-3 text-xs">
          <div>
            <p className="text-ig-muted">Servicio</p>
            <p className="font-semibold text-ig-text mt-0.5">{data.service}</p>
          </div>
          <div>
            <p className="text-ig-muted">Entorno</p>
            <p className="font-semibold text-ig-text mt-0.5">
              {data.environment}
            </p>
          </div>
          <div>
            <p className="text-ig-muted">Última respuesta</p>
            <p className="font-semibold text-ig-text mt-0.5">
              {new Date(data.timestamp).toLocaleTimeString()}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-ig-like/30 bg-ig-like/5 p-3 text-xs text-ig-like">
          No se pudo consultar NestJS ({error}). Ejecuta{' '}
          <code className="font-mono font-semibold">pnpm dev</code> en la raíz
          para iniciar backend y frontend juntos.
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <ActionButton
          variant="primary"
          size="sm"
          onClick={() => void checkHealth()}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Probar conexión
        </ActionButton>

        <a
          href={SWAGGER_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-ig-border bg-ig-hover hover:bg-ig-border text-ig-text transition-colors"
        >
          Abrir Swagger Docs
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
