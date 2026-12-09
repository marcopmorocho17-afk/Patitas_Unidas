import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { perfilHogarSchema, PerfilHogarData } from './adopcion.schema';
import { MASCOTAS_CUENCA, MascotaAdopcion } from './mascotas.data';

export function AdopcionScreen() {
  const [preferencias, setPreferencias] = useState<PerfilHogarData | null>(null);
  const [solicitudesEnviadas, setSolicitudesEnviadas] = useState<string[]>([]);

  const { control, handleSubmit } = useForm<PerfilHogarData>({
    resolver: zodResolver(perfilHogarSchema),
    defaultValues: {
      vivienda: 'departamento',
      tiempoLibre: 'moderado',
      experiencia: false,
    },
  });
  const guardarPreferencias = handleSubmit((data) => setPreferencias(data));

  // Cálculo de compatibilidad inteligente según hogar
  const calcularMatch = (mascota: MascotaAdopcion): number => {
    if (!preferencias) return 80;
    let puntaje = 50;

    if (preferencias.vivienda === 'casa_patio' || mascota.idealDepartamento) puntaje += 25;
    if (preferencias.tiempoLibre === 'alto' || mascota.energia !== 'alta') puntaje += 15;
    if (preferencias.experiencia || !mascota.requiereExperiencia) puntaje += 10;

    return Math.min(puntaje, 99);
  };

  const mascotasOrdenadas = [...MASCOTAS_CUENCA].sort(
    (a, b) => calcularMatch(b) - calcularMatch(a)
  );

  const solicitarAdopcion = (mascota: MascotaAdopcion) => {
    if (!solicitudesEnviadas.includes(mascota.id)) {
      setSolicitudesEnviadas([...solicitudesEnviadas, mascota.id]);
      alert(`¡Solicitud enviada a ${mascota.fundacion} para adoptar a ${mascota.nombre}! Pronto te contactarán.`);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* Bloque de Cuestionario Match */}
      <View style={styles.formCard}>
        <Text style={styles.titulo}>Encuentra tu Match Ideal 🐾</Text>
        <Text style={styles.subtitulo}>Cuéntanos sobre tu hogar en Cuenca para ordenar las mascotas compatibles:</Text>

        <Text style={styles.label}>1. ¿Dónde vives?</Text>
        <Controller
          control={control}
          name="vivienda"
          render={({ field: { onChange, value } }) => (
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.chip, value === 'departamento' && styles.chipActivo]}
                onPress={() => onChange('departamento')}
              >
                <Text style={[styles.chipTexto, value === 'departamento' && styles.chipTextoActivo]}>Departamento</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chip, value === 'casa_patio' && styles.chipActivo]}
                onPress={() => onChange('casa_patio')}
              >
                <Text style={[styles.chipTexto, value === 'casa_patio' && styles.chipTextoActivo]}>Casa con patio</Text>
              </TouchableOpacity>
            </View>
          )}
        />

        <Text style={styles.label}>2. Tiempo libre diario para paseos/juego:</Text>
        <Controller
          control={control}
          name="tiempoLibre"
          render={({ field: { onChange, value } }) => (
            <View style={styles.row}>
              {(['poco', 'moderado', 'alto'] as const).map((opcion) => (
                <TouchableOpacity
                  key={opcion}
                  style={[styles.chip, value === opcion && styles.chipActivo]}
                  onPress={() => onChange(opcion)}
                >
                  <Text style={[styles.chipTexto, value === opcion && styles.chipTextoActivo]}>
                    {opcion.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        />

        <TouchableOpacity
          style={styles.btnCalcular}
          onPress={() => {
            void guardarPreferencias();
          }}
        >
          <Ionicons name="sparkles" size={18} color="#FFF" />
          <Text style={styles.btnCalcularTexto}>Calcular Compatibilidad</Text>
        </TouchableOpacity>
      </View>

      {/* Catálogo de Mascotas */}
      <Text style={styles.seccionTitulo}>Rescatados buscando hogar</Text>

      {mascotasOrdenadas.map((mascota) => {
        const match = calcularMatch(mascota);
        const yaSolicitado = solicitudesEnviadas.includes(mascota.id);

        return (
          <View key={mascota.id} style={styles.petCard}>
            <Image source={{ uri: mascota.foto }} style={styles.petImage} />
            <View style={styles.matchBadge}>
              <Text style={styles.matchText}>{match}% Match</Text>
            </View>

            <View style={styles.petInfo}>
              <View style={styles.petHeader}>
                <Text style={styles.petName}>{mascota.nombre}</Text>
                <Text style={styles.petMeta}>{mascota.especie} • {mascota.edad}</Text>
              </View>
              <Text style={styles.fundacionTag}>📍 {mascota.fundacion}</Text>
              <Text style={styles.petHistoria}>{mascota.historia}</Text>

              <TouchableOpacity
                style={[styles.btnAdoptar, yaSolicitado && styles.btnSolicitado]}
                onPress={() => solicitarAdopcion(mascota)}
                disabled={yaSolicitado}
              >
                <Ionicons name={yaSolicitado ? 'checkmark-circle' : 'heart'} size={18} color="#FFF" />
                <Text style={styles.btnAdoptarTexto}>
                  {yaSolicitado ? 'Solicitud Enviada' : `Quiero adoptar a ${mascota.nombre}`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F5', padding: 16 },
  formCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 14, marginBottom: 20, elevation: 2 },
  titulo: { fontSize: 19, fontWeight: 'bold', color: '#E65100', marginBottom: 4 },
  subtitulo: { fontSize: 12, color: '#666', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: '#333', marginTop: 8, marginBottom: 6 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  chip: { flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#FF6B4A', alignItems: 'center' },
  chipActivo: { backgroundColor: '#FF6B4A' },
  chipTexto: { fontSize: 12, fontWeight: 'bold', color: '#FF6B4A' },
  chipTextoActivo: { color: '#FFF' },
  btnCalcular: {
    flexDirection: 'row',
    backgroundColor: '#2A9D8F',
    padding: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  btnCalcularTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  seccionTitulo: { fontSize: 18, fontWeight: 'bold', color: '#222', marginBottom: 12 },
  petCard: { backgroundColor: '#FFF', borderRadius: 14, overflow: 'hidden', marginBottom: 18, elevation: 2 },
  petImage: { width: '100%', height: 190 },
  matchBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#2A9D8F',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  matchText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  petInfo: { padding: 16 },
  petHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  petName: { fontSize: 20, fontWeight: 'bold', color: '#222' },
  petMeta: { fontSize: 13, color: '#666', fontWeight: '600' },
  fundacionTag: { fontSize: 12, color: '#E65100', fontWeight: '600', marginTop: 4, marginBottom: 8 },
  petHistoria: { fontSize: 13, color: '#444', lineHeight: 19, marginBottom: 14 },
  btnAdoptar: {
    flexDirection: 'row',
    backgroundColor: '#FF6B4A',
    padding: 13,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  btnSolicitado: { backgroundColor: '#6C757D' },
  btnAdoptarTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});
