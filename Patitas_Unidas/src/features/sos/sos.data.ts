export type TipoEmergencia =
  | "Atropello"
  | "Herido grave"
  | "En peligro"
  | "Maltrato";

export type ContactoEmergencia = {
  id: string;
  nombre: string;
  sector: string;
  telefono: string;
  nota: string;
};

export type GuiaAuxilio = {
  id: string;
  titulo: string;
  pasos: string[];
};

export const TIPOS_EMERGENCIA: TipoEmergencia[] = [
  "Atropello",
  "Herido grave",
  "En peligro",
  "Maltrato",
];

export const CONTACTOS_EMERGENCIA: ContactoEmergencia[] = [
  {
    id: "arca",
    nombre: "Fundación ARCA",
    sector: "Centro / Varios sectores - Cuenca",
    telefono: "+593998451230",
    nota: "Rescate, esterilización y apoyo en reportes",
  },
  {
    id: "faan",
    nombre: "Fundación FAAN",
    sector: "Parroquia Tarqui - Cuenca",
    telefono: "+593987654321",
    nota: "Albergue y orientación para rescates",
  },
  {
    id: "ecu911",
    nombre: "ECU 911 Emergencias",
    sector: "Cobertura Cuenca / Azuay",
    telefono: "911",
    nota: "Riesgo vial grave o situaciones de seguridad",
  },
];

export const GUIAS_PRIMEROS_AUXILIOS: GuiaAuxilio[] = [
  {
    id: "mover",
    titulo: "Cómo mover a un animal herido",
    pasos: [
      "Acércate con calma y habla en voz baja para evitar mordeduras por dolor.",
      "Usa una manta, toalla o cartón rígido como camilla improvisada.",
      "Evita tirar de patas, cola o cuello; mantén el cuerpo alineado.",
    ],
  },
  {
    id: "sangrado",
    titulo: "Controlar un sangrado leve",
    pasos: [
      "Presiona suavemente sobre la herida con una gasa o tela limpia.",
      "Mantén la presión constante durante 2 a 3 minutos sin levantar para mirar.",
      "Si el sangrado no cede o viene de zona crítica, acude de inmediato a un veterinario.",
    ],
  },
  {
    id: "calor-frio",
    titulo: "Golpe de calor o hipotermia",
    pasos: [
      "Lleva al animal a sombra o lugar resguardado lejos del tráfico.",
      "Si está acalorado, refresca patas, abdomen y cuello con agua fresca (no helada).",
      "Si tiene frío o está mojado, sécalo y cúbrelo con una manta seca.",
    ],
  },
];