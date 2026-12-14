// Esquemas de validación usados por react-hook-form antes de llamar a Supabase.
import { z } from 'zod';

// Reglas de registro. Modificar los mínimos y textos para cambiar validaciones o mensajes.
export const registroSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 letras'),
  email: z.string().email('Ingresa un correo electrónico válido'),
  password: z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres'),
  rol: z.enum(['ciudadano', 'rescatista', 'fundacion']),
});

// Reglas de inicio de sesión; cambie los mínimos o mensajes en estas líneas.
export const loginSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido'),
  password: z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres'),
});

// Tipos automáticos para TypeScript: permiten reutilizar los datos tipados en formularios y servicios.
export type RegistroFormData = z.infer<typeof registroSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
