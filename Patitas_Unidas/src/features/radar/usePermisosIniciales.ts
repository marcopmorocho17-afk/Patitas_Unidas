import { useCallback, useEffect, useState } from "react";
import * as Location from "expo-location";

export type Coordenadas = {
  lat: number;
  lng: number;
};

// Centro por defecto en Cuenca, Ecuador
const CUENCA_DEFAULT: Coordenadas = {
  lat: -2.9001,
  lng: -79.0059,
};

type ResultadoUbicacion =
  | { estado: "granted"; coordenadas: Coordenadas }
  | { estado: "denied" }
  | { estado: "error" };

async function obtenerUbicacion(): Promise<ResultadoUbicacion> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      return { estado: "denied" };
    }

    const posicion = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      estado: "granted",
      coordenadas: {
        lat: posicion.coords.latitude,
        lng: posicion.coords.longitude,
      },
    };
  } catch {
    return { estado: "error" };
  }
}

export function usePermisosIniciales() {
  const [ubicacion, setUbicacion] = useState<Coordenadas>(CUENCA_DEFAULT);
  const [estadoPermiso, setEstadoPermiso] = useState<
    "checking" | "granted" | "denied" | "error"
  >("checking");
  const [cargandoUbicacion, setCargandoUbicacion] = useState(true);

  const aplicarResultado = useCallback((resultado: ResultadoUbicacion) => {
    if (resultado.estado === "granted") {
      setEstadoPermiso("granted");
      setUbicacion(resultado.coordenadas);
    } else {
      setUbicacion(CUENCA_DEFAULT);
      setEstadoPermiso(resultado.estado);
    }
  }, []);

  const solicitarUbicacion = useCallback(async () => {
    setCargandoUbicacion(true);
    const resultado = await obtenerUbicacion();
    aplicarResultado(resultado);
    setCargandoUbicacion(false);
  }, [aplicarResultado]);

  useEffect(() => {
    let activa = true;

    const cargarUbicacionInicial = async () => {
      const resultado = await obtenerUbicacion();
      if (!activa) return;
      aplicarResultado(resultado);
      setCargandoUbicacion(false);
    };

    void cargarUbicacionInicial();

    return () => {
      activa = false;
    };
  }, [aplicarResultado]);

  return {
    ubicacion,
    estadoPermiso,
    cargandoUbicacion,
    solicitarUbicacion,
  };
}