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
  /** Only when this size has a different number of blades from the rest of the range. */
  blades?: number;
  speeds: number;
  /** Fan power at the top speed, light not included. */
  maxPowerW: number;
  maxAirflowM3Min: number;
  /** Sound level at the lowest and the highest speed. */
  noiseDb: { min: number; max: number };
  light: { lumens: number; colorTemperature: string } | null;
  /** Room size the manufacturer recommends. 0 as minimum when it only gives a maximum. */
  roomMinM2: number;
  /** null when the manufacturer only gives a minimum ("más de 20 m²"). */
  roomMaxM2: number | null;
  /** Placeholder equipment price in euros, VAT included. */
  priceEuros: number;
  /** Official page of this exact reference, with its datasheet. */
  datasheetUrl: string;
  /** Own photos, only when this size looks different from the rest (e.g. fewer blades). */
  photos?: { folder: string; views: string[] };
};

export type CeilingFanFamily = {
  family: string;
  brand: string;
  series: string;
  featured: boolean;
  /** Controllable from a phone app. */
  wifi: boolean;
  blades: number;
  /** Blades that fold away when the fan stops ("aspas retráctiles"). */
  retractableBlades: boolean;
  motor: "DC" | "AC";
  reversible: boolean;
  /** IP code as a number: 20 is indoor only, 44 resists splashing water. */
  ipRating: number;
  control: string;
  warrantyYears: number;
  summary: string;
  features: string[];
  /** One entry per photo in /public/products/<family>/, in order. */
  photoViews: string[];
  variants: CeilingFanVariant[];
};

// Faro Barcelona: power, air flow and sound per speed from each reference's technical sheet
// (fichas.faro.es, same data as its page on faro.es), recommended room size from its page and
// diameter from its official dimension drawing. Faro gives no fan-specific warranty, so it's
// the legal 3 years. October 2026.
//
// Mantra: everything from each reference's page on mantrailuminacion.com, diameter checked
// against its official dimension drawing. Mantra gives 5 years of warranty. October 2026.
export const CEILING_FAN_FAMILIES: CeilingFanFamily[] = [
  {
    family: "faro-klim",
    brand: "Faro Barcelona",
    series: "Klim",
    featured: true,
    wifi: false,
    blades: 3,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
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
        noiseDb: { min: 43, max: 49 },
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
        noiseDb: { min: 29, max: 43 },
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
        noiseDb: { min: 29, max: 40 },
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
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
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
    photoViews: ["vista lateral con la cara blanca", "detalle del motor", "vista lateral con la cara de fresno"],
    variants: [
      {
        code: "rudder-s-34295",
        name: "Rudder S",
        modelCode: "34295",
        diameterCm: 106,
        speeds: 6,
        maxPowerW: 29,
        maxAirflowM3Min: 124,
        noiseDb: { min: 34, max: 52 },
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
        noiseDb: { min: 37, max: 47 },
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
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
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
        noiseDb: { min: 31, max: 53 },
        light: { lumens: 480, colorTemperature: "2700 / 4000 / 6000 K" },
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 239,
        datasheetUrl: "https://faro.es/es/coleccion/hey-ventilador-con-luz-33825-1TW/",
      },
    ],
  },
  {
    family: "faro-mallorca",
    brand: "Faro Barcelona",
    series: "Mallorca",
    featured: false,
    wifi: false,
    blades: 4,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador de estilo clásico con palas reversibles en blanco y arce. La talla L tiene cuatro palas y la Mini, tres.",
    features: [
      "Motor DC de 6 velocidades, con hasta un 70 % menos de consumo que un motor convencional",
      "Palas de contrachapado reversibles: blancas por una cara y en arce por la otra",
      "Función inversa: en invierno reparte el calor que se acumula en el techo",
      "Apto para techos inclinados de hasta 15°",
    ],
    photoViews: ["vista lateral", "detalle del motor"],
    variants: [
      {
        code: "mini-mallorca-s-33603dc",
        name: "Mini Mallorca S",
        modelCode: "33603DC",
        diameterCm: 106,
        blades: 3,
        speeds: 6,
        maxPowerW: 23,
        maxAirflowM3Min: 146,
        noiseDb: { min: 40, max: 53 },
        light: null,
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 159,
        datasheetUrl: "https://faro.es/es/coleccion/mini%20mallorca-ventilador-sin-luz-33603DC/",
        photos: { folder: "faro-mini-mallorca", views: ["vista lateral", "detalle del motor"] },
      },
      {
        code: "mallorca-l-33350dc",
        name: "Mallorca L",
        modelCode: "33350DC",
        diameterCm: 132,
        speeds: 6,
        maxPowerW: 40,
        maxAirflowM3Min: 168,
        noiseDb: { min: 41, max: 49 },
        light: null,
        roomMinM2: 17.6,
        roomMaxM2: 28,
        priceEuros: 189,
        datasheetUrl: "https://faro.es/es/coleccion/mallorca-ventilador-sin-luz-33350DC/",
      },
    ],
  },
  {
    family: "faro-punt",
    brand: "Faro Barcelona",
    series: "Punt",
    featured: false,
    wifi: false,
    blades: 3,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador todo en blanco mate, de formas suaves y motor DC de bajo consumo, para dormitorios y salones medianos.",
    features: [
      "Cuerpo y palas en blanco mate",
      "Motor DC de 6 velocidades",
      "Mando a distancia con programador",
      "Función inversa: en invierno reparte el calor que se acumula en el techo",
      "Apto para techos inclinados",
    ],
    photoViews: ["vista lateral", "detalle del motor"],
    variants: [
      {
        code: "mini-punt-s-33820",
        name: "Mini Punt S",
        modelCode: "33820",
        diameterCm: 90,
        speeds: 6,
        maxPowerW: 26,
        maxAirflowM3Min: 141,
        noiseDb: { min: 33, max: 52 },
        light: null,
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 179,
        datasheetUrl: "https://faro.es/es/coleccion/mini%20punt-ventilador-sin-luz-33820/",
      },
      {
        code: "punt-m-33814",
        name: "Punt M",
        modelCode: "33814",
        diameterCm: 130,
        speeds: 6,
        maxPowerW: 28,
        maxAirflowM3Min: 177,
        noiseDb: { min: 39, max: 54 },
        light: null,
        roomMinM2: 13,
        roomMaxM2: 17.6,
        priceEuros: 209,
        datasheetUrl: "https://faro.es/es/coleccion/punt-ventilador-de-techo-blanco-con-motor-dc/",
      },
    ],
  },
  {
    family: "faro-just-fan",
    brand: "Faro Barcelona",
    series: "Just Fan",
    featured: false,
    wifi: false,
    blades: 3,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador de estilo industrial, con la estructura de metal negro a la vista y palas en acabado nogal. La talla XL mide 178 cm.",
    features: [
      "Estructura de acero en negro mate y palas en acabado nogal",
      "Motor DC de bajo consumo con 6 velocidades",
      "Función inversa: en invierno reparte el calor que se acumula en el techo",
      "Talla XL pensada para estancias de 28 a 39 m²",
    ],
    photoViews: ["vista lateral", "detalle del motor"],
    variants: [
      {
        code: "just-fan-m-33395",
        name: "Just Fan M",
        modelCode: "33395",
        diameterCm: 128,
        speeds: 6,
        maxPowerW: 32,
        maxAirflowM3Min: 146,
        noiseDb: { min: 27, max: 42 },
        light: null,
        roomMinM2: 13,
        roomMaxM2: 17.6,
        priceEuros: 359,
        datasheetUrl: "https://faro.es/es/coleccion/just-fan-ventilador-de-techo-negro-madera-con-motor-dc/",
      },
      {
        code: "just-fan-xl-33430",
        name: "Just Fan XL",
        modelCode: "33430",
        diameterCm: 178,
        speeds: 6,
        maxPowerW: 31,
        maxAirflowM3Min: 175,
        noiseDb: { min: 28, max: 48 },
        light: null,
        roomMinM2: 28,
        roomMaxM2: 39,
        priceEuros: 429,
        datasheetUrl: "https://faro.es/es/coleccion/just-fan-ventilador-de-techo-negro-mate-madera-178cm/",
      },
    ],
  },
  {
    family: "faro-alo",
    brand: "Faro Barcelona",
    series: "Alo LED",
    featured: false,
    wifi: false,
    blades: 3,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador grande, de 152 cm, con palas de madera de pino y luz LED integrada en la que eliges el tono de blanco.",
    features: [
      "Luz LED de 806 lm: eliges y fijas el tono entre 2700, 3000 y 4000 K",
      "Palas de madera de pino sobre cuerpo blanco mate",
      "Motor DC de 6 velocidades",
      "Función inversa y apto para techos inclinados",
    ],
    photoViews: ["vista lateral"],
    variants: [
      {
        code: "alo-led-l-33727dcs",
        name: "Alo LED L",
        modelCode: "33727DCS",
        diameterCm: 152,
        speeds: 6,
        maxPowerW: 35,
        maxAirflowM3Min: 222,
        noiseDb: { min: 32, max: 46 },
        light: { lumens: 806, colorTemperature: "2700 / 3000 / 4000 K" },
        roomMinM2: 17.6,
        roomMaxM2: 28,
        priceEuros: 339,
        datasheetUrl: "https://faro.es/es/coleccion/alo-ventiladorconluz-33727DCS/",
      },
    ],
  },
  {
    family: "faro-amelia",
    brand: "Faro Barcelona",
    series: "Amelia Ball",
    featured: false,
    wifi: false,
    blades: 3,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador blanco con una esfera de cristal opal que da una luz cálida e indirecta. Diseño de Héctor Serrano.",
    features: [
      "Luz LED cálida de 2700 K y 1056 lm dentro de una esfera de cristal opal",
      "Motor DC de 6 velocidades",
      "Función inversa: en invierno reparte el calor que se acumula en el techo",
      "Apto para techos inclinados",
    ],
    photoViews: ["vista lateral", "detalle de la esfera de luz"],
    variants: [
      {
        code: "amelia-ball-l-337602w",
        name: "Amelia Ball L",
        modelCode: "337602W",
        diameterCm: 132,
        speeds: 6,
        maxPowerW: 28,
        maxAirflowM3Min: 153,
        noiseDb: { min: 40, max: 41 },
        light: { lumens: 1056, colorTemperature: "2700 K" },
        roomMinM2: 17.6,
        roomMaxM2: 28,
        priceEuros: 379,
        datasheetUrl: "https://faro.es/es/coleccion/amelia-ventiladorconluz-337602W/",
      },
    ],
  },
  {
    // Diameter: Faro names this reference "Ø1300 mm" and marks 1300 mm on its diameter image,
    // while the dimension drawing says 1270 mm. We follow the reference name.
    family: "faro-typhoon",
    brand: "Faro Barcelona",
    series: "Typhoon LED",
    featured: false,
    wifi: false,
    blades: 4,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 44,
    control: "Mando a distancia incluido",
    warrantyYears: 3,
    summary:
      "Ventilador de cuatro palas con luz LED y protección IP44, para usarlo dentro de casa o en el exterior. Diseño de Jordi Busquets.",
    features: [
      "Protección IP44 y tratamiento anticorrosivo de las partes de metal: sirve para interior y exterior",
      "Luz LED cálida de 3000 K y 900 lm",
      "Motor DC de 6 velocidades",
      "Función inversa y apto para techos inclinados",
    ],
    photoViews: ["vista lateral", "detalle de la luz LED"],
    variants: [
      {
        code: "typhoon-m-led-34105-130",
        name: "Typhoon M LED",
        modelCode: "34105-130",
        diameterCm: 130,
        speeds: 6,
        maxPowerW: 31,
        maxAirflowM3Min: 183,
        noiseDb: { min: 32, max: 46 },
        light: { lumens: 900, colorTemperature: "3000 K" },
        roomMinM2: 13,
        roomMaxM2: 17.6,
        priceEuros: 479,
        datasheetUrl: "https://faro.es/es/coleccion/typhoon-ventilador-con-luz-34105-130/",
      },
    ],
  },
  {
    family: "mantra-nemo-ii",
    brand: "Mantra",
    series: "Nemo II",
    featured: false,
    wifi: false,
    blades: 3,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 5,
    summary:
      "Ventilador de palas curvas en acabado nogal, con cuerpo negro y luz LED regulable. Tres tamaños, de un dormitorio pequeño a un salón.",
    features: [
      "Luz LED regulable, con el tono ajustable de 3000 a 5000 K",
      "Motor DC de 6 velocidades",
      "Modo verano e invierno: invierte el giro para repartir el calor",
      "Apto para techos inclinados",
      "Diseño de José Ignacio Ballester",
    ],
    photoViews: ["vista lateral con la luz apagada", "vista lateral con la luz encendida", "detalle del motor y la luz"],
    variants: [
      {
        code: "nemo-ii-xs-9635",
        name: "Nemo II XS",
        modelCode: "9635",
        diameterCm: 72,
        speeds: 6,
        maxPowerW: 26,
        maxAirflowM3Min: 97,
        noiseDb: { min: 32, max: 47 },
        light: { lumens: 2100, colorTemperature: "3000 a 5000 K" },
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 129,
        datasheetUrl: "https://www.mantrailuminacion.com/product/nemo-xs-ventilador-de-techo-nogal-negro-2/",
      },
      {
        code: "nemo-ii-m-9636",
        name: "Nemo II M",
        modelCode: "9636",
        diameterCm: 122,
        speeds: 6,
        maxPowerW: 32,
        maxAirflowM3Min: 162,
        noiseDb: { min: 32, max: 46 },
        light: { lumens: 2660, colorTemperature: "3000 a 5000 K" },
        roomMinM2: 13,
        roomMaxM2: 20,
        priceEuros: 169,
        datasheetUrl: "https://www.mantrailuminacion.com/product/nemo-m-ventilador-de-techo-nogal-negro-3/",
      },
      {
        code: "nemo-ii-l-9637",
        name: "Nemo II L",
        modelCode: "9637",
        diameterCm: 132,
        speeds: 6,
        maxPowerW: 32,
        maxAirflowM3Min: 175,
        noiseDb: { min: 32, max: 46 },
        light: { lumens: 2660, colorTemperature: "3000 a 5000 K" },
        roomMinM2: 20,
        roomMaxM2: null,
        priceEuros: 189,
        datasheetUrl:
          "https://www.mantrailuminacion.com/product/nemo-ii-l-ventilador-de-aspas-con-luz-nogal-negro-led-19w-3000k-5000kk-2660-lms/",
      },
    ],
  },
  {
    // Diameter with the blades out, from the dimension drawing. Mantra's spec table gives the
    // diameter of the closed body (42 and 49 cm), which the features mention.
    family: "mantra-luna",
    brand: "Mantra",
    series: "Luna",
    featured: false,
    wifi: false,
    blades: 3,
    retractableBlades: true,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 5,
    summary:
      "Ventilador de aspas desplegables: con el motor parado, las aspas se recogen y queda como una lámpara de techo.",
    features: [
      "Aspas transparentes de policarbonato que se recogen cuando no gira",
      "Recogido ocupa 42 cm de diámetro en la talla S y 49 cm en la M",
      "Luz LED regulable, con el tono ajustable de 3000 a 5000 K",
      "Motor DC de 6 velocidades y modo verano e invierno",
      "No apto para techos inclinados",
    ],
    photoViews: ["con las aspas desplegadas", "con las aspas recogidas", "con la luz encendida"],
    variants: [
      {
        code: "luna-s-9665",
        name: "Luna S",
        modelCode: "9665",
        diameterCm: 91,
        speeds: 6,
        maxPowerW: 24,
        maxAirflowM3Min: 87,
        noiseDb: { min: 33, max: 45 },
        light: { lumens: 2800, colorTemperature: "3000 a 5000 K" },
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 99,
        datasheetUrl:
          "https://www.mantrailuminacion.com/product/luna-s-ventilador-con-aspas-desplegables-con-luz-blanco-led-30w-3000k-5000kk-2800-lms/",
      },
      {
        code: "luna-m-9666",
        name: "Luna M",
        modelCode: "9666",
        diameterCm: 106,
        speeds: 6,
        maxPowerW: 28,
        maxAirflowM3Min: 91,
        noiseDb: { min: 33, max: 45 },
        light: { lumens: 3600, colorTemperature: "3000 a 5000 K" },
        roomMinM2: 13,
        roomMaxM2: 20,
        priceEuros: 119,
        datasheetUrl:
          "https://www.mantrailuminacion.com/product/luna-m-ventilador-con-aspas-desplegables-con-luz-blanco-led-36w-3000k-5000kk-3600-lms/",
      },
    ],
  },
  {
    // Diameter: Mantra's spec table leaves it out; the dimension drawing gives 700 mm.
    family: "mantra-ona",
    brand: "Mantra",
    series: "Ona",
    featured: false,
    wifi: false,
    blades: 2,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 20,
    control: "Mando a distancia incluido",
    warrantyYears: 5,
    summary:
      "Ventilador compacto de dos palas anchas en acabado madera, con luz LED regulable, para dormitorios de menos de 13 m².",
    features: [
      "Dos palas anchas en acabado madera sobre cuerpo blanco",
      "Luz LED regulable de 2520 lm, con el tono ajustable de 3000 a 5000 K",
      "Motor DC de 8 velocidades y modo verano e invierno",
      "Apto para techos inclinados",
      "Diseño de José Ignacio Ballester",
    ],
    photoViews: ["vista lateral con la luz apagada", "vista lateral con la luz encendida", "detalle de la luz LED"],
    variants: [
      {
        code: "ona-9470",
        name: "Ona",
        modelCode: "9470",
        diameterCm: 70,
        speeds: 8,
        maxPowerW: 30,
        maxAirflowM3Min: 109,
        noiseDb: { min: 33, max: 45 },
        light: { lumens: 2520, colorTemperature: "3000 a 5000 K" },
        roomMinM2: 0,
        roomMaxM2: 13,
        priceEuros: 159,
        datasheetUrl:
          "https://www.mantrailuminacion.com/product/ona-ventilador-de-aspas-con-luz-blanco-madera-led-18w-3000k-5000kk-2520-lms-34/",
      },
    ],
  },
  {
    family: "mantra-ipanema",
    brand: "Mantra",
    series: "Ipanema L",
    featured: false,
    wifi: false,
    blades: 3,
    retractableBlades: false,
    motor: "DC",
    reversible: true,
    ipRating: 44,
    control: "Mando a distancia incluido",
    warrantyYears: 5,
    summary:
      "Ventilador sin luz de tres palas curvas en acabado madera, con protección IP44 frente a las salpicaduras de agua.",
    features: [
      "Protección IP44 frente a las salpicaduras de agua",
      "Palas en acabado madera sobre cuerpo blanco",
      "Motor DC de 6 velocidades y modo verano e invierno",
      "Apto para techos inclinados de hasta 20°",
      "Diseño de José Ignacio Ballester",
    ],
    photoViews: ["vista lateral", "detalle del motor"],
    variants: [
      {
        code: "ipanema-l-9490",
        name: "Ipanema L",
        modelCode: "9490",
        diameterCm: 117,
        speeds: 6,
        maxPowerW: 32,
        maxAirflowM3Min: 130,
        noiseDb: { min: 30, max: 46 },
        light: null,
        roomMinM2: 13,
        roomMaxM2: 20,
        priceEuros: 159,
        datasheetUrl: "https://www.mantrailuminacion.com/product/ipanema-l-ventilador-de-techo-blanco-madera-3/",
      },
    ],
  },
];
