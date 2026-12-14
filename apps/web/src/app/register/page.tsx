import { AuthCardLayout } from '@/features/auth/components/AuthCardLayout';
import { RegisterForm } from '@/features/auth/components/RegisterForm';

export default function RegisterPage() {
  return (
    <AuthCardLayout
      subtitle="Regístrate para crear tu perfil con contraseña encriptada y token JWT."
      footerText="¿Ya tienes una cuenta?"
      footerLinkLabel="Inicia sesión"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthCardLayout>
  );
}
