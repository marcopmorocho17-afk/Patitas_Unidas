// Operaciones de autenticación separadas de la interfaz visual.
import { supabase } from '../../lib/supabase';
import { RegistroFormData, LoginFormData } from './auth.schema';

export type DatosPersonalesPerfil = {
  primerNombre: string;
  segundoNombre: string;
  primerApellido: string;
  segundoApellido: string;
  telefono: string;
};

// Registra credenciales en auth y guarda el perfil en la tabla 'perfiles'.
// Si se cambia la tabla o sus columnas, actualice también el objeto insertado.
export async function registrarUsuario(datos: RegistroFormData) {
  // Crea las credenciales de acceso: modifica solo los campos permitidos por Supabase Auth.
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: datos.email,
    password: datos.password,
  });

  // Lanza el error para que el formulario muestre el mensaje correspondiente.
  if (authError) throw authError;

  // Solo crea el perfil si Supabase devolvió un usuario creado o confirmado.
  if (authData.user) {
    const { error: perfilError } = await supabase.from('perfiles').insert({
      id: authData.user.id,
      nombre: datos.nombre,
      rol: datos.rol,
    });

    // Propaga errores de columnas, tabla o políticas RLS al formulario.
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

// Inicia sesión con correo y contraseña de un usuario existente.
export async function iniciarSesion(datos: LoginFormData) {
  // Consulta Auth con las credenciales validadas por loginSchema.
  const { data, error } = await supabase.auth.signInWithPassword({
    email: datos.email,
    password: datos.password,
  });

  // Propaga credenciales incorrectas para mostrarlas desde el formulario.
  if (error) throw error;
  return data;
}

// Cierra la sesión actual y elimina la persistencia administrada por Supabase.
export async function cerrarSesion() {
  // signOut invalida la sesión y borra los datos persistidos por el cliente.
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
