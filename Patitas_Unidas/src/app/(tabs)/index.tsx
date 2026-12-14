import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { MapaRadar, Marcador } from "../../features/radar/MapaRadar";
import { usePermisosIniciales } from "../../features/radar/usePermisosIniciales";
import { AnimatedEntrance } from "../../components/AnimatedEntrance";

export default function RadarScreen() {
  const {
    ubicacion,
    estadoPermiso,
    cargandoUbicacion,
    solicitarUbicacion,
  } =
    usePermisosIniciales();

  const reportesEjemplo: Marcador[] = [
    {
      id: "1",
      titulo: "Perrito perdido",
      descripcion: "Visto cerca del Parque Calderón",
      lat: -2.8974,
      lng: -79.0045,
    },
    {
      id: "2",
      titulo: "Gatito rescatado",
      descripcion: "Sector Río Yanuncay",
      lat: -2.9125,
      lng: -79.011,
    },
  ];

  return (
    <AnimatedEntrance style={styles.container}>
      <View style={styles.introCard}>
        <Text style={styles.introTitle}>Patitas Unidas</Text>
        <Text style={styles.introDescription}>
          Conectamos rescates, adopciones y ayuda para animales en Cuenca.
        </Text>
      </View>

      {(estadoPermiso === "denied" || estadoPermiso === "error") && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            {estadoPermiso === "denied"
              ? "Permiso de ubicación desactivado. Mostrando Cuenca por defecto."
              : "No se pudo obtener tu ubicación. Mostrando Cuenca por defecto."}
          </Text>
          <TouchableOpacity
            onPress={() => void solicitarUbicacion()}
            disabled={cargandoUbicacion}
          >
            <Text style={styles.bannerAction}>
              {cargandoUbicacion ? "Buscando..." : "Reintentar"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.mapContainer}>
        <MapaRadar
          marcadores={reportesEjemplo}
          centroLat={ubicacion.lat}
          centroLng={ubicacion.lng}
        />
      </View>

    </AnimatedEntrance>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    backgroundColor: "#f4f4f4",
  },
  introCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#FF6B4A",
  },
  introTitle: {
    color: "#342B2A",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  introDescription: {
    color: "#6E625E",
    fontSize: 13,
    lineHeight: 18,
  },
  banner: {
    backgroundColor: "#fff3cd",
    borderColor: "#ffe69c",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  bannerText: {
    color: "#664d03",
    fontSize: 13,
    flex: 1,
  },
  bannerAction: {
    color: "#997404",
    fontWeight: "bold",
    fontSize: 13,
  },
  mapContainer: {
    flex: 1,
    marginBottom: 10,
  },
});