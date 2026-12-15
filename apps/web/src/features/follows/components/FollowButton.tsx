'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ActionButton } from '@/components/ui/ActionButton';
import { useAuth } from '@/features/auth/AuthContext';
import { toggleFollow, type ToggleFollowResponse } from '../follows.api';

interface FollowButtonProps {
  username: string;
  initialFollowing?: boolean;
  size?: 'sm' | 'md';
  onToggle?: (result: ToggleFollowResponse) => void;
}

/**
 * Botón reutilizable Seguir / Siguiendo con actualización optimista y rollback.
 * Se oculta automáticamente si es la propia cuenta del usuario autenticado.
 */
export function FollowButton({
  username,
  initialFollowing = false,
  size = 'sm',
  onToggle,
}: FollowButtonProps) {
  const { user: currentUser, isAuthenticated } = useAuth();
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setFollowing(initialFollowing);
  }, [initialFollowing]);

  if (currentUser?.username.toLowerCase() === username.toLowerCase()) {
    return null;
  }

  const handleClick = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (pending) return;

    const prevFollowing = following;
    setFollowing(!prevFollowing);
    setPending(true);

    try {
      const result = await toggleFollow(username);
      setFollowing(result.following);
      onToggle?.(result);
    } catch {
      setFollowing(prevFollowing);
    } finally {
      setPending(false);
    }
  };

  return (
    <ActionButton
      variant={following ? 'secondary' : 'primary'}
      size={size}
      onClick={() => void handleClick()}
      disabled={pending}
    >
      {following ? 'Siguiendo' : 'Seguir'}
    </ActionButton>
  );
}
