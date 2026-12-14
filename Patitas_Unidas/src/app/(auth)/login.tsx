// Ruta de pantalla de inicio de sesión: conecta Expo Router con el formulario reutilizable.
import { LoginForm } from '@/features/auth/LoginForm';

export default function LoginScreen() {
  // LoginForm contiene estados, validación y llamada a Supabase; esta pantalla solo lo monta.
  return <LoginForm />;
}
