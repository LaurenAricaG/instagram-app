'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { ImagePlus, X } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { TextArea } from '@/components/ui/TextArea';
import { TextInput } from '@/components/ui/TextInput';
import { getErrorMessages } from '@/lib/api';
import { createPost } from '../posts.api';
import type { PostItem } from '../types';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

interface CreatePostFormProps {
  onCreated: (post: PostItem) => void;
  onCancel?: () => void;
}

/**
 * Formulario reutilizable para subir una imagen a POST /api/posts.
 * Lo comparten CreatePostModal (desde el Feed) y la página /create.
 */
export function CreatePostForm({ onCreated, onCancel }: CreatePostFormProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const selectFile = (candidate: File | undefined) => {
    if (!candidate) return;
    setErrors([]);

    if (!ALLOWED_TYPES.has(candidate.type)) {
      setErrors(['Solo se permiten imágenes JPG, PNG, WEBP o GIF']);
      return;
    }

    if (candidate.size > MAX_SIZE_BYTES) {
      setErrors(['La imagen no puede superar los 5 MB']);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(candidate);
    setPreviewUrl(URL.createObjectURL(candidate));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    selectFile(event.target.files?.[0]);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  };

  const clearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setErrors(['Selecciona una imagen antes de publicar']);
      return;
    }

    setSubmitting(true);
    setErrors([]);

    const formData = new FormData();
    formData.append('image', file);
    if (caption.trim()) formData.append('caption', caption.trim());
    if (location.trim()) formData.append('location', location.trim());

    try {
      const created = await createPost(formData);
      onCreated(created);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo crear la publicación'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormErrorAlert errors={errors} />

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {previewUrl ? (
        <div className="relative w-full aspect-square rounded-xl overflow-hidden border border-ig-border bg-ig-secondary">
          <img
            src={previewUrl}
            alt="Vista previa de la publicación"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={clearImage}
            aria-label="Quitar imagen"
            className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/90 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-12 px-6 text-center transition-colors cursor-pointer ${
            dragging
              ? 'border-ig-accent bg-ig-accent/5'
              : 'border-ig-border bg-ig-secondary hover:bg-ig-hover'
          }`}
        >
          <div className="h-12 w-12 rounded-full border border-ig-border bg-ig-elevated flex items-center justify-center text-ig-text">
            <ImagePlus className="h-6 w-6" strokeWidth={1.7} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ig-text">
              Arrastra una foto aquí o haz clic para elegirla
            </p>
            <p className="text-xs text-ig-muted">
              JPG, PNG, WEBP o GIF · Máximo 5 MB
            </p>
          </div>
        </div>
      )}

      <TextArea
        label="Pie de foto (opcional)"
        name="caption"
        rows={3}
        maxLength={2200}
        currentLength={caption.length}
        placeholder="Escribe una descripción..."
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />

      <TextInput
        label="Ubicación (opcional)"
        name="location"
        maxLength={100}
        placeholder="ej: Lima, Perú"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
      />

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-ig-border">
        {onCancel && (
          <ActionButton variant="secondary" size="sm" onClick={onCancel}>
            Cancelar
          </ActionButton>
        )}
        <ActionButton
          type="submit"
          variant="primary"
          size="sm"
          disabled={submitting || !file}
        >
          {submitting ? 'Publicando...' : 'Compartir'}
        </ActionButton>
      </div>
    </form>
  );
}
