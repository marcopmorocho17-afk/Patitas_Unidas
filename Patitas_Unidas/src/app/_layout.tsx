// Configura el contenedor principal y controla la sesión global al iniciar la app.
import { useEffect, useState } from 'react';
import { Stack, router } from 'expo-router';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export default function RootLayout() {
  // Guarda en memoria si existe una sesión activa. Puede ampliarse con datos del perfil.
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    // Recupera la sesión almacenada en AsyncStorage al abrir la aplicación.
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);

      // Sin sesión se envía al registro. Modificar esta ruta para cambiar la entrada inicial.
      if (!session) {
        router.replace('/(auth)/registro');
      }
    });

    // Escucha inicio de sesión, cierre de sesión y renovaciones de token.
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    // Cancela el listener al desmontar el layout para evitar fugas de memoria.
    return () => authListener.subscription.unsubscribe();
  }, []);

  // Stack registra todas las pantallas y oculta las barras superiores predeterminadas.
  // Se puede cambiar headerShown para mostrar una barra en alguna pantalla.
  return <Stack screenOptions={{ headerShown: false }} />;
}
