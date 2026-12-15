'use client';

import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { CreatePostForm } from '@/features/posts/components/CreatePostForm';

export default function CreatePostPage() {
  const router = useRouter();

  return (
    <ProtectedRoute>
      <div className="max-w-lg mx-auto space-y-4">
        <div>
          <h1 className="text-lg font-bold text-ig-text">
            Crear nueva publicación
          </h1>
          <p className="text-xs text-ig-muted mt-0.5">
            Sube una foto para probar FileInterceptor + Multer en NestJS.
          </p>
        </div>

        <Card className="p-5">
          <CreatePostForm
            onCreated={() => router.push('/')}
            onCancel={() => router.push('/')}
          />
        </Card>
      </div>
    </ProtectedRoute>
  );
}
