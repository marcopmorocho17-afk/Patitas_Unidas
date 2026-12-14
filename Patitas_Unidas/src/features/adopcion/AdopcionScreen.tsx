import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { Image } from 'expo-image';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { perfilHogarSchema, PerfilHogarData } from './adopcion.schema';
import { MASCOTAS_CUENCA, MascotaAdopcion } from './mascotas.data';

export function AdopcionScreen() {
  const [preferencias, setPreferencias] = useState<PerfilHogarData | null>(null);
  const [solicitudesEnviadas, setSolicitudesEnviadas] = useState<string[]>([]);
  const [mascotaSeleccionada, setMascotaSeleccionada] =
    useState<MascotaAdopcion | null>(null);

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
    <AnimatedEntrance style={{ flex: 1 }}>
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
            <TouchableOpacity
              style={styles.petImageButton}
              onPress={() => setMascotaSeleccionada(mascota)}
              accessibilityRole="button"
              accessibilityLabel={`Ver detalles de ${mascota.nombre}`}
            >
              <Image
                source={{ uri: mascota.foto }}
                style={styles.petImage}
                contentFit="cover"
                contentPosition={{ left: '50%', top: '24%' }}
              />
              <View style={styles.matchBadge}>
                <Text style={styles.matchText}>{match}% Match</Text>
              </View>
            </TouchableOpacity>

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

      <Modal
        visible={mascotaSeleccionada !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMascotaSeleccionada(null)}
      >
        {mascotaSeleccionada && (
          <View style={styles.modalBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setMascotaSeleccionada(null)}
              accessibilityRole="button"
              accessibilityLabel="Cerrar detalles de la mascota"
            />
            <View style={styles.modalCard}>
              <Image
                source={{ uri: mascotaSeleccionada.foto }}
                style={styles.modalImage}
                contentFit="cover"
                contentPosition={{ left: '50%', top: '24%' }}
              />
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setMascotaSeleccionada(null)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
              >
                <Ionicons name="close" size={22} color="#342B2A" />
              </TouchableOpacity>

              <ScrollView
                style={styles.modalDetails}
                contentContainerStyle={styles.modalContent}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.modalTitleRow}>
                  <Text style={styles.modalTitle}>
                    {mascotaSeleccionada.nombre}
                  </Text>
                  <Text style={styles.modalMatch}>
                    {calcularMatch(mascotaSeleccionada)}% Match
                  </Text>
                </View>
                <Text style={styles.modalMeta}>
                  {mascotaSeleccionada.especie} · {mascotaSeleccionada.edad} ·
                  Energía {mascotaSeleccionada.energia}
                </Text>
                <View style={styles.modalFoundation}>
                  <Ionicons name="paw" size={17} color="#C4543C" />
                  <Text style={styles.modalFoundationText}>
                    {mascotaSeleccionada.fundacion}
                  </Text>
                </View>
                <Text style={styles.modalStoryTitle}>Su historia</Text>
                <Text style={styles.modalStory}>
                  {mascotaSeleccionada.historia}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.btnAdoptar,
                    solicitudesEnviadas.includes(mascotaSeleccionada.id) &&
                      styles.btnSolicitado,
                  ]}
                  disabled={solicitudesEnviadas.includes(
                    mascotaSeleccionada.id,
                  )}
                  onPress={() => {
                    solicitarAdopcion(mascotaSeleccionada);
                    setMascotaSeleccionada(null);
                  }}
                >
                  <Ionicons
                    name={
                      solicitudesEnviadas.includes(mascotaSeleccionada.id)
                        ? 'checkmark-circle'
                        : 'heart'
                    }
                    size={18}
                    color="#FFF"
                  />
                  <Text style={styles.btnAdoptarTexto}>
                    {solicitudesEnviadas.includes(mascotaSeleccionada.id)
                      ? 'Solicitud Enviada'
                      : `Quiero adoptar a ${mascotaSeleccionada.nombre}`}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>
    </AnimatedEntrance>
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
  petImageButton: { position: 'relative' },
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
  modalBackdrop: {
    flex: 1,
    padding: 20,
    backgroundColor: 'rgba(35, 29, 27, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '88%',
    backgroundColor: '#FFF',
    borderRadius: 22,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#231D1B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 22,
  },
  modalImage: { width: '100%', height: 210, backgroundColor: '#F3E8E2' },
  modalClose: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalDetails: { flexShrink: 1 },
  modalContent: { padding: 20, gap: 12 },
  modalTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#342B2A' },
  modalMatch: {
    overflow: 'hidden',
    backgroundColor: '#E8F4F0',
    color: '#26756D',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  modalMeta: { fontSize: 14, color: '#6E6461' },
  modalFoundation: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  modalFoundationText: { fontSize: 14, fontWeight: '600', color: '#C4543C' },
  modalStoryTitle: { fontSize: 15, fontWeight: 'bold', color: '#342B2A' },
  modalStory: {
    fontSize: 14,
    color: '#5D5552',
    lineHeight: 21,
    backgroundColor: '#FFF8F4',
    padding: 12,
    borderRadius: 12,
  },
});
