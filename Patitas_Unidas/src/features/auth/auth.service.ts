import { supabase } from '../../lib/supabase';
import { RegistroFormData, LoginFormData } from './auth.schema';

export type DatosPersonalesPerfil = {
  primerNombre: string;
  segundoNombre: string;
  primerApellido: string;
  segundoApellido: string;
  telefono: string;
};

// 1. Registrar usuario nuevo y guardar su rol en la tabla 'perfiles'
export async function registrarUsuario(datos: RegistroFormData) {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: datos.email,
    password: datos.password,
  });

  if (authError) throw authError;

  if (authData.user) {
    const { error: perfilError } = await supabase.from('perfiles').insert({
      id: authData.user.id,
      nombre: datos.nombre,
      rol: datos.rol,
    });

    if (perfilError) throw perfilError;
  }

  return authData;
}

export async function actualizarDatosPersonales(datos: DatosPersonalesPerfil) {
  const { data, error } = await supabase.auth.updateUser({
    data: {
      primer_nombre: datos.primerNombre,
      segundo_nombre: datos.segundoNombre,
      primer_apellido: datos.primerApellido,
      segundo_apellido: datos.segundoApellido,
      telefono: datos.telefono,
    },
  });

  if (error) throw error;
  return data.user;
}

// 2. Iniciar sesión con un usuario existente
export async function iniciarSesion(datos: LoginFormData) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: datos.email,
    password: datos.password,
  });

  if (error) throw error;
  return data;
}

// 3. Cerrar sesión
export async function cerrarSesion() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
