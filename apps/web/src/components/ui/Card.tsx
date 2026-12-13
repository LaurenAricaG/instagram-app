import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Contenedor estándar de tarjeta estilo Instagram.
 */
export function Card({ children, className = '' }: CardProps) {
  return (
    <section
      className={`rounded-xl border border-ig-border bg-ig-elevated ${className}`}
    >
      {children}
    </section>
  );
}
