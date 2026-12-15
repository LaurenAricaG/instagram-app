'use client';

import { Modal } from '@/components/ui/Modal';
import type { PostItem } from '../types';
import { CreatePostForm } from './CreatePostForm';

interface CreatePostModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (post: PostItem) => void;
}

export function CreatePostModal({
  open,
  onClose,
  onCreated,
}: CreatePostModalProps) {
  const handleCreated = (post: PostItem) => {
    onCreated(post);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Crear nueva publicación">
      <CreatePostForm onCreated={handleCreated} onCancel={onClose} />
    </Modal>
  );
}
