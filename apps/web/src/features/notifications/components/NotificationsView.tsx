'use client';

import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Spinner } from '@/components/ui/Spinner';
import { getErrorMessages } from '@/lib/api';
import { useNotifications } from '../NotificationsContext';
import { NotificationRow } from './NotificationRow';

export function NotificationsView() {
  const { notifications, unreadCount, loading, markRead, markAllRead } =
    useNotifications();
  const [markingAll, setMarkingAll] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleMarkAll = async () => {
    setMarkingAll(true);
    setErrors([]);
    try {
      await markAllRead();
    } catch (err) {
      setErrors(
        getErrorMessages(err, 'No se pudieron marcar todas como leídas'),
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleMarkOne = async (id: string) => {
    try {
      await markRead(id);
    } catch {
      // Silencioso en clic rápido
    }
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-ig-text">Notificaciones</h1>
          <p className="text-xs text-ig-muted mt-0.5">
            {unreadCount > 0
              ? `Tienes ${unreadCount} sin leer · conectadas en tiempo real.`
              : 'Estás al día · conectadas en tiempo real por WebSockets.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => void handleMarkAll()}
            disabled={markingAll}
          >
            <CheckCheck className="h-4 w-4" />
            {markingAll ? 'Marcando...' : 'Marcar todas como leídas'}
          </ActionButton>
        )}
      </Card>

      <FormErrorAlert errors={errors} />

      {loading ? (
        <Card className="py-12 flex items-center justify-center">
          <Spinner size="md" label="Cargando notificaciones..." />
        </Card>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Sin notificaciones por ahora"
          description="Cuando alguien te dé Me gusta, comente tu foto o te siga, aparecerá aquí al instante."
        />
      ) : (
        <Card className="divide-y divide-ig-border overflow-hidden">
          {notifications.map((item) => (
            <NotificationRow
              key={item.id}
              notification={item}
              onRead={(id) => void handleMarkOne(id)}
            />
          ))}
        </Card>
      )}
    </div>
  );
}
