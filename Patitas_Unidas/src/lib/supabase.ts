// Persistencia local y cliente de Supabase compartido por toda la aplicación.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// URL base del proyecto. Se puede reemplazar al crear otro proyecto de Supabase.
// Para una sesión persistente, esta URL debe ser la URL pública del proyecto,
// normalmente https://<id-del-proyecto>.supabase.co sin añadir /rest/v1.
const supabaseUrl = 'https://cwfzzjtvjizlzfokykze.supabase.co/rest/v1/';

// Clave pública compatible con el uso en el cliente. No colocar aquí secretos privados.
const supabaseAnonKey = 'sb_publishable_H89FkpXlhEm0hYigFV-yXA_9wfIVPAY';

// Se crea una sola instancia para reutilizarla en autenticación, tablas y consultas.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // AsyncStorage guarda la sesión en el dispositivo.
    storage: AsyncStorage,
    // Renovación automática del token antes de que expire.
    autoRefreshToken: true,
    // Mantiene la sesión iniciada cuando el usuario vuelve a abrir la app.
    persistSession: true,
    // Deshabilitado porque esta app móvil no recibe callbacks por URL.
    detectSessionInUrl: false,
  },
});
