import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";

export type Marcador = {
  id: string;
  titulo: string;
  descripcion?: string;
  lat: number;
  lng: number;
};

type Props = {
  marcadores?: Marcador[];
  centroLat?: number;
  centroLng?: number;
};

export function MapaRadar({
  marcadores = [],
  centroLat = -2.9001,
  centroLng = -79.0059,
}: Props) {
  const cartoApiKey = process.env.EXPO_PUBLIC_CARTO_API_KEY;

  if (!cartoApiKey) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <Text>No se configuró la clave de CARTO.</Text>
      </View>
    );
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const map = L.map('map').setView([${centroLat}, ${centroLng}], 14);

          L.tileLayer('https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${encodeURIComponent(cartoApiKey)}', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
          }).addTo(map);

          const puntos = ${JSON.stringify(marcadores)};
          puntos.forEach((p) => {
            const texto = p.descripcion
              ? "<b>" + p.titulo + "</b><br/>" + p.descripcion
              : "<b>" + p.titulo + "</b>";
            L.marker([p.lat, p.lng]).addTo(map).bindPopup(texto);
          });
        </script>
      </body>
    </html>
  `;

  if (Platform.OS === "web") {
    return (
      <View style={styles.container}>
        <iframe
          title="Mapa Radar"
          srcDoc={html}
          style={{ width: "100%", height: "100%", border: "none" }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        source={{ html }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#e5e5e5",
  },
  errorContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  webview: {
    flex: 1,
  },
});