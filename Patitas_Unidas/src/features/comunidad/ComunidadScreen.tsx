import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { cerrarSesion } from '../auth/auth.service';
import { FUNDACIONES_CUENCA } from './fundaciones.data';
import { router } from 'expo-router';

export function ComunidadScreen() {
  const [perfil, setPerfil] = useState<{ nombre: string; rol: string } | null>(null);

  useEffect(() => {
    async function cargarPerfil() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('perfiles')
          .select('nombre, rol')
          .eq('id', user.id)
          .single();
        if (data) setPerfil(data);
      }
    }
    cargarPerfil();
  }, []);

  const manejarCerrarSesion = async () => {
    await cerrarSesion();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* Tarjeta de Perfil del Usuario */}
      <View style={styles.perfilCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={32} color="#FFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.nombreUsuario}>{perfil?.nombre || 'Usuario Patitas Unidas'}</Text>
          <View style={styles.badgeRol}>
            <Text style={styles.textoRol}>{(perfil?.rol || 'ciudadano').toUpperCase()} • CUENCA</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.btnSalir} onPress={manejarCerrarSesion}>
          <Ionicons name="log-out-outline" size={22} color="#E63946" />
        </TouchableOpacity>
      </View>

      <View style={styles.versionBox}>
        <Ionicons name="rocket-outline" size={15} color="#E65100" />
        <Text style={styles.versionTexto}>Versión 1.0 · Primera versión</Text>
      </View>

      {/* Sección de Fundaciones Locales */}
      <Text style={styles.seccionTitulo}>Fundaciones Aliadas en Cuenca</Text>
      <Text style={styles.seccionSubtitulo}>
        Conecta directamente para donar insumos, ser hogar temporal o reportar casos.
      </Text>

      {FUNDACIONES_CUENCA.map((fund) => (
        <View key={fund.id} style={styles.cardFundacion}>
          <View style={styles.cardHeader}>
            <Ionicons name="paw" size={20} color="#FF6B4A" />
            <Text style={styles.nombreFundacion}>{fund.nombre}</Text>
          </View>
          <Text style={styles.dato}><Text style={styles.bold}>Sector:</Text> {fund.sector}</Text>
          <Text style={styles.dato}><Text style={styles.bold}>Enfoque:</Text> {fund.enfoque}</Text>
          
          <View style={styles.urgenciaBox}>
            <Text style={styles.urgenciaTexto}>🚨 Necesidad urgente: {fund.necesidadUrgente}</Text>
          </View>

          <TouchableOpacity
            style={styles.btnContactar}
            onPress={() => Linking.openURL(`tel:${fund.telefono}`)}
          >
            <Ionicons name="call" size={16} color="#FFF" />
            <Text style={styles.btnContactarTexto}>Contactar Refugio ({fund.telefono})</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F5', padding: 16 },
  perfilCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    elevation: 2,
    gap: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#2A9D8F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nombreUsuario: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  badgeRol: {
    backgroundColor: '#FFE8E2',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  textoRol: { fontSize: 11, fontWeight: 'bold', color: '#E65100' },
  btnSalir: { padding: 8, backgroundColor: '#FFEBEE', borderRadius: 10 },
  versionBox: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFE8E2',
    borderWidth: 1,
    borderColor: '#F5C5B7',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 18,
  },
  versionTexto: { fontSize: 12, fontWeight: '700', color: '#C44536' },
  seccionTitulo: { fontSize: 20, fontWeight: 'bold', color: '#E65100', marginBottom: 4 },
  seccionSubtitulo: { fontSize: 13, color: '#666', marginBottom: 14 },
  cardFundacion: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F0E6DF',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  nombreFundacion: { fontSize: 17, fontWeight: 'bold', color: '#222' },
  dato: { fontSize: 13, color: '#444', marginBottom: 4 },
  bold: { fontWeight: 'bold' },
  urgenciaBox: {
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 12,
  },
  urgenciaTexto: { fontSize: 12, fontWeight: '600', color: '#E65100' },
  btnContactar: {
    flexDirection: 'row',
    backgroundColor: '#2A9D8F',
    padding: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  btnContactarTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
});
