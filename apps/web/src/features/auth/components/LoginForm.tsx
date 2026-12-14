'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ActionButton } from '@/components/ui/ActionButton';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { TextInput } from '@/components/ui/TextInput';
import { getErrorMessages } from '@/lib/api';
import { useAuth } from '../AuthContext';

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrors([]);

    try {
      await login({ identifier: identifier.trim(), password });
      router.push('/');
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo iniciar sesión'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <FormErrorAlert errors={errors} />

      <TextInput
        label="Usuario o correo electrónico"
        name="identifier"
        placeholder="ej: lauren_dev o lauren@ejemplo.com"
        autoComplete="username"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        required
      />

      <TextInput
        label="Contraseña"
        name="password"
        type="password"
        placeholder="••••••••"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <ActionButton
        type="submit"
        variant="primary"
        size="md"
        disabled={submitting}
        className="w-full mt-2"
      >
        {submitting ? 'Iniciando sesión...' : 'Entrar'}
      </ActionButton>
    </form>
  );
}
