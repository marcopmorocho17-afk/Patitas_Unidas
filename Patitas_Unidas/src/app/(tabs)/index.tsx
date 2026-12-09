// Pantalla principal temporal del radar y punto de acceso para cerrar sesión.
import { View, Text, TouchableOpacity } from 'react-native';
import { cerrarSesion } from '../../features/auth/auth.service';
import { router } from 'expo-router';

export default function RadarScreen() {
  // Cierra la sesión en Supabase y reemplaza la navegación por la pantalla de login.
  const salir = async () => {
    // cerrarSesion borra la sesión remota; si falla, el flujo actual aún no maneja ese error.
    await cerrarSesion();
    router.replace('/(auth)/login');
  };

  return (
    // Los estilos en línea permiten modificar rápidamente espacio, posición y aspecto de esta pantalla.
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Radar Patitas Unidas - Cuenca</Text>
      <TouchableOpacity onPress={salir} style={{ backgroundColor: '#E63946', padding: 12, borderRadius: 8 }}>
        <Text style={{ color: '#fff', fontWeight: 'bold' }}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
}
