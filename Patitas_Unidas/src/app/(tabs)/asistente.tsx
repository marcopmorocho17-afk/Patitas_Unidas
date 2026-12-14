import { Text } from 'react-native';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';

export default function PantallaTemporal() {
  // Contenedor temporal centrado. Aquí puede agregarse el chat o consulta al asistente.
  return (
    <AnimatedEntrance style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 16, fontWeight: '600' }}>Sección en desarrollo</Text>
    </AnimatedEntrance>
  );
}
