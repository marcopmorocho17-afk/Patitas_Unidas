import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { router, useFocusEffect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { cerrarSesion } from '@/features/auth/auth.service';
import { DetalleReporte } from '@/features/reportes/DetalleReporte';
import {
  listarReportes,
  obtenerRolActual,
  suscribirReportes,
} from '@/features/reportes/reportes.service';
import {
  COLORES,
  CUENCA_REGION,
  pinDelReporte,
  type Reporte,
} from '@/features/reportes/reportes.types';

export default function RadarScreen() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [seleccionado, setSeleccionado] = useState<Reporte | null>(null);
  const [rol, setRol] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [tieneGps, setTieneGps] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const lista = await listarReportes();
      setReportes(lista);
      setSeleccionado((actual) => (actual ? (lista.find((r) => r.id === actual.id) ?? null) : null));
    } catch (error) {
      console.warn('No se pudieron cargar los reportes', error);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setTieneGps(status === 'granted');
      const { data } = await supabase.auth.getUser();
      setUserId(data.user?.id ?? null);
      if (data.user) setRol(await obtenerRolActual());
    })();
  }, []);

  useFocusEffect(
    useCallback(() => {
      void cargar();
      return suscribirReportes(() => void cargar());
    }, [cargar]),
  );

  const salir = async () => {
    await cerrarSesion();
    router.replace('/(auth)/login');
  };

  const urgentes = reportes.filter((r) => r.estado === 'pendiente' && r.tipo === 'urgente').length;

  return (
    <View style={styles.contenedor}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={CUENCA_REGION}
        showsUserLocation={tieneGps}
        showsMyLocationButton={tieneGps}
        onPress={() => setSeleccionado(null)}
      >
        {reportes.map((r) => (
          <Marker
            key={r.id}
            coordinate={{ latitude: r.latitud, longitude: r.longitud }}
            pinColor={pinDelReporte(r)}
            onPress={(e) => {
              e.stopPropagation();
              setSeleccionado(r);
            }}
          />
        ))}
      </MapView>

      <View style={styles.leyenda}>
        <Text style={styles.leyendaTitulo}>{urgentes} urgentes</Text>
        <Text style={[styles.leyendaItem, { color: COLORES.urgente }]}>● Urgente</Text>
        <Text style={[styles.leyendaItem, { color: COLORES.perdido }]}>● Perdido</Text>
        <Text style={[styles.leyendaItem, { color: COLORES.atendido }]}>● Atendido</Text>
      </View>

      <TouchableOpacity style={styles.salir} onPress={() => void salir()}>
        <Text style={styles.salirTexto}>Salir</Text>
      </TouchableOpacity>

      {seleccionado && (
        <DetalleReporte
          reporte={seleccionado}
          userId={userId}
          puedeRescatar={rol === 'rescatista' || rol === 'fundacion'}
          onCerrar={() => setSeleccionado(null)}
          onActualizado={() => void cargar()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1 },
  leyenda: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FFFE',
    borderRadius: 12,
    padding: 8,
    elevation: 4,
  },
  leyendaTitulo: { fontWeight: 'bold', marginBottom: 2, color: '#222' },
  leyendaItem: { fontSize: 12, fontWeight: '600' },
  salir: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#E63946',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 4,
  },
  salirTexto: { color: '#FFF', fontWeight: 'bold' },
});