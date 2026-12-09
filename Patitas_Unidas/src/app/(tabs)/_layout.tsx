// Define la barra inferior y configura navegación, títulos, colores e iconos de las pestañas.
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

export default function TabLayout() {
  // screenOptions comparte opciones con todas las pestañas: cambiar estos valores afecta la barra completa.
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FF6B4A',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: { height: 65, paddingBottom: 8 },
        headerStyle: { backgroundColor: '#FF6B4A' },
        headerTintColor: '#fff',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Radar',
          // Si Expo no entrega color, usa el gris configurado para pestañas inactivas.
          tabBarIcon: ({ color }) => (
            <Ionicons name="map" size={24} color={typeof color === 'string' ? color : '#8E8E93'} />
          ),
        }}
      />
      <Tabs.Screen
        name="adopcion"
        options={{
          title: 'Adopción',
          tabBarIcon: ({ color }) => (
            <Ionicons name="heart" size={24} color={typeof color === 'string' ? color : '#8E8E93'} />
          ),
        }}
      />
      <Tabs.Screen
        name="sos"
        options={{
          title: 'SOS',
          tabBarIcon: () => (
            <View
              style={{
                backgroundColor: '#E63946',
                width: 56,
                height: 56,
                borderRadius: 28,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 20,
                elevation: 5,
              }}
            >
              <Ionicons name="camera" size={28} color="#fff" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="asistente"
        options={{
          title: 'Asistente IA',
          tabBarIcon: ({ color }) => (
            <Ionicons name="medkit" size={24} color={typeof color === 'string' ? color : '#8E8E93'} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Comunidad',
          tabBarIcon: ({ color }) => (
            <Ionicons name="paw" size={24} color={typeof color === 'string' ? color : '#8E8E93'} />
          ),
        }}
      />
    </Tabs>
  );
}
