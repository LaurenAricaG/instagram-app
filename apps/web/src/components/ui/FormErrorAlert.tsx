interface FormErrorAlertProps {
  errors: string[];
}

/**
 * Alerta reutilizable para mostrar errores de validación devueltos por NestJS.
 */
export function FormErrorAlert({ errors }: FormErrorAlertProps) {
  if (errors.length === 0) return null;

  return (
    <div
      role="alert"
      className="rounded-lg border border-ig-like/30 bg-ig-like/10 p-3 space-y-1"
    >
      {errors.map((message, index) => (
        <p key={index} className="text-xs text-ig-like">
          • {message}
        </p>
      ))}
    </div>
  );
}
