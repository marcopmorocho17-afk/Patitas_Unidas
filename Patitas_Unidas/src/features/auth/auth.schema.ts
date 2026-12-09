import { z } from 'zod';

// Reglas para cuando un usuario nuevo se registra
export const registroSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 letras'),
  email: z.string().email('Ingresa un correo electrónico válido'),
  password: z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres'),
  rol: z.enum(['ciudadano', 'rescatista', 'fundacion']),
});

// Reglas para cuando un usuario existente inicia sesión
export const loginSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido'),
  password: z.string().min(6, 'La contraseña debe tener mínimo 6 caracteres'),
});

// Tipos automáticos para TypeScript
export type RegistroFormData = z.infer<typeof registroSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
