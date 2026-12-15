'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { TextInput } from '@/components/ui/TextInput';
import { useAuth } from '@/features/auth/AuthContext';
import { getErrorMessages } from '@/lib/api';
import {
  createPostComment,
  deleteComment,
  getPostComments,
} from '../posts.api';
import type { CommentItem, PostItem } from '../types';
import { CommentItemRow } from './CommentItemRow';

interface CommentsModalProps {
  post: PostItem | null;
  onClose: () => void;
  onCountChange: (postId: string, delta: number) => void;
}

/**
 * Modal reutilizable para listar, crear y eliminar comentarios en cualquier PostCard o PostDetailModal.
 */
export function CommentsModal({
  post,
  onClose,
  onCountChange,
}: CommentsModalProps) {
  const { user: currentUser, isAuthenticated } = useAuth();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const loadComments = useCallback(async (postId: string) => {
    setLoading(true);
    setErrors([]);

    try {
      const list = await getPostComments(postId);
      setComments(list);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudieron cargar los comentarios'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!post) return;
    setContent('');
    void loadComments(post.id);
  }, [post, loadComments]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!post) return;

    const trimmed = content.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setErrors([]);

    try {
      const created = await createPostComment(post.id, trimmed);
      setComments((prev) => [...prev, created]);
      setContent('');
      onCountChange(post.id, 1);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo publicar el comentario'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!post) return;

    setDeletingId(commentId);
    setErrors([]);

    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((item) => item.id !== commentId));
      onCountChange(post.id, -1);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo eliminar el comentario'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Modal
      open={Boolean(post)}
      onClose={onClose}
      title={post ? `Comentarios · @${post.author.username}` : 'Comentarios'}
    >
      <div className="space-y-4">
        <FormErrorAlert errors={errors} />

        <div className="max-h-72 overflow-y-auto divide-y divide-ig-border pr-1">
          {loading ? (
            <div className="py-10 flex justify-center">
              <Spinner size="md" label="Cargando comentarios..." />
            </div>
          ) : comments.length === 0 ? (
            <EmptyState
              icon={MessageCircle}
              title="Sin comentarios aún"
              description="Sé la primera persona en comentar esta publicación."
            />
          ) : (
            comments.map((comment) => {
              const canDelete = Boolean(
                currentUser &&
                  post &&
                  (currentUser.id === comment.author.id ||
                    currentUser.id === post.author.id),
              );

              return (
                <CommentItemRow
                  key={comment.id}
                  comment={comment}
                  canDelete={canDelete}
                  deleting={deletingId === comment.id}
                  onDelete={handleDelete}
                />
              );
            })
          )}
        </div>

        <div className="pt-3 border-t border-ig-border">
          {isAuthenticated ? (
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <div className="flex-1">
                <TextInput
                  aria-label="Agrega un comentario"
                  placeholder="Agrega un comentario..."
                  maxLength={500}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
              <ActionButton
                type="submit"
                variant="primary"
                size="md"
                disabled={submitting || !content.trim()}
              >
                {submitting ? '...' : 'Publicar'}
              </ActionButton>
            </form>
          ) : (
            <p className="text-xs text-ig-muted text-center">
              <Link
                href="/login"
                className="font-semibold text-ig-accent hover:underline"
              >
                Inicia sesión
              </Link>{' '}
              para dejar un comentario.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
