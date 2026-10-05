// Ceiling fans from quality manufacturers sold in Spain (October 2026).
// Technical data comes from each reference's official page or datasheet (see datasheetUrl).
// Photos are the official manufacturer images, framed at 1600x1000 in
// /public/products/<family>/. Prices are placeholders.
// New ranges go at the end: the order decides which placeholder offers each model gets.

export type CeilingFanVariant = {
  /** Lowercase manufacturer reference, used in the URL. */
  code: string;
  name: string;
  /** Official reference. */
  modelCode: string;
  diameterCm: number;
  speeds: number;
  /** Fan power at the top speed, light not included. */
  maxPowerW: number;
  maxAirflowM3Min: number;
  light: { lumens: number; colorTemperature: string } | null;
  /** Room size the manufacturer recommends. 0 as minimum when it only gives a maximum. */
  roomMinM2: number;
  roomMaxM2: number;
  /** Placeholder equipment price in euros, VAT included. */
  priceEuros: number;
  /** Official page of this exact reference, with its datasheet. */
  datasheetUrl: string;
};

export type CeilingFanFamily = {
  family: string;
  brand: string;
  series: string;
  featured: boolean;
  /** Controllable from a phone app. */
  wifi: boolean;
  blades: number;
  motor: "DC" | "AC";
  reversible: boolean;
  control: string;
  warrantyYears: number;
  summary: string;
  features: string[];
  /** One entry per photo in /public/products/<family>/, in order. */
  photoViews: string[];
  variants: CeilingFanVariant[];
};

// Faro Barcelona: data from each reference's page on faro.es (power and air flow per speed,
// recommended room size) and its official dimension drawing (diameter). October 2026.
export const CEILING_FAN_FAMILIES: CeilingFanFamily[] = [
  {
    family: "faro-klim",
    brand: "Faro Barcelona",
    series: "Klim",
    featured: true,
    wifi: false,
    blades: 3,
    motor: "DC",
    reversible: true,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador de techo con palas de madera de pino y motor DC silencioso, en tres tallas según el tamaño de la estancia.",
    features: [
      "Motor DC de 6 velocidades, con hasta un 70 % menos de consumo que un motor convencional",
      "Palas de madera en acabado pino sobre cuerpo blanco mate",
      "Función inversa: en invierno reparte el calor que se acumula en el techo",
      "Apto para techos inclinados",
    ],
    photoViews: ["vista lateral", "detalle del motor y las palas", "vista desde abajo"],
    variants: [
      {
        code: "klim-s-34281",
        name: "Klim S",
        modelCode: "34281",
        diameterCm: 92.5,
        speeds: 6,
        maxPowerW: 28,
        maxAirflowM3Min: 135,
        light: null,
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 249,
        datasheetUrl: "https://faro.es/es/coleccion/klim-ventilador-sin-luz-34281/",
      },
      {
        code: "klim-m-34280",
        name: "Klim M",
        modelCode: "34280",
        diameterCm: 125,
        speeds: 6,
        maxPowerW: 35,
        maxAirflowM3Min: 166,
        light: null,
        roomMinM2: 13,
        roomMaxM2: 17.6,
        priceEuros: 279,
        datasheetUrl: "https://faro.es/es/coleccion/klim-ventilador-sin-luz-34280/",
      },
      {
        code: "klim-l-34279",
        name: "Klim L",
        modelCode: "34279",
        diameterCm: 150,
        speeds: 6,
        maxPowerW: 35,
        maxAirflowM3Min: 162,
        light: null,
        roomMinM2: 17.6,
        roomMaxM2: 28,
        priceEuros: 319,
        datasheetUrl: "https://faro.es/es/coleccion/klim-ventilador-sin-luz-34279/",
      },
    ],
  },
  {
    family: "faro-rudder",
    brand: "Faro Barcelona",
    series: "Rudder",
    featured: false,
    wifi: false,
    blades: 3,
    motor: "DC",
    reversible: true,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador de techo de líneas finas, con palas de doble cara: blancas por un lado y en madera de fresno por el otro.",
    features: [
      "Motor DC de 6 velocidades en cuerpo de aluminio blanco mate",
      "Palas reversibles: blancas por una cara y de madera de fresno por la otra",
      "Función inversa: en invierno reparte el calor que se acumula en el techo",
      "Apto para techos inclinados",
    ],
    photoViews: ["vista lateral", "detalle del motor"],
    variants: [
      {
        code: "rudder-s-34295",
        name: "Rudder S",
        modelCode: "34295",
        diameterCm: 106,
        speeds: 6,
        maxPowerW: 29,
        maxAirflowM3Min: 124,
        light: null,
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 229,
        datasheetUrl: "https://faro.es/es/coleccion/rudder-ventilador-sin-luz-34295/",
      },
      {
        code: "rudder-l-34297",
        name: "Rudder L",
        modelCode: "34297",
        diameterCm: 132,
        speeds: 6,
        maxPowerW: 35,
        maxAirflowM3Min: 174,
        light: null,
        roomMinM2: 17.6,
        roomMaxM2: 28,
        priceEuros: 259,
        datasheetUrl: "https://faro.es/es/coleccion/rudder-ventilador-sin-luz-34297/",
      },
    ],
  },
  {
    family: "faro-hey",
    brand: "Faro Barcelona",
    series: "Hey S LED",
    featured: false,
    wifi: false,
    blades: 3,
    motor: "DC",
    reversible: true,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador compacto en negro mate con luz LED integrada de tres tonos, pensado para dormitorios y estancias pequeñas.",
    features: [
      "Luz LED de 480 lm con tres temperaturas de color, desde cálida hasta fría",
      "Motor DC ultracompacto de 6 velocidades",
      "Función inversa para usarlo también en invierno",
      "Apto para techos inclinados",
    ],
    photoViews: ["vista lateral", "detalle de la luz LED"],
    variants: [
      {
        code: "hey-s-led-33825-1tw",
        name: "Hey S LED",
        modelCode: "33825-1TW",
        diameterCm: 90,
        speeds: 6,
        maxPowerW: 30,
        maxAirflowM3Min: 147,
        light: { lumens: 480, colorTemperature: "2700 / 4000 / 6000 K" },
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 239,
        datasheetUrl: "https://faro.es/es/coleccion/hey-ventilador-con-luz-33825-1TW/",
      },
    ],
  },
];
