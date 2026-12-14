import { AuthCardLayout } from '@/features/auth/components/AuthCardLayout';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <AuthCardLayout
      subtitle="Inicia sesión para ver fotos, perfiles y probar rutas protegidas en NestJS."
      footerText="¿No tienes una cuenta?"
      footerLinkLabel="Regístrate"
      footerLinkHref="/register"
    >
      <LoginForm />
    </AuthCardLayout>
  );
}
