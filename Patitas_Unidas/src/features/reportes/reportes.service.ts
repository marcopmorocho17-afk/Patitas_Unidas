import { supabase } from '../../lib/supabase';
import type { NuevoReporte, Reporte } from './reportes.types';

const BUCKET = 'reportes';
const TABLA = 'reportes_rescate';

async function usuarioActualId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error('Debes iniciar sesión');
  return data.user.id;
}

// Sube la foto (ya comprimida por el picker) al bucket y devuelve su URL pública
export async function subirFoto(uri: string, userId: string): Promise<string> {
  const respuesta = await fetch(uri);
  const buffer = await respuesta.arrayBuffer();
  const ruta = `${userId}/${Date.now()}.jpg`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(ruta, buffer, { contentType: 'image/jpeg' });
  if (error) throw error;

  return supabase.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}

export async function crearReporte(datos: NuevoReporte): Promise<void> {
  const userId = await usuarioActualId();
  const fotoUrl = await subirFoto(datos.fotoUri, userId);

  const { error } = await supabase.from(TABLA).insert({
    usuario_id: userId,
    tipo: datos.tipo,
    estado: 'pendiente',
    descripcion: datos.descripcion.trim() || null,
    foto_url: fotoUrl,
    latitud: datos.latitud,
    longitud: datos.longitud,
  });
  if (error) throw error;
}

export async function listarReportes(): Promise<Reporte[]> {
  const { data, error } = await supabase
    .from(TABLA)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []) as Reporte[];
}

// "Yo voy al rescate": solo funciona si el caso sigue pendiente
export async function tomarReporte(id: string): Promise<void> {
  const userId = await usuarioActualId();
  const { data, error } = await supabase
    .from(TABLA)
    .update({ estado: 'en_camino', rescatista_id: userId })
    .eq('id', id)
    .eq('estado', 'pendiente')
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error('Otro rescatista ya tomó este caso o no tienes permiso para hacerlo.');
  }
}

export async function marcarAtendido(id: string): Promise<void> {
  const userId = await usuarioActualId();
  const { data, error } = await supabase
    .from(TABLA)
    .update({ estado: 'atendido' })
    .eq('id', id)
    .eq('rescatista_id', userId)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error('Solo el rescatista que tomó el caso puede marcarlo como atendido.');
  }
}

export async function obtenerRolActual(): Promise<string | null> {
  const userId = await usuarioActualId();
  const { data } = await supabase.from('perfiles').select('rol').eq('id', userId).maybeSingle();
  return (data?.rol as string | undefined) ?? null;
}

// Avisa cada vez que se inserta o cambia un reporte. Devuelve la función para desuscribirse.
export function suscribirReportes(alCambiar: () => void): () => void {
  const canal = supabase
    .channel(`radar-reportes-${Date.now()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: TABLA }, () => alCambiar())
    .subscribe();

  return () => {
    void supabase.removeChannel(canal);
  };
}