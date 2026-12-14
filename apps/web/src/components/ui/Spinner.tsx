type SpinnerSize = 'sm' | 'md' | 'lg';

interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
}

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-[3px]',
};

/**
 * Indicador de carga reutilizable.
 */
export function Spinner({ size = 'md', label = 'Cargando...' }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className="inline-flex items-center justify-center gap-2 text-ig-muted"
    >
      <span
        className={`${SIZE_CLASSES[size]} rounded-full border-ig-border border-t-ig-accent animate-spin`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
