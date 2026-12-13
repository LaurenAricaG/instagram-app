import type { InputHTMLAttributes } from 'react';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

/**
 * Campo de texto reutilizable con estética de formularios de Instagram.
 */
export function TextInput({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}: TextInputProps) {
  const inputId = id ?? props.name;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-ig-text"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-lg border bg-ig-secondary px-3 py-2 text-sm text-ig-text placeholder:text-ig-muted focus:outline-none focus:ring-1 transition-colors ${
          error
            ? 'border-ig-like focus:border-ig-like focus:ring-ig-like'
            : 'border-ig-border focus:border-ig-muted focus:ring-ig-muted'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-ig-like">{error}</p>}
      {!error && hint && <p className="text-xs text-ig-muted">{hint}</p>}
    </div>
  );
}
