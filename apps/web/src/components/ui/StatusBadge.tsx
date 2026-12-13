type BadgeTone = 'online' | 'offline' | 'loading';

interface StatusBadgeProps {
  tone: BadgeTone;
  label: string;
}

const TONE_CLASSES: Record<BadgeTone, { pill: string; dot: string }> = {
  online: {
    pill: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
    dot: 'bg-emerald-500',
  },
  offline: {
    pill: 'bg-ig-like/10 text-ig-like border-ig-like/25',
    dot: 'bg-ig-like',
  },
  loading: {
    pill: 'bg-ig-hover text-ig-muted border-ig-border',
    dot: 'bg-ig-muted animate-pulse',
  },
};

/**
 * Pill reutilizable para mostrar el estado de conexión o fase.
 */
export function StatusBadge({ tone, label }: StatusBadgeProps) {
  const styles = TONE_CLASSES[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles.pill}`}
    >
      <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
      {label}
    </span>
  );
}
