import type { UnitType } from "../lib/domain";
import type { offers, ProductImage, products, providers } from "./schema";

// Launch catalog: current ranges with strong demand in Spain (October 2026).
// Technical data comes from each manufacturer's official page or datasheet (see
// datasheetUrl). Photos are the official manufacturer packshots, trimmed and framed
// at 1600x1000 in /public/products/<family>/.
// Prices, stock and lead times are placeholders until provider feeds are connected.

type NewProvider = typeof providers.$inferInsert;
type NewProduct = typeof products.$inferInsert;
type NewOffer = typeof offers.$inferInsert;

const INSTALL_CENTS: Record<UnitType, number> = {
  split: 29_000,
  multisplit: 52_000,
  conductos: 119_000,
  cassette: 59_000,
};

export const seedProviders: NewProvider[] = [
  { id: "barcelona", name: "Distribuidor Barcelona", region: "Barcelona" },
  { id: "valles", name: "Distribuidor Vallès", region: "Sabadell" },
  { id: "tarragona", name: "Distribuidor Tarragona", region: "Reus" },
];

type Variant = {
  /** Lowercase indoor unit code, used in the URL. */
  code: string;
  name: string;
  modelCode: string;
  coolingKw: number;
  heatingKw: number;
  seer: number;
  scop: number;
  energyClassCool: string;
  energyClassHeat: string;
  /** Lowest indoor sound pressure, dB(A). */
  noiseDb: number;
  /** Placeholder equipment price in euros, VAT included. */
  priceEuros: number;
};

type Family = {
  family: string;
  brand: string;
  series: string;
  type: UnitType;
  featured: boolean;
  wifi: boolean;
  summary: string;
  features: string[];
  datasheetUrl: string;
  /** One entry per photo in /public/products/<family>/, in order. */
  photoViews: string[];
  variants: Variant[];
};

const FAMILIES: Family[] = [
  {
    family: "daikin-perfera",
    brand: "Daikin",
    series: "Perfera",
    type: "split",
    featured: true,
    wifi: true,
    summary:
      "Split de pared de gama alta: muy eficiente, silencioso y con purificación del aire. Se controla desde el móvil o por voz.",
    features: [
      "Sensor de movimiento de dos zonas que aleja el aire de las personas",
      "Flash Streamer y filtro de iones de plata para purificar el aire",
      "Control por app (Onecta) y por voz con Alexa o Google Assistant",
      "Flujo de aire 3D que llega a las esquinas de la estancia",
    ],
    datasheetUrl: "https://www.daikin.es/es_es/productos/product.html/FTXM-A.html",
    photoViews: ["vista lateral derecha", "vista frontal", "vista lateral izquierda"],
    variants: [
      {
        code: "ftxm25a",
        name: "Perfera FTXM25A",
        modelCode: "FTXM25A / RXM25A",
        coolingKw: 2.5,
        heatingKw: 2.8,
        seer: 9.47,
        scop: 5.2,
        energyClassCool: "A+++",
        energyClassHeat: "A+++",
        noiseDb: 19,
        priceEuros: 1049,
      },
      {
        code: "ftxm35a",
        name: "Perfera FTXM35A",
        modelCode: "FTXM35A / RXM35A",
        coolingKw: 3.5,
        heatingKw: 4.0,
        seer: 9.25,
        scop: 5.2,
        energyClassCool: "A+++",
        energyClassHeat: "A+++",
        noiseDb: 19,
        priceEuros: 1199,
      },
      {
        code: "ftxm50a",
        name: "Perfera FTXM50A",
        modelCode: "FTXM50A / RXM50A",
        coolingKw: 5.0,
        heatingKw: 5.8,
        seer: 7.8,
        scop: 4.8,
        energyClassCool: "A++",
        energyClassHeat: "A++",
        noiseDb: 27,
        priceEuros: 1649,
      },
    ],
  },
  {
    family: "daikin-emura",
    brand: "Daikin",
    series: "Emura",
    type: "split",
    featured: false,
    wifi: true,
    summary:
      "El split de diseño de Daikin, en blanco mate. Reparte la temperatura por toda la estancia sin corrientes molestas.",
    features: [
      "Diseño en blanco cristal mate",
      "Efecto Coanda: el aire recorre el techo en frío y el suelo en calor",
      "Sensor térmico inteligente que ajusta el flujo de aire",
      "Control por app (Onecta) y por voz",
    ],
    datasheetUrl: "https://www.daikin.es/es_es/productos/product.html/FTXJ-AW.html",
    photoViews: ["vista lateral derecha", "vista frontal", "vista lateral izquierda"],
    variants: [
      {
        code: "ftxj25aw",
        name: "Emura FTXJ25AW",
        modelCode: "FTXJ25AW / RXJ25A",
        coolingKw: 2.5,
        heatingKw: 2.8,
        seer: 8.74,
        scop: 5.15,
        energyClassCool: "A+++",
        energyClassHeat: "A+++",
        noiseDb: 19,
        priceEuros: 1499,
      },
      {
        code: "ftxj35aw",
        name: "Emura FTXJ35AW",
        modelCode: "FTXJ35AW / RXJ35A",
        coolingKw: 3.4,
        heatingKw: 4.0,
        seer: 8.73,
        scop: 5.15,
        energyClassCool: "A+++",
        energyClassHeat: "A+++",
        noiseDb: 19,
        priceEuros: 1699,
      },
    ],
  },
  {
    family: "daikin-fdxm-f9",
    brand: "Daikin",
    series: "Conductos FDXM-F9",
    type: "conductos",
    featured: false,
    wifi: false,
    summary:
      "Unidad de conductos compacta que queda oculta en el falso techo. Solo se ven las rejillas de cada estancia.",
    features: [
      "Solo 200 mm de alto: cabe en un falso techo de 240 mm",
      "Presión estática de hasta 40 Pa para conductos flexibles de distinta longitud",
      "Kit opcional para controlar varias zonas por separado",
      "Control por app (Onecta) y por voz con adaptador opcional",
    ],
    datasheetUrl: "https://www.daikin.es/es_es/productos/product.html/FDXM-F9.html",
    photoViews: ["vista en perspectiva", "vista frontal", "vista lateral"],
    variants: [
      {
        code: "fdxm35f9",
        name: "Conductos FDXM35F9",
        modelCode: "FDXM35F9 / RXM35R9",
        coolingKw: 3.4,
        heatingKw: 4.0,
        seer: 5.26,
        scop: 3.88,
        energyClassCool: "A",
        energyClassHeat: "A",
        noiseDb: 27,
        priceEuros: 1590,
      },
    ],
  },
  {
    family: "samsung-windfree-avant-s2",
    brand: "Samsung",
    series: "WindFree Avant S2",
    type: "split",
    featured: true,
    wifi: true,
    summary:
      "Enfría a través de miles de microorificios, sin chorro de aire directo. Modelo 2025 con inteligencia artificial para ajustar el confort.",
    features: [
      "Modo WindFree: refrigeración sin corrientes de aire directas",
      "IA Auto Comfort con wifi y la app SmartThings",
      "Filtro Tri-Care",
      "Mando a distancia con carga solar",
    ],
    datasheetUrl:
      "https://samsung-climatesolutions.com/es/b2c/products/rac/windfree-avant-s2.ar70f12c1awneu.html",
    photoViews: ["vista frontal", "vista en perspectiva", "con la aleta abierta"],
    variants: [
      {
        code: "ar70f12c1awneu",
        name: "WindFree Avant S2 3,5 kW",
        modelCode: "AR70F12C1AWNEU / AR70F12C1AWXEU",
        coolingKw: 3.5,
        heatingKw: 4.0,
        seer: 8.6,
        scop: 4.8,
        energyClassCool: "A+++",
        energyClassHeat: "A++",
        noiseDb: 16,
        priceEuros: 949,
      },
    ],
  },
  {
    family: "samsung-windfree-elite-s2",
    brand: "Samsung",
    series: "WindFree Elite S2",
    type: "split",
    featured: false,
    wifi: true,
    summary:
      "La gama alta de WindFree, con sensor de movimiento y clase A+++ también en calefacción.",
    features: [
      "Modo WindFree: refrigeración sin corrientes de aire directas",
      "Sensor de detección de movimiento",
      "IA Auto Comfort con wifi y la app SmartThings",
      "Filtro Tri-Care",
    ],
    datasheetUrl:
      "https://samsung-climatesolutions.com/es/b2c/products/rac/windfree-elite-s2.ar70f12caawneu.html",
    photoViews: ["vista frontal", "vista en perspectiva", "con la aleta abierta"],
    variants: [
      {
        code: "ar70f12caawneu",
        name: "WindFree Elite S2 3,5 kW",
        modelCode: "AR70F12CAAWNEU / AR70F12CAAWXEU",
        coolingKw: 3.5,
        heatingKw: 4.0,
        seer: 8.8,
        scop: 5.1,
        energyClassCool: "A+++",
        energyClassHeat: "A+++",
        noiseDb: 16,
        priceEuros: 1149,
      },
    ],
  },
  {
    family: "mitsubishi-msz-ay",
    brand: "Mitsubishi Electric",
    series: "MSZ-AY",
    type: "split",
    featured: true,
    wifi: true,
    summary:
      "Consumo muy bajo, modo silencioso de 18 dB(A) y wifi de serie en un formato compacto.",
    features: [
      "Modo ultrasilencioso de 18 dB(A)",
      "Wifi de serie, compatible con Alexa",
      "Filtro purificador del aire",
      "Programador semanal",
    ],
    datasheetUrl:
      "https://www.mitsubishielectric.es/aire-acondicionado/producto/aire-acondicionado/msz-ap-ay/",
    photoViews: ["vista en perspectiva"],
    variants: [
      {
        code: "msz-ay25vgk",
        name: "MSZ-AY25VGK",
        modelCode: "MSZ-AY25VGK / MUZ-AY25VG",
        coolingKw: 2.5,
        heatingKw: 3.2,
        seer: 8.7,
        scop: 4.8,
        energyClassCool: "A+++",
        energyClassHeat: "A++",
        noiseDb: 18,
        priceEuros: 849,
      },
      {
        code: "msz-ay35vgk",
        name: "MSZ-AY35VGK",
        modelCode: "MSZ-AY35VGK / MUZ-AY35VG",
        coolingKw: 3.5,
        heatingKw: 4.0,
        seer: 8.7,
        scop: 4.7,
        energyClassCool: "A+++",
        energyClassHeat: "A++",
        noiseDb: 18,
        priceEuros: 949,
      },
      {
        code: "msz-ay50vgk",
        name: "MSZ-AY50VGK",
        modelCode: "MSZ-AY50VGK / MUZ-AY50VG",
        coolingKw: 5.0,
        heatingKw: 5.5,
        seer: 7.5,
        scop: 4.7,
        energyClassCool: "A++",
        energyClassHeat: "A++",
        noiseDb: 28,
        priceEuros: 1349,
      },
    ],
  },
  {
    family: "mitsubishi-msz-bt",
    brand: "Mitsubishi Electric",
    series: "MSZ-BT",
    type: "split",
    featured: false,
    wifi: true,
    summary:
      "La serie más equilibrada de Mitsubishi Electric: fiable, silenciosa y con wifi incluido a un precio contenido.",
    features: [
      "Nivel sonoro desde 19 dB(A)",
      "Wifi incluido, compatible con Alexa",
      "Filtro purificador que retiene polvo y pelo de mascota",
    ],
    datasheetUrl: "https://www.mitsubishielectric.es/aire-acondicionado/producto/aire-acondicionado/msz-bt/",
    photoViews: ["vista frontal"],
    variants: [
      {
        code: "msz-bt25vgk",
        name: "MSZ-BT25VGK",
        modelCode: "MSZ-BT25VGK / MUZ-BT25VG",
        coolingKw: 2.5,
        heatingKw: 3.15,
        seer: 8.1,
        scop: 4.6,
        energyClassCool: "A++",
        energyClassHeat: "A++",
        noiseDb: 19,
        priceEuros: 649,
      },
      {
        code: "msz-bt35vgk",
        name: "MSZ-BT35VGK",
        modelCode: "MSZ-BT35VGK / MUZ-BT35VG",
        coolingKw: 3.5,
        heatingKw: 3.6,
        seer: 6.8,
        scop: 4.6,
        energyClassCool: "A++",
        energyClassHeat: "A++",
        noiseDb: 19,
        priceEuros: 729,
      },
    ],
  },
  {
    family: "haier-flexis-plus",
    brand: "Haier",
    series: "Flexis Plus",
    type: "split",
    featured: true,
    wifi: true,
    summary:
      "Frontal curvo y funcionamiento muy silencioso, con wifi de serie y esterilización del intercambiador.",
    features: [
      "Wifi hOn de serie",
      "Esterilización UVC y limpieza Steri-Clean a 56 ºC",
      "Sensor Eco que ajusta el consumo cuando no hay nadie",
      "Funcionamiento desde 16 dB(A)",
    ],
    datasheetUrl:
      "https://haierhvac.eu/products/residential-light-commercial-monosplit-light-commercial-monosplit/flexis-plus-monosplit",
    photoViews: ["vista en perspectiva"],
    variants: [
      {
        code: "as25s2sf1fa-mw3",
        name: "Flexis Plus 25",
        modelCode: "AS25S2SF1FA-MW3 / 1U25S2SM1FA-2",
        coolingKw: 2.6,
        heatingKw: 3.2,
        seer: 8.5,
        scop: 4.6,
        energyClassCool: "A+++",
        energyClassHeat: "A++",
        noiseDb: 16,
        priceEuros: 699,
      },
      {
        code: "as35s2sf1fa-mw3",
        name: "Flexis Plus 35",
        modelCode: "AS35S2SF1FA-MW3 / 1U35S2SM1FA-2",
        coolingKw: 3.5,
        heatingKw: 4.2,
        seer: 8.5,
        scop: 4.6,
        energyClassCool: "A+++",
        energyClassHeat: "A++",
        noiseDb: 17,
        priceEuros: 779,
      },
      {
        code: "as50s2sf1fa-mw3",
        name: "Flexis Plus 50",
        modelCode: "AS50S2SF1FA-MW3 / 1U50S2SJ2FA-2",
        coolingKw: 5.2,
        heatingKw: 6.0,
        seer: 7.2,
        scop: 4.6,
        energyClassCool: "A++",
        energyClassHeat: "A++",
        noiseDb: 28,
        priceEuros: 1149,
      },
    ],
  },
];

/** Rule of thumb for Spain (about 100 W per m²). Shown as orientative. */
function roomRange(coolingKw: number): [number, number] {
  if (coolingKw <= 2.7) return [10, 25];
  if (coolingKw <= 3.6) return [20, 35];
  return [35, 50];
}

function photos(family: Family): ProductImage[] {
  return family.photoViews.map((view, index) => ({
    src: `/products/${family.family}/${index + 1}.webp`,
    alt: `${family.brand} ${family.series}, ${view}`,
    width: 1600,
    height: 1000,
  }));
}

export const seedProducts: NewProduct[] = FAMILIES.flatMap((family) =>
  family.variants.map((variant) => {
    const [roomMinM2, roomMaxM2] = roomRange(variant.coolingKw);
    return {
      id: `${family.family}--${variant.code}`,
      slug: `${family.brand}-${variant.code}`.toLowerCase().replace(/\s+/g, "-"),
      family: family.family,
      brand: family.brand,
      series: family.series,
      name: variant.name,
      modelCode: variant.modelCode,
      type: family.type,
      coolingKw: variant.coolingKw,
      heatingKw: variant.heatingKw,
      roomMinM2,
      roomMaxM2,
      seer: variant.seer,
      scop: variant.scop,
      energyClassCool: variant.energyClassCool,
      energyClassHeat: variant.energyClassHeat,
      noiseDb: variant.noiseDb,
      refrigerant: "R-32",
      wifi: family.wifi,
      warrantyYears: 3,
      installCents: INSTALL_CENTS[family.type],
      featured: family.featured,
      summary: family.summary,
      features: family.features,
      images: photos(family),
      datasheetUrl: family.datasheetUrl,
    };
  }),
);

// Placeholder offers: each model is sold by two or three distributors at slightly
// different prices, stock levels and lead times. [providerId, price factor, stock, days]
const OFFER_PATTERNS: [string, number, number, number][][] = [
  [
    ["barcelona", 1, 6, 3],
    ["valles", 1.03, 10, 2],
    ["tarragona", 0.98, 2, 5],
  ],
  [
    ["valles", 1, 12, 2],
    ["barcelona", 1.02, 5, 3],
  ],
  [
    ["tarragona", 1, 4, 4],
    ["barcelona", 1.01, 8, 2],
    ["valles", 1.04, 0, 3],
  ],
];

/** Keeps placeholder prices looking like shelf prices: 1234.97 becomes 1239. */
function shelfPrice(euros: number): number {
  return Math.round(euros / 10) * 10 - 1;
}

const basePrices = new Map<string, number>(
  FAMILIES.flatMap((family) =>
    family.variants.map((variant) => [`${family.family}--${variant.code}`, variant.priceEuros] as const),
  ),
);

export const seedOffers: NewOffer[] = seedProducts.flatMap((product, index) => {
  const base = basePrices.get(product.id);
  if (base === undefined) throw new Error(`seed: no base price for ${product.id}`);
  const pattern = OFFER_PATTERNS[index % OFFER_PATTERNS.length];

  return pattern.map(([providerId, factor, stock, leadDays]) => ({
    id: `${product.id}--${providerId}`,
    productId: product.id,
    providerId,
    priceCents: (factor === 1 ? base : shelfPrice(base * factor)) * 100,
    stock,
    leadDays,
  }));
});
