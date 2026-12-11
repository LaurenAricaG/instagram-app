'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { ActionButton } from './ActionButton';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'ig-theme';

interface ThemeToggleProps {
  compact?: boolean;
}

/**
 * Alterna entre el tema claro y oscuro oficial de Instagram usando [data-theme].
 */
export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
    const preferred: Theme =
      saved ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light');

    document.documentElement.setAttribute('data-theme', preferred);
    setTheme(preferred);
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEY, next);
    setTheme(next);
  };

  const Icon = theme === 'dark' ? Sun : Moon;
  const label = theme === 'dark' ? 'Modo claro' : 'Modo oscuro';

  return (
    <ActionButton
      variant="ghost"
      size="sm"
      onClick={toggleTheme}
      aria-label={label}
      className={compact ? 'px-2 py-2' : 'w-full justify-start px-3 py-2.5'}
    >
      <Icon className="h-5 w-5 shrink-0" />
      {!compact && <span className="text-sm">{label}</span>}
    </ActionButton>
  );
}
