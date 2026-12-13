export type TipoReporte = 'urgente' | 'perdido';
export type EstadoReporte = 'pendiente' | 'en_camino' | 'atendido';

export interface Reporte {
  id: string;
  created_at: string;
  usuario_id: string | null;
  tipo: TipoReporte;
  estado: EstadoReporte;
  descripcion: string | null;
  foto_url: string | null;
  latitud: number;
  longitud: number;
  rescatista_id: string | null;
}

export interface NuevoReporte {
  tipo: TipoReporte;
  descripcion: string;
  fotoUri: string;
  latitud: number;
  longitud: number;
}

// Cuenca, Ecuador
export const CUENCA_REGION = {
  latitude: -2.9001,
  longitude: -79.0059,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

export const COLORES = {
  urgente: '#E63946', // rojo
  perdido: '#F4B400', // amarillo
  atendido: '#2A9D8F', // verde
};

// Rojo: urgente | Amarillo: perdido | Verde: atendido
export function colorDelReporte(r: Pick<Reporte, 'tipo' | 'estado'>): string {
  if (r.estado === 'atendido') return COLORES.atendido;
  return r.tipo === 'perdido' ? COLORES.perdido : COLORES.urgente;
}

// Para el prop pinColor de <Marker />
export function pinDelReporte(r: Pick<Reporte, 'tipo' | 'estado'>): 'red' | 'yellow' | 'green' {
  if (r.estado === 'atendido') return 'green';
  return r.tipo === 'perdido' ? 'yellow' : 'red';
}

export const ETIQUETA_ESTADO: Record<EstadoReporte, string> = {
  pendiente: 'Esperando ayuda',
  en_camino: 'Un rescatista va en camino',
  atendido: 'Caso atendido',
};