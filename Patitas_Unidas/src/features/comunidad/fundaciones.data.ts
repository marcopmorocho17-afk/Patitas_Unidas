export interface Fundacion {
  id: string;
  nombre: string;
  sector: string;
  enfoque: string;
  necesidadUrgente: string;
  telefono: string;
}

export const FUNDACIONES_CUENCA: Fundacion[] = [
  {
    id: '1',
    nombre: 'Fundación ARCA',
    sector: 'Centro / Varios sectores - Cuenca',
    enfoque: 'Rescate, esterilización y adopción responsable',
    necesidadUrgente: 'Alimento para cachorros y desparasitantes',
    telefono: '+593 99 845 1230',
  },
  {
    id: '2',
    nombre: 'Fundación FAAN (Familia Amor Animal)',
    sector: 'Parroquia Tarqui - Cuenca',
    enfoque: 'Albergue de perros rescatados y rehabilitación',
    necesidadUrgente: 'Croquetas adulto y cobijas en buen estado',
    telefono: '+593 98 765 4321',
  },
  {
    id: '3',
    nombre: 'Fundación Peluditos Cuenca',
    sector: 'Ricaurte / El Valle - Cuenca',
    enfoque: 'Atención médica de emergencia y hogares temporales',
    necesidadUrgente: 'Gasas, suero fisiológico y hogares de paso',
    telefono: '+593 99 112 2334',
  },
  {
    id: '4',
    nombre: 'Rescate Animal Cuenca',
    sector: 'Toda la ciudad de Cuenca',
    enfoque: 'Reporte de casos callejeros y mascotas perdidas',
    necesidadUrgente: 'Voluntarios con transporte para emergencias',
    telefono: '+593 98 445 5667',
  },
];
