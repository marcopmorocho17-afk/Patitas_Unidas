import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { crearReporte } from '@/features/reportes/reportes.service';
import type { TipoReporte } from '@/features/reportes/reportes.types';

export default function SosScreen() {
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [tipo, setTipo] = useState<TipoReporte>('urgente');
  const [descripcion, setDescripcion] = useState('');
  const [enviando, setEnviando] = useState(false);

  const tomarFoto = async () => {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert('Permiso necesario', 'Activa el permiso de cámara para reportar un animal.');
      return;
    }
    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.5,
    });
    if (!resultado.canceled) setFotoUri(resultado.assets[0].uri);
  };

  const enviar = async () => {
    if (!fotoUri) {
      Alert.alert('Falta la foto', 'Toma una foto del animal para enviar el reporte.');
      return;
    }

    try {
      setEnviando(true);

      const permiso = await Location.requestForegroundPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert('Permiso necesario', 'Necesitamos tu ubicación para mostrar el caso en el mapa.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });

      await crearReporte({
        tipo,
        descripcion,
        fotoUri,
        latitud: pos.coords.latitude,
        longitud: pos.coords.longitude,
      });

      setFotoUri(null);
      setDescripcion('');
      setTipo('urgente');
      Alert.alert('¡Reporte enviado!', 'Ya aparece en el Radar para los rescatistas cercanos.');
      router.navigate('/(tabs)');
    } catch (error: unknown) {
      Alert.alert(
        'No se pudo enviar',
        error instanceof Error ? error.message : 'Revisa tu conexión e intenta de nuevo.',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>SOS Rescate</Text>
      <Text style={styles.subtitulo}>Toma una foto y enviaremos tu ubicación exacta.</Text>

      <TouchableOpacity style={styles.fotoCaja} onPress={() => void tomarFoto()} activeOpacity={0.8}>
        {fotoUri ? (
          <Image source={{ uri: fotoUri }} style={styles.foto} contentFit="cover" />
        ) : (
          <Text style={styles.fotoTexto}>📷 Toca para abrir la cámara</Text>
        )}
      </TouchableOpacity>
      {fotoUri && (
        <TouchableOpacity onPress={() => void tomarFoto()}>
          <Text style={styles.repetir}>Tomar otra foto</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.label}>¿Qué pasa?</Text>
      <View style={styles.tipos}>
        <TouchableOpacity
          style={[styles.tipoBtn, tipo === 'urgente' && styles.tipoUrgente]}
          onPress={() => setTipo('urgente')}
        >
          <Text style={[styles.tipoTexto, tipo === 'urgente' && styles.tipoTextoActivo]}>🚨 Herido / en peligro</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tipoBtn, tipo === 'perdido' && styles.tipoPerdido]}
          onPress={() => setTipo('perdido')}
        >
          <Text style={[styles.tipoTexto, tipo === 'perdido' && styles.tipoTextoActivo]}>🔎 Perdido / visto en la calle</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Descripción breve (especie, color, estado, referencia del lugar)"
        multiline
        value={descripcion}
        onChangeText={setDescripcion}
      />

      <TouchableOpacity style={[styles.enviar, enviando && { opacity: 0.6 }]} onPress={() => void enviar()} disabled={enviando}>
        {enviando ? <ActivityIndicator color="#FFF" /> : <Text style={styles.enviarTexto}>ENVIAR REPORTE SOS</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { padding: 20, backgroundColor: '#FFF9F5', flexGrow: 1 },
  titulo: { fontSize: 26, fontWeight: 'bold', color: '#E63946' },
  subtitulo: { color: '#555', marginBottom: 16, marginTop: 4 },
  fotoCaja: {
    height: 220,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#FF6B4A',
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  foto: { width: '100%', height: '100%' },
  fotoTexto: { color: '#FF6B4A', fontWeight: '600', fontSize: 16 },
  repetir: { color: '#2A9D8F', fontWeight: '600', textAlign: 'center', marginTop: 8 },
  label: { fontWeight: '600', marginTop: 18, marginBottom: 8, color: '#333' },
  tipos: { gap: 8 },
  tipoBtn: { borderWidth: 1, borderColor: '#DDD', backgroundColor: '#FFF', borderRadius: 10, padding: 12 },
  tipoUrgente: { backgroundColor: '#E63946', borderColor: '#E63946' },
  tipoPerdido: { backgroundColor: '#F4B400', borderColor: '#F4B400' },
  tipoTexto: { fontWeight: '600', color: '#333' },
  tipoTextoActivo: { color: '#FFF' },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 14,
    marginTop: 14,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  enviar: { backgroundColor: '#E63946', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 18 },
  enviarTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});