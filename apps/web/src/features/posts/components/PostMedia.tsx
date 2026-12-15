import { resolveMediaUrl } from '@/lib/api';

interface PostMediaProps {
  imageUrl: string;
  alt: string;
}

/**
 * Contenedor cuadrado 1:1 estilo Instagram para la imagen de la publicación.
 */
export function PostMedia({ imageUrl, alt }: PostMediaProps) {
  return (
    <div className="w-full aspect-square bg-ig-secondary border-y border-ig-border overflow-hidden">
      <img
        src={resolveMediaUrl(imageUrl)}
        alt={alt}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
