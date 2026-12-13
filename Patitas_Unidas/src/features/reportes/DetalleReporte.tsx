import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { marcarAtendido, tomarReporte } from './reportes.service';
import { colorDelReporte, ETIQUETA_ESTADO, type Reporte } from './reportes.types';

interface Props {
  reporte: Reporte;
  userId: string | null;
  puedeRescatar: boolean; // true si el rol es rescatista o fundacion
  onCerrar: () => void;
  onActualizado: () => void;
}

export function DetalleReporte({ reporte, userId, puedeRescatar, onCerrar, onActualizado }: Props) {
  const [cargando, setCargando] = useState(false);
  const color = colorDelReporte(reporte);
  const esMiCaso = reporte.rescatista_id !== null && reporte.rescatista_id === userId;

  const ejecutar = async (accion: () => Promise<void>) => {
    try {
      setCargando(true);
      await accion();
      onActualizado();
      onCerrar();
    } catch (error: unknown) {
      Alert.alert('No se pudo actualizar', error instanceof Error ? error.message : 'Intenta de nuevo');
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.tarjeta}>
      <TouchableOpacity style={styles.cerrar} onPress={onCerrar} hitSlop={10}>
        <Text style={styles.cerrarTexto}>✕</Text>
      </TouchableOpacity>

      {reporte.foto_url ? (
        <Image source={{ uri: reporte.foto_url }} style={styles.foto} contentFit="cover" />
      ) : null}

      <View style={[styles.etiqueta, { backgroundColor: color }]}>
        <Text style={styles.etiquetaTexto}>
          {reporte.tipo === 'perdido' ? 'MASCOTA PERDIDA' : 'EMERGENCIA'} · {ETIQUETA_ESTADO[reporte.estado]}
        </Text>
      </View>

      <Text style={styles.descripcion}>{reporte.descripcion ?? 'Sin descripción'}</Text>
      <Text style={styles.fecha}>{new Date(reporte.created_at).toLocaleString()}</Text>

      {cargando ? (
        <ActivityIndicator color="#FF6B4A" style={{ marginTop: 12 }} />
      ) : (
        <>
          {reporte.estado === 'pendiente' && puedeRescatar && (
            <TouchableOpacity style={styles.botonPrincipal} onPress={() => void ejecutar(() => tomarReporte(reporte.id))}>
              <Text style={styles.botonTexto}>🐾 Yo voy al rescate</Text>
            </TouchableOpacity>
          )}

          {reporte.estado === 'pendiente' && !puedeRescatar && (
            <Text style={styles.aviso}>Solo rescatistas y fundaciones pueden tomar casos.</Text>
          )}

          {reporte.estado === 'en_camino' && esMiCaso && (
            <TouchableOpacity
              style={[styles.botonPrincipal, { backgroundColor: '#2A9D8F' }]}
              onPress={() => void ejecutar(() => marcarAtendido(reporte.id))}
            >
              <Text style={styles.botonTexto}>✅ Marcar como atendido</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 14,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cerrar: { position: 'absolute', top: 10, right: 12, zIndex: 2, backgroundColor: '#FFFC', borderRadius: 14, width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  cerrarTexto: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  foto: { width: '100%', height: 170, borderRadius: 12, backgroundColor: '#EEE' },
  etiqueta: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginTop: 10 },
  etiquetaTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  descripcion: { fontSize: 15, color: '#222', marginTop: 8 },
  fecha: { fontSize: 12, color: '#888', marginTop: 4 },
  botonPrincipal: { backgroundColor: '#FF6B4A', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  botonTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  aviso: { marginTop: 12, color: '#666', fontSize: 13, textAlign: 'center' },
});