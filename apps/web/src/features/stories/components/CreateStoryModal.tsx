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
import { Modal } from '@/components/ui/Modal';
import { TextInput } from '@/components/ui/TextInput';
import { getErrorMessages } from '@/lib/api';
import { createStory } from '../stories.api';
import type { StoryItem } from '../types';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

interface CreateStoryModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (story: StoryItem) => void;
}

/**
 * Modal para publicar una Story temporal de 24 horas en POST /api/stories.
 */
export function CreateStoryModal({
  open,
  onClose,
  onCreated,
}: CreateStoryModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!open) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setFile(null);
      setPreviewUrl(null);
      setCaption('');
      setErrors([]);
    }
  }, [open, previewUrl]);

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

    if (previewUrl) URL.revokeObjectURL(previewUrl);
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setErrors(['Selecciona una imagen para tu historia']);
      return;
    }

    setSubmitting(true);
    setErrors([]);

    const formData = new FormData();
    formData.append('image', file);
    if (caption.trim()) formData.append('caption', caption.trim());

    try {
      const created = await createStory(formData);
      onCreated(created);
      onClose();
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo subir la historia'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Subir a tu historia (24h)">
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
          <div className="relative mx-auto w-56 aspect-[9/16] rounded-xl overflow-hidden border border-ig-border bg-black">
            <img
              src={previewUrl}
              alt="Vista previa de historia"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setFile(null);
                setPreviewUrl(null);
              }}
              aria-label="Quitar imagen"
              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/90 cursor-pointer"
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
                Elige una foto para tu Story
              </p>
              <p className="text-xs text-ig-muted">
                Desaparecerá automáticamente en 24 horas · Máx. 5 MB
              </p>
            </div>
          </div>
        )}

        <TextInput
          label="Texto corto (opcional)"
          name="caption"
          maxLength={200}
          placeholder="Escribe algo breve..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-ig-border">
          <ActionButton variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </ActionButton>
          <ActionButton
            type="submit"
            variant="primary"
            size="sm"
            disabled={submitting || !file}
          >
            {submitting ? 'Subiendo...' : 'Publicar historia'}
          </ActionButton>
        </div>
      </form>
    </Modal>
  );
}
