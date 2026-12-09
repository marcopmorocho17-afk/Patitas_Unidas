import { View, Text, TouchableOpacity } from 'react-native';
import { cerrarSesion } from '../../features/auth/auth.service';
import { router } from 'expo-router';

export default function RadarScreen() {
  const salir = async () => {
    await cerrarSesion();
    router.replace('/(auth)/login');
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Radar Patitas Unidas - Cuenca</Text>
      <TouchableOpacity onPress={salir} style={{ backgroundColor: '#E63946', padding: 12, borderRadius: 8 }}>
        <Text style={{ color: '#fff', fontWeight: 'bold' }}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
}
