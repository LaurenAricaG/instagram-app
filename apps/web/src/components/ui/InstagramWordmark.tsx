import Link from 'next/link';

interface InstagramWordmarkProps {
  className?: string;
}

/**
 * Marca visual reutilizada entre el Sidebar de escritorio y el header móvil.
 */
export function InstagramWordmark({ className = '' }: InstagramWordmarkProps) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 font-bold tracking-tight text-ig-text select-none ${className}`}
    >
      <span className="h-6 w-6 rounded-lg ig-story-ring p-[2px] inline-flex items-center justify-center">
        <span className="h-full w-full rounded-[5px] bg-ig-primary flex items-center justify-center text-[11px] font-extrabold text-ig-text">
          IG
        </span>
      </span>
      <span className="text-xl tracking-tight">Instagram</span>
    </Link>
  );
}
