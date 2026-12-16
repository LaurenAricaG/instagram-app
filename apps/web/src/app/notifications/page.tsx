import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { NotificationsView } from '@/features/notifications/components/NotificationsView';

export default function NotificationsPage() {
  return (
    <ProtectedRoute>
      <NotificationsView />
    </ProtectedRoute>
  );
}
