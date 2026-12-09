import { z } from 'zod';

export const perfilHogarSchema = z.object({
  vivienda: z.enum(['departamento', 'casa_patio'], {
    error: 'Selecciona tu tipo de vivienda',
  }),
  tiempoLibre: z.enum(['poco', 'moderado', 'alto'], {
    error: 'Selecciona tu disponibilidad diaria',
  }),
  experiencia: z.boolean(),
});

export type PerfilHogarData = z.infer<typeof perfilHogarSchema>;
