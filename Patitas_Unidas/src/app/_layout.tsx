import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function RootLayout() {
  useEffect(() => {
    void supabase.auth.getSession().then(({ data: { session } }) => {
      router.replace(session ? '/(tabs)' : '/(auth)/registro');
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        router.replace('/(tabs)');
      } else if (event === 'SIGNED_OUT') {
        router.replace('/(auth)/registro');
      }
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
