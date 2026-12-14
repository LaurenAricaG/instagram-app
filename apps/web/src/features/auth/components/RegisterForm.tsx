'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ActionButton } from '@/components/ui/ActionButton';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { TextInput } from '@/components/ui/TextInput';
import { getErrorMessages } from '@/lib/api';
import { useAuth } from '../AuthContext';

export function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrors([]);

    try {
      await register({
        email: email.trim(),
        fullName: fullName.trim(),
        username: username.trim(),
        password,
      });
      router.push('/');
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo completar el registro'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <FormErrorAlert errors={errors} />

      <TextInput
        label="Correo electrónico"
        name="email"
        type="email"
        placeholder="lauren@ejemplo.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <TextInput
        label="Nombre completo"
        name="fullName"
        placeholder="Lauren Arica"
        autoComplete="name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
      />

      <TextInput
        label="Nombre de usuario"
        name="username"
        placeholder="lauren_dev"
        autoComplete="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />

      <TextInput
        label="Contraseña"
        name="password"
        type="password"
        placeholder="Mínimo 6 caracteres"
        autoComplete="new-password"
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
        {submitting ? 'Creando cuenta...' : 'Registrarte'}
      </ActionButton>
    </form>
  );
}
