import type { TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  currentLength?: number;
}

/**
 * Área de texto reutilizable con contador opcional de caracteres (ej: bio de 150).
 */
export function TextArea({
  label,
  error,
  currentLength,
  maxLength,
  id,
  className = '',
  ...props
}: TextAreaProps) {
  const textareaId = id ?? props.name;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-semibold text-ig-text"
          >
            {label}
          </label>
        )}
        {typeof maxLength === 'number' && typeof currentLength === 'number' && (
          <span className="text-[11px] text-ig-muted">
            {currentLength}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        id={textareaId}
        maxLength={maxLength}
        className={`w-full rounded-lg border bg-ig-secondary px-3 py-2 text-sm text-ig-text placeholder:text-ig-muted focus:outline-none focus:ring-1 transition-colors resize-none ${
          error
            ? 'border-ig-like focus:border-ig-like focus:ring-ig-like'
            : 'border-ig-border focus:border-ig-muted focus:ring-ig-muted'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-ig-like">{error}</p>}
    </div>
  );
}
