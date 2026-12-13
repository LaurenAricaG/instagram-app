import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

/**
 * Estado vacío o informativo reutilizable en listas y perfiles.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 rounded-xl border border-dashed border-ig-border bg-ig-secondary/50 space-y-3">
      <div className="h-12 w-12 rounded-full border border-ig-border bg-ig-elevated flex items-center justify-center text-ig-text">
        <Icon className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <div className="space-y-1 max-w-sm">
        <h3 className="text-sm font-semibold text-ig-text">{title}</h3>
        <p className="text-xs text-ig-muted">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
