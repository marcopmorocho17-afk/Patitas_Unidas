import React, { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { usePermisosIniciales } from "../../features/radar/usePermisosIniciales";
import { AnimatedEntrance } from "../../components/AnimatedEntrance";
import {
  CONTACTOS_EMERGENCIA,
  GUIAS_PRIMEROS_AUXILIOS,
  TIPOS_EMERGENCIA,
  TipoEmergencia,
} from "../../features/sos/sos.data";

type AlertaCreada = {
  tipo: TipoEmergencia;
  detalle: string;
  lat: number;
  lng: number;
  hora: string;
  fotoUri?: string;
};

const colors = {
  background: "#FFF8F4",
  surface: "#FFFFFF",
  surfaceTint: "#FFF2ED",
  border: "#EAD9D2",
  text: "#342B2A",
  muted: "#6E6461",
  coral: "#C4543C",
  emergency: "#B4232D",
  teal: "#26756D",
  tealSoft: "#EEF6F3",
  amber: "#B86C12",
  amberSoft: "#FFF4E2",
};

export default function SosScreen() {
  const { ubicacion, estadoPermiso, solicitarUbicacion } =
    usePermisosIniciales();

  const [tipoSeleccionado, setTipoSeleccionado] =
    useState<TipoEmergencia>("Atropello");
  const [detalle, setDetalle] = useState("");
  const [fotoEmergencia, setFotoEmergencia] = useState<string | null>(null);
  const [alertaActiva, setAlertaActiva] = useState<AlertaCreada | null>(null);
  const [guiaAbiertaId, setGuiaAbiertaId] = useState<string | null>("mover");

  const handleTomarFoto = async () => {
    try {
      const permiso = await ImagePicker.requestCameraPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert(
          "Permiso de cámara requerido",
          "Debes permitir el acceso a la cámara para adjuntar la foto obligatoria de la emergencia.",
        );
        return;
      }

      const resultado = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });

      if (!resultado.canceled) {
        setFotoEmergencia(resultado.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        "No se pudo abrir la cámara",
        error instanceof Error ? error.message : "Inténtalo de nuevo.",
      );
    }
  };

  const handleEnviarSos = () => {
    const ahora = new Date().toLocaleTimeString("es-EC", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const nuevaAlerta: AlertaCreada = {
      tipo: tipoSeleccionado,
      detalle: detalle.trim() || "Urgencia reportada desde botón SOS",
      lat: ubicacion.lat,
      lng: ubicacion.lng,
      hora: ahora,
      fotoUri: fotoEmergencia ?? undefined,
    };

    setAlertaActiva(nuevaAlerta);
    setDetalle("");
    setFotoEmergencia(null);

    Alert.alert(
      "Alerta SOS registrada",
      `Tipo: ${nuevaAlerta.tipo}\nCoordenadas: ${nuevaAlerta.lat.toFixed(4)}, ${nuevaAlerta.lng.toFixed(4)}`
    );
  };

  const handleLlamar = async (telefono: string) => {
    const url = `tel:${telefono}`;
    const puedeAbrir = await Linking.canOpenURL(url);
    if (puedeAbrir) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Teléfono de contacto", telefono);
    }
  };

  return (
    <AnimatedEntrance style={{ flex: 1 }}>
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Tarjeta principal de alerta SOS */}
      <View style={styles.sosCard}>
        <Text style={styles.sosTitle}>Alerta de Emergencia Animal</Text>
        <Text style={styles.sosSubtitle}>
          Selecciona el tipo de urgencia y captura la ubicación actual para
          actuar rápido.
        </Text>

        <View style={styles.chipsRow}>
          {TIPOS_EMERGENCIA.map((tipo) => {
            const activa = tipo === tipoSeleccionado;
            return (
              <TouchableOpacity
                key={tipo}
                style={[styles.chip, activa && styles.chipActiva]}
                onPress={() => setTipoSeleccionado(tipo)}
              >
                <Text style={[styles.chipText, activa && styles.chipTextActiva]}>
                  {tipo}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Referencia rápida (ej. cerca del río, esquina con semáforo...)"
          placeholderTextColor="#9B8E88"
          value={detalle}
          onChangeText={setDetalle}
        />

        <View style={styles.coordsBox}>
          <Text style={styles.coordsText}>
            Ubicación: {ubicacion.lat.toFixed(4)}, {ubicacion.lng.toFixed(4)}
            {estadoPermiso === "denied" ? " (Cuenca por defecto)" : ""}
          </Text>
          {estadoPermiso === "denied" && (
            <TouchableOpacity onPress={solicitarUbicacion}>
              <Text style={styles.linkText}>Activar GPS</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.photoSection}>
          <Text style={styles.photoTitle}>Foto de la emergencia (opcional)</Text>
          {fotoEmergencia ? (
            <View style={styles.photoPreviewContainer}>
              <Image
                source={{ uri: fotoEmergencia }}
                style={styles.photoPreview}
                contentFit="cover"
                accessibilityLabel="Foto tomada de la emergencia"
              />
              <TouchableOpacity
                style={styles.photoButton}
                onPress={() => void handleTomarFoto()}
                accessibilityRole="button"
              >
                <Ionicons name="camera-outline" size={19} color={colors.surface} />
                <Text style={styles.photoButtonText}>Tomar otra foto</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.photoButton}
              onPress={() => void handleTomarFoto()}
              accessibilityRole="button"
            >
              <Ionicons name="camera-outline" size={19} color={colors.surface} />
              <Text style={styles.photoButtonText}>Tomar foto ahora</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.photoHint}>
            Si puedes, agrega una foto tomada con la cámara para dar más contexto.
          </Text>
        </View>

        <TouchableOpacity style={styles.sosButton} onPress={handleEnviarSos}>
          <Text style={styles.sosButtonText}>ENVIAR ALERTA SOS</Text>
        </TouchableOpacity>

        {alertaActiva && (
          <View style={styles.alertaBanner}>
            <Text style={styles.alertaBannerTitle}>
              Última alerta ({alertaActiva.hora}) · {alertaActiva.tipo}
            </Text>
            <Text style={styles.alertaBannerBody}>{alertaActiva.detalle}</Text>
            {alertaActiva.fotoUri && (
              <Image
                source={{ uri: alertaActiva.fotoUri }}
                style={styles.alertaPhoto}
                contentFit="cover"
                accessibilityLabel="Foto adjunta a la última alerta"
              />
            )}
          </View>
        )}
      </View>

      {/* Contactos rápidos */}
      <Text style={styles.sectionTitle}>Líneas y Refugios de Apoyo</Text>
      {CONTACTOS_EMERGENCIA.map((contacto) => (
        <View key={contacto.id} style={styles.card}>
          <Text style={styles.cardTitle}>{contacto.nombre}</Text>
          <Text style={styles.cardMeta}>Sector: {contacto.sector}</Text>
          <Text style={styles.cardMeta}>{contacto.nota}</Text>
          <TouchableOpacity
            style={styles.callButton}
            onPress={() => handleLlamar(contacto.telefono)}
          >
            <Text style={styles.callButtonText}>
              Llamar ({contacto.telefono})
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      {/* Primeros auxilios */}
      <Text style={styles.sectionTitle}>Primeros Auxilios Básicos</Text>
      {GUIAS_PRIMEROS_AUXILIOS.map((guia) => {
        const abierta = guiaAbiertaId === guia.id;
        return (
          <View key={guia.id} style={styles.card}>
            <TouchableOpacity
              style={styles.guiaHeader}
              onPress={() => setGuiaAbiertaId(abierta ? null : guia.id)}
            >
              <Text style={styles.cardTitle}>{guia.titulo}</Text>
              <Text style={styles.guiaToggle}>{abierta ? "−" : "+"}</Text>
            </TouchableOpacity>

            {abierta && (
              <View style={styles.pasosList}>
                {guia.pasos.map((paso, idx) => (
                  <Text key={idx} style={styles.pasoText}>
                    • {paso}
                  </Text>
                ))}
              </View>
            )}
          </View>
        );
      })}

      <Text style={styles.disclaimer}>
        Estas recomendaciones son orientativas y no reemplazan la evaluación de un
        médico veterinario.
      </Text>
    </ScrollView>
    </AnimatedEntrance>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 14,
    paddingBottom: 90,
    gap: 12,
  },
  sosCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  sosTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  sosSubtitle: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActiva: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  chipText: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: "500",
  },
  chipTextActiva: {
    color: colors.surface,
    fontWeight: "700",
  },
  input: {
    backgroundColor: "#FFFCFA",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  coordsBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.tealSoft,
    padding: 10,
    borderRadius: 8,
  },
  coordsText: {
    fontSize: 12,
    color: "#47625C",
  },
  photoSection: {
    gap: 8,
  },
  photoTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  photoPreviewContainer: {
    gap: 8,
  },
  photoPreview: {
    width: "100%",
    height: 190,
    borderRadius: 9,
    backgroundColor: colors.surfaceTint,
  },
  photoButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.coral,
    paddingVertical: 11,
    borderRadius: 9,
  },
  photoButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "700",
  },
  photoHint: {
    fontSize: 12,
    color: colors.muted,
  },
  linkText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.teal,
  },
  sosButton: {
    backgroundColor: colors.emergency,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  sosButtonText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.5,
  },
  alertaBanner: {
    backgroundColor: colors.amberSoft,
    borderLeftWidth: 4,
    borderLeftColor: colors.amber,
    padding: 10,
    borderRadius: 8,
    gap: 2,
  },
  alertaBannerTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#7C4A00",
  },
  alertaBannerBody: {
    fontSize: 13,
    color: "#654927",
  },
  alertaPhoto: {
    width: "100%",
    height: 150,
    borderRadius: 7,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  cardMeta: {
    fontSize: 13,
    color: colors.muted,
  },
  callButton: {
    marginTop: 6,
    backgroundColor: colors.teal,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  callButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 13,
  },
  guiaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  guiaToggle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.coral,
    paddingHorizontal: 6,
  },
  pasosList: {
    marginTop: 6,
    gap: 5,
  },
  pasoText: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  disclaimer: {
    fontSize: 12,
    color: "#827A77",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 17,
  },
});