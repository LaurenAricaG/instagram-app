'use client';

import { useCallback, useEffect, useState } from 'react';
import { Database, ExternalLink, RefreshCw, Server } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { API_BASE_URL, apiFetch } from '@/lib/api';

interface HealthResponse {
  status: string;
  service: string;
  environment: string;
  timestamp: string;
}

interface DbHealthResponse {
  status: 'connected' | 'disconnected';
  database: string;
  timestamp: string;
  error?: string;
}

const SWAGGER_URL = API_BASE_URL.replace(/\/api\/?$/, '/api/docs');

/**
 * Tarjeta interactiva que consulta GET /api/health y GET /api/health/db
 * en NestJS y muestra el estado de la API y de Supabase en tiempo real.
 */
export function ApiHealthCard() {
  const [data, setData] = useState<HealthResponse | null>(null);
  const [dbData, setDbData] = useState<DbHealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [apiHealth, dbHealth] = await Promise.all([
        apiFetch<HealthResponse>('/health'),
        apiFetch<DbHealthResponse>('/health/db'),
      ]);
      setData(apiHealth);
      setDbData(dbHealth);
    } catch (err) {
      setData(null);
      setDbData(null);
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

  const apiBadge = loading
    ? { tone: 'loading' as const, label: 'Conectando...' }
    : data
      ? { tone: 'online' as const, label: 'API Conectada' }
      : { tone: 'offline' as const, label: 'API Desconectada' };

  const dbBadge = loading
    ? { tone: 'loading' as const, label: 'Verificando DB...' }
    : dbData?.status === 'connected'
      ? { tone: 'online' as const, label: 'Supabase Conectada' }
      : { tone: 'offline' as const, label: 'Supabase Pendiente' };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-ig-secondary border border-ig-border flex items-center justify-center">
            <Server className="h-4 w-4 text-ig-text" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ig-text">
              Conexión Backend NestJS + Supabase
            </h2>
            <p className="text-xs text-ig-muted">{API_BASE_URL}/health</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={apiBadge.tone} label={apiBadge.label} />
          <StatusBadge tone={dbBadge.tone} label={dbBadge.label} />
        </div>
      </div>

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg bg-ig-secondary border border-ig-border p-3 text-xs">
          <div>
            <p className="text-ig-muted">Servicio</p>
            <p className="font-semibold text-ig-text mt-0.5">{data.service}</p>
          </div>
          <div>
            <p className="text-ig-muted">Base de datos</p>
            <p className="font-semibold text-ig-text mt-0.5 flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-ig-muted" />
              {dbData?.status === 'connected'
                ? 'PostgreSQL activa'
                : 'Configura .env'}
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

      {dbData?.status === 'disconnected' && !error && (
        <div className="rounded-lg border border-ig-border bg-ig-secondary p-3 text-xs text-ig-muted">
          NestJS está activo, pero Supabase aún no conecta. Pega tu{' '}
          <code className="font-mono text-ig-text">DATABASE_URL</code> y{' '}
          <code className="font-mono text-ig-text">DIRECT_URL</code> en{' '}
          <code className="font-mono text-ig-text">apps/api/.env</code> y
          ejecuta <code className="font-mono text-ig-text">pnpm db:migrate</code>.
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
    </Card>
  );
}
