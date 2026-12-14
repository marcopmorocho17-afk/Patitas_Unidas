export interface MascotaAdopcion {
  id: string;
  nombre: string;
  especie: 'Perro' | 'Gato';
  edad: string;
  energia: 'alta' | 'media' | 'baja';
  idealDepartamento: boolean;
  requiereExperiencia: boolean;
  fundacion: string;
  historia: string;
  foto: string;
}

export const MASCOTAS_CUENCA: MascotaAdopcion[] = [
  {
    id: '1',
    nombre: 'Canela',
    especie: 'Perro',
    edad: '2 años',
    energia: 'media',
    idealDepartamento: true,
    requiereExperiencia: false,
    fundacion: 'Fundación ARCA',
    historia: 'Rescatada cerca del río Tomebamba. Muy cariñosa, tranquila y acostumbrada a paseos cortos.',
    foto: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: '2',
    nombre: 'Toby',
    especie: 'Perro',
    edad: '1 año',
    energia: 'alta',
    idealDepartamento: false,
    requiereExperiencia: true,
    fundacion: 'Fundación FAAN',
    historia: 'Juguetón y lleno de energía. Ideal para familias activas con patio cerrado.',
    foto: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: '3',
    nombre: 'Luna',
    especie: 'Gato',
    edad: '8 meses',
    energia: 'baja',
    idealDepartamento: true,
    requiereExperiencia: false,
    fundacion: 'Fundación Peluditos Cuenca',
    historia: 'Esterilizada y vacunada. Súper dócil, perfecta para acompañar en departamento.',
    foto: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80',
  },
];
