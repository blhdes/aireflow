// Sample installers for trying the site locally: self-employed technicians and companies.
// The businesses, people and reviews are made up (no name matched a real installer in the same
// town when checked in October 2026), but written to read like the real thing. The site always
// labels them as demo data. Photos, faces and logos: see demo-photos/CREDITS.md.
import type { InstallerKind } from "../src/lib/domain";

export type DemoReview = {
  /** First name and initial, the way real reviews are shown. */
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
};

export type DemoPhoto = {
  /** File in scripts/demo-photos/. */
  file: string;
  caption: string;
};

export type DemoInstaller = {
  kind: InstallerKind;
  /** The person's name for the self-employed, the company's name otherwise. */
  businessName: string;
  /** Profile photo (people) or logo (companies), in scripts/demo-photos/avatars/. */
  avatar: string;
  /** Account holder, never shown publicly. */
  ownerName: string;
  email: string;
  postalCode: string;
  city: string;
  radiusKm: number;
  years: number;
  bio: string;
  /** Newest first. */
  reviews: DemoReview[];
  /** Newest first. */
  photos: DemoPhoto[];
};

export const DEMO_INSTALLERS: DemoInstaller[] = [
  {
    kind: "empresa",
    businessName: "Climatització Vilaró",
    avatar: "climatitzacio-vilaro.webp",
    ownerName: "Pere Vilaró",
    email: "pere@climatitzaciovilaro.test",
    postalCode: "08012",
    city: "Barcelona",
    radiusKm: 15,
    years: 12,
    bio: `Soy Pere y llevo doce años instalando aire acondicionado en Gràcia, el Eixample y Sant Gervasi. Trabajo con un ayudante y nos encargamos de todo: la visita previa, el paso de tubos por patios de luces y fachadas, el desagüe y la puesta en marcha.

Me especializo en pisos antiguos, donde casi nunca hay preinstalación. Antes de empezar te enseño por dónde irán los tubos y dónde quedará cada unidad, y al terminar repasamos juntos el mando y la limpieza de los filtros.`,
    reviews: [
      {
        author: "Laura P.",
        rating: 5,
        comment:
          "Nos instaló un Daikin Perfera en el dormitorio de un piso de 1920 sin preinstalación. Pasó los tubos por el patio de luces sin tocar la fachada y lo dejó todo recogido.",
      },
      { author: "Jordi M.", rating: 5, comment: "Puntual y muy cuidadoso. Nos explicó cómo programar el equipo para la noche." },
      {
        author: "Núria C.",
        rating: 4,
        comment: "Buen trabajo. Tardó un día más de lo previsto porque faltaba un soporte, pero nos avisó con tiempo.",
      },
      {
        author: "Marc E.",
        rating: 5,
        comment: "Segunda vez que contamos con él, ahora para el salón y la habitación de los niños. Igual de bien que la primera.",
      },
      { author: "Carmen L.", rating: 5, comment: "Muy profesional. La unidad exterior quedó en la galería y casi no se oye." },
      {
        author: "Oriol P.",
        rating: 5,
        comment: "Molt bona feina. Ens va recomanar una potència més petita de la que volíem i tenia raó.",
      },
      {
        author: "Sílvia J.",
        rating: 4,
        comment: "Instalación limpia y rápida. Solo eché de menos que nos dejara por escrito el mantenimiento recomendado.",
      },
      {
        author: "Pau R.",
        rating: 5,
        comment: "Nos cambió un equipo de hace quince años por uno nuevo en una mañana y se llevó el viejo para reciclarlo.",
      },
      { author: "Anna B.", rating: 5, comment: "Trato excelente. Protegió el suelo y los muebles antes de taladrar." },
    ],
    photos: [
      { file: "split-dormitorio.webp", caption: "Split en un dormitorio, con la tubería aislada hasta el patio de luces" },
      { file: "exterior-soportes-patio.webp", caption: "Unidad exterior sobre soportes en un patio interior de Gràcia" },
    ],
  },
  {
    kind: "empresa",
    businessName: "Fred i Calor Sants",
    avatar: "fred-i-calor-sants.webp",
    ownerName: "Rubén Ortega",
    email: "ruben@fredicalorsants.test",
    postalCode: "08014",
    city: "Barcelona",
    radiusKm: 20,
    years: 7,
    bio: `Somos Rubén y Àlex, dos técnicos de Sants con siete años en el oficio. Instalamos splits y multisplits en Sants, Les Corts, Hostafrancs y la Bordeta, y si hay que sustituir un equipo antiguo, lo retiramos y lo llevamos al punto limpio.

Damos una fecha cerrada y la cumplimos. Si el día de la instalación aparece algo que no estaba previsto, te lo explicamos antes de tocar nada.`,
    reviews: [
      {
        author: "Marta G.",
        rating: 5,
        comment: "Vinieron los dos y en tres horas estaba todo funcionando. Muy majos y muy limpios.",
      },
      {
        author: "Sergi V.",
        rating: 4,
        comment: "Buen trabajo con el multisplit. La canaleta del pasillo podría haber quedado más discreta, pero cumple.",
      },
      {
        author: "Lucía H.",
        rating: 5,
        comment: "Quitaron el aparato viejo y pusieron el nuevo en una mañana. Además nos ayudaron a conectarlo al wifi.",
      },
      { author: "Toni C.", rating: 4, comment: "Correctos y rápidos. Llegaron media hora tarde, eso sí, avisando." },
      {
        author: "Elena R.",
        rating: 5,
        comment: "Nos aconsejaron dónde poner la unidad exterior para no tener problemas con la comunidad.",
      },
    ],
    photos: [
      { file: "mando-split.webp", caption: "Repaso del mando con la clienta al terminar la instalación" },
      { file: "ventilador-cinco-palas.webp", caption: "Ventilador de techo de cinco palas en un salón de Hostafrancs" },
    ],
  },
  {
    kind: "empresa",
    businessName: "Instal·lacions Rifà",
    avatar: "installacions-rifa.webp",
    ownerName: "Jaume Rifà",
    email: "jaume@installacionsrifa.test",
    postalCode: "08301",
    city: "Mataró",
    radiusKm: 30,
    years: 26,
    bio: `Empresa familiar de Mataró desde el año 2000. Mi padre empezó con la fontanería y la calefacción, y hoy somos cuatro técnicos dedicados sobre todo a la climatización en el Maresme: splits, multisplits, conductos y equipos para comercios y oficinas.

Hacemos nosotros mismos la visita previa y el montaje, sin subcontratas. Muchos clientes nos siguen llamando para la revisión anual, y eso es lo que más nos gusta de este oficio.`,
    reviews: [
      {
        author: "Montse F.",
        rating: 5,
        comment: "Instalaron conductos en toda la casa aprovechando una reforma y se coordinaron muy bien con el pladurista.",
      },
      { author: "Xavier T.", rating: 5, comment: "Serios y rigurosos. Cumplieron todo lo que nos explicaron en la visita." },
      {
        author: "Cristina M.",
        rating: 5,
        comment: "Nos cambiaron dos equipos de hace veinte años por dos splits nuevos. Se nota la experiencia.",
      },
      {
        author: "Albert N.",
        rating: 4,
        comment: "Muy buen resultado. Tuvimos que esperar casi dos semanas porque en julio tenían mucho trabajo.",
      },
      {
        author: "Rosa D.",
        rating: 5,
        comment: "Marc, el hijo, nos explicó con paciencia cómo funciona el modo deshumidificación. Un encanto.",
      },
      {
        author: "Gerard F.",
        rating: 5,
        comment: "Feina impecable a la botiga. Van venir a primera hora per no molestar els clients.",
      },
      { author: "Pilar O.", rating: 5, comment: "Cumplieron fecha y hora. Lo repasaron todo con nosotros antes de irse." },
      {
        author: "David S.",
        rating: 4,
        comment: "Bien en general. El desagüe hizo un poco de ruido la primera semana y vinieron a ajustarlo sin coste.",
      },
      { author: "Raquel B.", rating: 5, comment: "Profesionales de los de antes. Muy recomendables." },
      {
        author: "Enric D.",
        rating: 5,
        comment: "Es el segundo equipo que nos instalan y ha quedado igual de bien que el primero.",
      },
      {
        author: "Teresa M.",
        rating: 5,
        comment:
          "Fueron muy cuidadosos con la fachada, que está protegida, y se ocuparon de pedir permiso a la comunidad.",
      },
    ],
    photos: [
      { file: "oficinas-unidades-exteriores.webp", caption: "Cuatro unidades exteriores para unas oficinas del centro de Mataró" },
      { file: "exterior-conductos-local.webp", caption: "Unidad exterior del sistema de conductos de un local comercial" },
      { file: "split-antiguo-retirado.webp", caption: "Split de 2004 que retiramos antes de instalar el equipo nuevo" },
    ],
  },
  {
    kind: "autonomo",
    businessName: "Laia Sallarès",
    avatar: "laia-sallares.webp",
    ownerName: "Laia Sallarès",
    email: "laia@climasallares.test",
    postalCode: "08201",
    city: "Sabadell",
    radiusKm: 35,
    years: 9,
    bio: `Soy Laia, técnica frigorista. Después de seis años en una empresa de mantenimiento industrial monté mi propio negocio en Sabadell, y ahora instalo y reviso equipos domésticos en todo el Vallès Occidental: Sabadell, Terrassa, Sant Cugat, Barberà y alrededores.

Dejo cada instalación documentada: fotos del montaje, comprobaciones de la puesta en marcha y recomendaciones de mantenimiento, para que el historial de tu equipo esté completo desde el primer día.`,
    reviews: [
      {
        author: "Iván G.",
        rating: 5,
        comment: "Muy meticulosa. Nos mandó fotos de todo el montaje y un resumen de la puesta en marcha.",
      },
      { author: "Mireia S.", rating: 5, comment: "Rapidesa, netedat i molt bon tracte. La recomano." },
      {
        author: "Joan A.",
        rating: 4,
        comment:
          "Gran trabajo. Hubo que cambiar el sitio de la unidad exterior por las normas del edificio y nos lo explicó muy bien.",
      },
      {
        author: "Ainhoa L.",
        rating: 5,
        comment: "Instaló un split en el dormitorio y otro en el salón el mismo día. Todo perfecto.",
      },
      {
        author: "Javier R.",
        rating: 5,
        comment: "Sabe mucho. Nos recomendó un equipo más silencioso para el dormitorio y acertó.",
      },
      { author: "Esther V.", rating: 4, comment: "Buen trabajo, aunque la visita previa se retrasó una semana." },
    ],
    photos: [
      { file: "exterior-conductos-casa.webp", caption: "Unidad exterior de conductos en una casa de Sant Quirze del Vallès" },
      { file: "revision-exterior-comercio.webp", caption: "Revisión anual de la unidad exterior de un comercio de Sabadell" },
      { file: "ventilador-luz-calida.webp", caption: "Ventilador de techo con luz en un dormitorio de Terrassa" },
    ],
  },
  {
    kind: "autonomo",
    businessName: "Nil Prats",
    avatar: "nil-prats.webp",
    ownerName: "Nil Prats",
    email: "nil@pratsclima.test",
    postalCode: "08901",
    city: "L'Hospitalet de Llobregat",
    radiusKm: 20,
    years: 4,
    bio: `Técnico de climatización con cuatro años de experiencia, los tres últimos en un servicio técnico oficial. Ahora trabajo por mi cuenta en L'Hospitalet, Cornellà, Esplugues y el sur de Barcelona.

Instalo splits de pared y hago la puesta en marcha completa contigo delante. Acabo de empezar en Aireflow, así que todavía no tengo reseñas aquí.`,
    reviews: [],
    photos: [
      { file: "termostato-conductos.webp", caption: "Termostato de pared programado junto al cliente" },
    ],
  },
  {
    kind: "empresa",
    businessName: "Tramuntana Clima",
    avatar: "tramuntana-clima.webp",
    ownerName: "Xavier Roig",
    email: "xavier@tramuntanaclima.test",
    postalCode: "17001",
    city: "Girona",
    radiusKm: 40,
    years: 15,
    bio: `Instalamos aire acondicionado y bombas de calor en Girona, el Gironès y el Baix Empordà desde 2011. Somos tres técnicos con furgoneta propia y atendemos tanto pisos como casas de pueblo.

En el Empordà sabemos lo que es la tramuntana: fijamos las unidades exteriores con soportes reforzados y antivibratorios para que aguanten los días de viento sin moverse ni hacer ruido.`,
    reviews: [
      {
        author: "Clara B.",
        rating: 5,
        comment: "Nos pusieron dos splits en la casa de Palafrugell y nos aconsejaron muy bien sobre la potencia.",
      },
      {
        author: "Quim P.",
        rating: 5,
        comment: "Van venir el dia acordat i van deixar la terrassa ben neta. Molt contents.",
      },
      {
        author: "Eva S.",
        rating: 4,
        comment: "Instalación correcta. La fecha tardó unos días en cerrarse, pero después todo fue rápido.",
      },
      {
        author: "Ramon F.",
        rating: 5,
        comment: "Los soportes de la terraza son muy sólidos. Con el viento de este invierno no se ha movido nada.",
      },
      { author: "Patricia N.", rating: 5, comment: "Amables y limpios. Se llevaron todo el embalaje." },
      {
        author: "Lluís C.",
        rating: 5,
        comment: "Instalaron el equipo en una casa de pueblo con muros de sesenta centímetros, sin ningún problema.",
      },
      {
        author: "Mercè T.",
        rating: 4,
        comment: "Buen resultado. Nos costó configurar el wifi del equipo y nos ayudaron por teléfono.",
      },
    ],
    photos: [
      {
        file: "exteriores-patio-soportes.webp",
        caption: "Dos unidades exteriores en el mismo patio, una sobre soportes reforzados",
      },
      { file: "exterior-bancada-bajante.webp", caption: "Unidad exterior en el suelo, separada del bajante para que desagüe bien" },
      {
        file: "rejillas-fachada-piedra.webp",
        caption: "Equipo sin unidad exterior: solo dos rejillas en la fachada de una casa de pueblo",
      },
    ],
  },
  {
    kind: "empresa",
    businessName: "Garbí Instal·lacions",
    avatar: "garbi-installacions.webp",
    ownerName: "Francesc Gil",
    email: "francesc@garbiinstallacions.test",
    postalCode: "43001",
    city: "Tarragona",
    radiusKm: 45,
    years: 11,
    bio: `Trabajamos en Tarragona, Reus, Salou, Cambrils y el resto del Camp de Tarragona. Además de viviendas, instalamos muchos equipos en apartamentos de temporada, así que estamos acostumbrados a los plazos ajustados de antes del verano.

Cerca del mar, la sal castiga las unidades exteriores. Te aconsejamos dónde colocarlas y cómo protegerlas para que duren muchos años.`,
    reviews: [
      {
        author: "Àngels R.",
        rating: 5,
        comment: "Nos instalaron tres equipos en el apartamento de Salou antes de Semana Santa, tal como nos prometieron.",
      },
      {
        author: "Manuel G.",
        rating: 4,
        comment: "Trabajo correcto. Tuvimos que insistir un poco para cerrar la fecha, pero cumplieron.",
      },
      { author: "Sandra V.", rating: 5, comment: "Muy buenos consejos sobre el mantenimiento de un equipo cerca del mar." },
      { author: "Josep M.", rating: 5, comment: "Treball net i ràpid. Repetirem per al pis de Reus." },
    ],
    photos: [
      { file: "local-sin-unidad-exterior.webp", caption: "Equipo sin unidad exterior en un local de Salou, sin tocar la fachada" },
      { file: "ventilador-apartamento.webp", caption: "Ventilador de techo en un apartamento turístico de Cambrils" },
    ],
  },
  {
    kind: "autonomo",
    businessName: "Albert Torné",
    avatar: "albert-torne.webp",
    ownerName: "Albert Torné",
    email: "albert@torneclimatitzacio.test",
    postalCode: "25001",
    city: "Lleida",
    radiusKm: 50,
    years: 6,
    bio: `Soy de Lleida y me dedico a la climatización desde hace seis años. Trabajo en la ciudad y en los pueblos del Segrià, la Noguera y el Pla d'Urgell.

Aquí los veranos son muy duros, así que calculo la potencia de cada equipo según la orientación y el aislamiento de la casa, no solo por los metros.`,
    reviews: [
      { author: "Imma S.", rating: 5, comment: "Vino hasta Balaguer sin ningún problema. El equipo enfría toda la planta." },
      {
        author: "Carles F.",
        rating: 4,
        comment: "Correcto. La instalación quedó bien, aunque tuvo que volver otro día a por una pieza.",
      },
      { author: "Fina R.", rating: 5, comment: "Muy amable y explica las cosas con mucha claridad." },
    ],
    photos: [
      { file: "ventilador-madera-lampara.webp", caption: "Ventilador de techo con palas de madera en una casa de Balaguer" },
      { file: "equipo-sin-unidad-exterior-salon.webp", caption: "Equipo sin unidad exterior bajo el televisor de un salón" },
    ],
  },
  {
    kind: "autonomo",
    businessName: "Imran Javed",
    avatar: "imran-javed.webp",
    ownerName: "Imran Javed",
    email: "imran@javedclima.test",
    postalCode: "08911",
    city: "Badalona",
    radiusKm: 20,
    years: 10,
    bio: `Llevo diez años instalando aire acondicionado en Badalona, Santa Coloma, Sant Adrià y el Maresme sur. Antes trabajé en una empresa de climatización de oficinas, así que también monto conductos y multisplits.

Siempre hago una visita previa para medir, ver el recorrido de los tubos y evitar sorpresas el día del montaje.`,
    reviews: [
      {
        author: "Óscar L.",
        rating: 5,
        comment: "La visita previa nos ahorró problemas: vio que el desagüe tenía que salir por otro lado.",
      },
      { author: "Noelia P.", rating: 5, comment: "Rápido, limpio y muy educado. Ya se lo hemos recomendado a los vecinos." },
      {
        author: "Jaume S.",
        rating: 4,
        comment: "Bien. La unidad exterior vibraba un poco y volvió para ponerle antivibratorios.",
      },
      { author: "Yolanda C.", rating: 5, comment: "Instaló un multisplit para tres habitaciones en un solo día." },
      { author: "Héctor M.", rating: 5, comment: "Muy profesional. Se nota que sabe lo que hace." },
    ],
    photos: [
      { file: "ventilador-roseton.webp", caption: "Ventilador de techo sobre un rosetón antiguo, sin tocar las molduras" },
      { file: "bloque-unidades-exteriores.webp", caption: "Unidades exteriores alineadas en la fachada de un bloque de Badalona" },
    ],
  },
];
