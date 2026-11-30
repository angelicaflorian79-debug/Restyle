export type PageId = 'inicio' | 'productos' | 'servicios' | 'tutorial' | 'contacto';

export type PaymentMethodId = 'yape' | 'plin' | 'transferencia' | 'tarjeta';

export type PaymentScheduleId = 'mitad' | 'completo';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  name: string;
  shortName: string;
  timing: string;
  feeNote: string;
  instructionTitle: string;
  instructionDetail: string;
  copyLabel?: string;
  copyValue?: string;
}

export type PoloBaseId = 'crudo' | 'carbon' | 'salvia';

export type DetailColorId =
  | 'indigo'
  | 'terracota'
  | 'oliva'
  | 'mostaza'
  | 'borgona'
  | 'grafito';

export type ServiceModId =
  | 'corte'
  | 'bolsillo'
  | 'parche'
  | 'estampado'
  | 'bordado'
  | 'cuello'
  | 'tenido'
  | 'retazos';

export interface PoloBaseInfo {
  id: PoloBaseId;
  name: string;
  shortName: string;
  image: string;
  fabricNote: string;
  swatchHex: string;
}

export interface DetailColorInfo {
  id: DetailColorId;
  name: string;
  primaryHex: string;
  secondaryHex: string;
  washGradient: string;
}

export interface ServiceOption {
  id: ServiceModId;
  name: string;
  shortLabel: string;
  price: number;
  description: string;
  detail: string;
  category: 'Estructura' | 'Aplicación' | 'Gráfica' | 'Acabado';
}

export interface TransformedProduct {
  id: string;
  title: string;
  category: 'Minimalista' | 'Urbano / Denim' | 'Botánico' | 'Corte Boxy';
  baseId: PoloBaseId;
  detailColor: DetailColorId;
  modIds: ServiceModId[];
  summary: string;
  craftNote: string;
}

export interface CustomerStory {
  id: string;
  name: string;
  context: string;
  quote: string;
  garmentLabel: string;
  beforeSummary: string;
  afterSummary: string;
  baseId: PoloBaseId;
  detailColor: DetailColorId;
  modIds: ServiceModId[];
}

export interface ReferencePreset {
  id: string;
  label: string;
  note: string;
  dataUrl: string;
}

export interface UploadedReference {
  dataUrl: string;
  fileName: string;
  note: string;
}

export const BRAND_SLOGAN = 'Viste único, transforma lo que ya es tuyo';

export const HERO_TRANSFORMED_IMAGE =
  '/src/assets/images/restyle_hero_transformed_1796063743394.jpg';

export const POLO_BASES: Record<PoloBaseId, PoloBaseInfo> = {
  crudo: {
    id: 'crudo',
    name: 'Algodón Crudo Heavyweight',
    shortName: 'Crudo',
    image: '/src/assets/images/restyle_base_polo_flatlay_1796050293152.jpg',
    fabricNote: 'Jersey 240g · Ideal para contrastes en índigo, terracota y serigrafía',
    swatchHex: '#EFECE4',
  },
  carbon: {
    id: 'carbon',
    name: 'Carbón Lavado Vintage',
    shortName: 'Carbón',
    image: '/src/assets/images/restyle_charcoal_base_flatlay_1796050293892.jpg',
    fabricNote: 'Algodón peinado · Resalta hilos mostaza, crema y parches bordados',
    swatchHex: '#2C2D30',
  },
  salvia: {
    id: 'salvia',
    name: 'Salvia Orgánico',
    shortName: 'Salvia',
    image: '/src/assets/images/restyle_sage_base_flatlay_1796050293724.jpg',
    fabricNote: 'Tono botánico · Combina con oliva, borgoña y retazos naturales',
    swatchHex: '#8E9983',
  },
};

export const DETAIL_COLORS: Record<DetailColorId, DetailColorInfo> = {
  indigo: {
    id: 'indigo',
    name: 'Índigo Denim',
    primaryHex: '#1E40AF',
    secondaryHex: '#2B4270',
    washGradient: 'radial-gradient(circle at 50% 45%, #c7d5e8 0%, #8aa2c4 72%, transparent 100%)',
  },
  terracota: {
    id: 'terracota',
    name: 'Terracota Arcilla',
    primaryHex: '#B45309',
    secondaryHex: '#9A3412',
    washGradient: 'radial-gradient(circle at 50% 45%, #ecd3c0 0%, #c98f6d 72%, transparent 100%)',
  },
  oliva: {
    id: 'oliva',
    name: 'Oliva Botánico',
    primaryHex: '#3F6212',
    secondaryHex: '#4D7C0F',
    washGradient: 'radial-gradient(circle at 50% 45%, #d6e0c8 0%, #98ab7d 72%, transparent 100%)',
  },
  mostaza: {
    id: 'mostaza',
    name: 'Mostaza Ocre',
    primaryHex: '#CA8A04',
    secondaryHex: '#A16207',
    washGradient: 'radial-gradient(circle at 50% 45%, #f0e3b6 0%, #d4b668 72%, transparent 100%)',
  },
  borgona: {
    id: 'borgona',
    name: 'Borgoña Vino',
    primaryHex: '#881337',
    secondaryHex: '#9F1239',
    washGradient: 'radial-gradient(circle at 50% 45%, #e3c8d0 0%, #b57b8c 72%, transparent 100%)',
  },
  grafito: {
    id: 'grafito',
    name: 'Grafito / Crema',
    primaryHex: '#27272A',
    secondaryHex: '#52525B',
    washGradient: 'radial-gradient(circle at 50% 45%, #d8d6d0 0%, #9d9a92 72%, transparent 100%)',
  },
};

export const ATELIER_IMAGE = '/src/assets/images/restyle_atelier_craft_1796050294682.jpg';

// Precios individuales ajustados (S/1 a S/2 más económicos)
export const SERVICES_CATALOG: ServiceOption[] = [
  {
    id: 'corte',
    name: 'Corte de silueta (Boxy o Crop)',
    shortLabel: 'Corte boxy',
    price: 10,
    description: 'Ajuste de largo y caída cuadrada con basta limpia o borde raw-edge.',
    detail: 'Incluye toma de medida sobre tu polo actual y remalle reforzado.',
    category: 'Estructura',
  },
  {
    id: 'bolsillo',
    name: 'Bolsillo textil o denim aplicado',
    shortLabel: 'Bolsillo textil',
    price: 12,
    description: 'Bolsillo de pecho en denim, lino o gabardina del color que elijas.',
    detail: 'Costura visible tipo sashiko o pespunte doble de alta resistencia.',
    category: 'Aplicación',
  },
  {
    id: 'parche',
    name: 'Parche tejido o bordado',
    shortLabel: 'Parche bordado',
    price: 13,
    description: 'Aplicación de parche exclusivo con borde festoneado y costura perimetral.',
    detail: 'Ubicación personalizable en pecho, manga o basta inferior.',
    category: 'Aplicación',
  },
  {
    id: 'estampado',
    name: 'Estampado serigráfico',
    shortLabel: 'Estampado',
    price: 16,
    description: 'Gráfica artesanal con tintas ecológicas al agua en pecho o espalda.',
    detail: 'Acabado suave al tacto integrado a la fibra del algodón.',
    category: 'Gráfica',
  },
  {
    id: 'bordado',
    name: 'Bordado artesanal a mano',
    shortLabel: 'Bordado',
    price: 14,
    description: 'Motivo botánico, geométrico o iniciales con hilo de algodón mercerizado.',
    detail: 'Hasta 8 × 8 cm con refuerzo interno antidesgarro.',
    category: 'Gráfica',
  },
  {
    id: 'cuello',
    name: 'Cuello y puños en contraste',
    shortLabel: 'Cuello ringer',
    price: 11,
    description: 'Reemplazo o ribeteado tipo ringer en cuello redondo y bocamangas.',
    detail: 'Renueva cuellos vencidos o manchados con rib de algodón elástico.',
    category: 'Estructura',
  },
  {
    id: 'tenido',
    name: 'Lavado y teñido mineral',
    shortLabel: 'Teñido mineral',
    price: 13,
    description: 'Baño tonal suave o efecto sun-washed para emparejar desgaste.',
    detail: 'Pigmentos minerales fijados en frío para cuidar la tela.',
    category: 'Acabado',
  },
  {
    id: 'retazos',
    name: 'Accesorio con retazos del corte',
    shortLabel: 'Set retazos',
    price: 9,
    description: 'Transformamos la tela sobrante en un scrunchie o mini tarjetero a juego.',
    detail: 'Aprovechamiento textil cero desperdicio de tu propia prenda.',
    category: 'Acabado',
  },
];

export const TRANSFORMED_PRODUCTS: TransformedProduct[] = [
  {
    id: 'boxy-indigo',
    title: 'Boxy Índigo & Pespunte',
    category: 'Urbano / Denim',
    baseId: 'crudo',
    detailColor: 'indigo',
    modIds: ['corte', 'bolsillo', 'cuello'],
    summary: 'Silueta boxy recortada, bolsillo de denim recuperado y cuello ringer índigo.',
    craftNote: 'Ideal para polos clásicos muy largos que buscan proporción contemporánea.',
  },
  {
    id: 'salvia-botanico',
    title: 'Salvia Botánico & Retazos',
    category: 'Botánico',
    baseId: 'salvia',
    detailColor: 'oliva',
    modIds: ['corte', 'bordado', 'retazos'],
    summary: 'Corte crop limpio, bordado floral lineal en pecho y scrunchie hecho con la basta.',
    craftNote: 'Cero desperdicio textil: cada centímetro recortado vuelve contigo.',
  },
  {
    id: 'carbon-atelier',
    title: 'Carbón Crest & Estampado',
    category: 'Urbano / Denim',
    baseId: 'carbon',
    detailColor: 'mostaza',
    modIds: ['estampado', 'parche', 'cuello'],
    summary: 'Serigrafía al agua central, parche tejido inferior y ribete ringer en contraste.',
    craftNote: 'Cubre desgastes frontales y devuelve estructura al cuello.',
  },
  {
    id: 'crudo-terracota',
    title: 'Crudo Studio Terracota',
    category: 'Minimalista',
    baseId: 'crudo',
    detailColor: 'terracota',
    modIds: ['estampado', 'bordado'],
    summary: 'Gráfica geométrica terracota combinada con detalle bordado en contraste.',
    craftNote: 'Dúo equilibrado con tope automático de S/20.',
  },
  {
    id: 'salvia-borgona',
    title: 'Salvia Pocket Borgoña',
    category: 'Minimalista',
    baseId: 'salvia',
    detailColor: 'borgona',
    modIds: ['bolsillo', 'parche'],
    summary: 'Bolsillo en lino borgoña con pespunte visto y parche tejido frontal.',
    craftNote: 'Intervención limpia de 2 cambios por S/20 sin modificar el largo original.',
  },
  {
    id: 'carbon-boxy-wash',
    title: 'Carbón Boxy Mineral',
    category: 'Corte Boxy',
    baseId: 'carbon',
    detailColor: 'terracota',
    modIds: ['corte', 'tenido', 'bolsillo', 'bordado'],
    summary: 'Corte boxy, lavado mineral suave, bolsillo aplicado y bordado sutil.',
    craftNote: 'Cuatro cambios aplicados bajo el tope máximo garantizado de S/30.',
  },
];

export interface QuoteSummary {
  items: ServiceOption[];
  count: number;
  rawTotal: number;
  finalTotal: number;
  savings: number;
  capApplied: 'none' | 'cap20' | 'cap27' | 'cap30';
  capMessage: string;
}

export function calculateQuote(selectedIds: ServiceModId[]): QuoteSummary {
  const uniqueIds = Array.from(new Set(selectedIds));
  const items = uniqueIds
    .map((id) => SERVICES_CATALOG.find((s) => s.id === id))
    .filter((s): s is ServiceOption => Boolean(s));

  const count = items.length;
  const rawTotal = items.reduce((acc, item) => acc + item.price, 0);

  if (count === 0) {
    return {
      items,
      count: 0,
      rawTotal: 0,
      finalTotal: 0,
      savings: 0,
      capApplied: 'none',
      capMessage: 'Selecciona cambios para calcular tu total.',
    };
  }

  if (count === 2) {
    const finalTotal = Math.min(rawTotal, 20);
    const savings = Math.max(0, rawTotal - finalTotal);
    return {
      items,
      count,
      rawTotal,
      finalTotal,
      savings,
      capApplied: savings > 0 ? 'cap20' : 'none',
      capMessage:
        savings > 0
          ? `Descuento combo aplicado (-S/${savings}): pagas tope de S/20.`
          : 'Combo 2 cambios: descuento automático desde S/21 (tope S/20).',
    };
  }

  if (count === 3) {
    const finalTotal = Math.min(rawTotal, 27);
    const savings = Math.max(0, rawTotal - finalTotal);
    return {
      items,
      count,
      rawTotal,
      finalTotal,
      savings,
      capApplied: savings > 0 ? 'cap27' : 'none',
      capMessage:
        savings > 0
          ? `Descuento combo aplicado (-S/${savings}): pagas tope de S/27.`
          : 'Combo 3 cambios (tope máximo S/27).',
    };
  }

  if (count >= 4) {
    const finalTotal = Math.min(rawTotal, 30);
    const savings = Math.max(0, rawTotal - finalTotal);
    return {
      items,
      count,
      rawTotal,
      finalTotal,
      savings,
      capApplied: savings > 0 ? 'cap30' : 'none',
      capMessage:
        savings > 0
          ? `Descuento combo aplicado (-S/${savings}): pagas tope de S/30.`
          : 'Combo 4+ cambios (tope máximo S/30).',
    };
  }

  return {
    items,
    count: 1,
    rawTotal,
    finalTotal: rawTotal,
    savings: 0,
    capApplied: 'none',
    capMessage: 'Agrega 1 cambio más para activar descuento por combo (máx. S/20).',
  };
}

export const WHY_RESTYLE = [
  {
    index: '01',
    title: 'Co-creación real',
    text: 'Eliges corte, parche, bolsillo, estampado o bordado, o subes tu foto referencial para construir tu modelo.',
  },
  {
    index: '02',
    title: 'Confianza antes de cortar',
    text: 'Recibes un boceto digital previo, ves las muestras de acabados y cuentas con ajuste gratuito.',
  },
  {
    index: '03',
    title: 'Precios claros con tope',
    text: 'Cada intervención va desde S/9 a S/16; 2 cambios topan en S/20, 3 en S/27 y más de 3 en S/30.',
  },
  {
    index: '04',
    title: 'Cero desperdicio textil',
    text: 'Extendemos la vida útil de tus polos favoritos y convertimos los retazos del corte en accesorios útiles.',
  },
];

export const PROCESS_STEPS = [
  {
    step: 'Paso 01',
    title: 'Eliges cambios y subes tu referencia',
    description:
      'Marca las transformaciones en el cotizador y adjunta una foto referencial del estilo que imaginas junto con tus notas.',
  },
  {
    step: 'Paso 02',
    title: 'Aprobamos el boceto y precio cerrado',
    description:
      'En menos de 24 horas recibes el boceto visual alineado sobre tu polo y la confirmación del monto final con tope.',
  },
  {
    step: 'Paso 03',
    title: 'Transformación en 5 días hábiles',
    description:
      'Trabajamos tu prenda en taller con costuras reforzadas, te entregamos los retazos aprovechados y garantizamos ajuste gratuito.',
  },
];

export const CUSTOMER_STORIES: CustomerStory[] = [
  {
    id: 'story-valeria',
    name: 'Valeria Mendoza',
    context: 'Miraflores · Transformó un polo XL olvidado',
    quote:
      'Subí una foto referencial de un polo boxy con bolsillo denim. Me enviaron el boceto el mismo día, pagué S/27 con el tope de 3 cambios y llegó en 5 días impecable.',
    garmentLabel: 'Polo Algodón Crudo → Boxy Índigo',
    beforeSummary: 'Polo XL básico demasiado largo que no usaba hace un año.',
    afterSummary: 'Corte boxy -8 cm, bolsillo denim índigo y cuello ringer.',
    baseId: 'crudo',
    detailColor: 'indigo',
    modIds: ['corte', 'bolsillo', 'cuello'],
  },
  {
    id: 'story-mateo',
    name: 'Mateo Paredes',
    context: 'Barranco · Polo carbón con cuello cedido',
    quote:
      'Tenía un polo negro de algodón grueso con el cuello vencido. Le renovaron el rib en mostaza y sumaron un estampado central por solo S/20.',
    garmentLabel: 'Polo Carbón Vintage → Gráfico Mostaza',
    beforeSummary: 'Cuello estirado y frente liso con desgaste leve.',
    afterSummary: 'Cuello ringer contrastado + serigrafía artesanal central.',
    baseId: 'carbon',
    detailColor: 'mostaza',
    modIds: ['estampado', 'cuello'],
  },
  {
    id: 'story-camila',
    name: 'Camila Huamán',
    context: 'San Borja · Diseño botánico + accesorio',
    quote:
      'Ver el antes y después alineado me dio seguridad antes de cortar. Con el recorte de la basta me hicieron un scrunchie idéntico que uso todos los días.',
    garmentLabel: 'Polo Salvia → Crop Botánico + Retazos',
    beforeSummary: 'Polo verde clásico de corte recto sin detalles.',
    afterSummary: 'Corte crop limpio, bordado botánico y scrunchie a juego.',
    baseId: 'salvia',
    detailColor: 'oliva',
    modIds: ['corte', 'bordado', 'retazos'],
  },
  {
    id: 'story-diego',
    name: 'Diego Santillán',
    context: 'Surco · Pack completo de 4 cambios',
    quote:
      'Quería probar un look terracota distinto sin comprar ropa nueva. Sumé corte, lavado mineral, bolsillo y bordado; por más de 3 cambios solo pagué el tope de S/30.',
    garmentLabel: 'Polo Crudo → Edición Terracota 4 cambios',
    beforeSummary: 'Polo blanco básico con una mancha pequeña en la basta.',
    afterSummary: 'Corte boxy, teñido terracota suave, bolsillo y bordado.',
    baseId: 'crudo',
    detailColor: 'terracota',
    modIds: ['corte', 'tenido', 'bolsillo', 'bordado'],
  },
];

export const FAQS = [
  {
    q: '¿Qué tipo de polos puedo enviar a transformar?',
    a: 'Aceptamos polos de algodón 100%, algodón pima, jersey o mezcla algodón-poliéster en buen estado estructural (sin huecos irreparables en zonas críticas, aunque pequeñas manchas o cuellos cedidos sí podemos cubrirlos o renovarlos).',
  },
  {
    q: '¿Cómo funciona exactamente el tope de S/20, S/27 y S/30?',
    a: 'Cada cambio individual cuesta entre S/9 y S/16. Si eliges 2 cambios, nunca pagas más de S/20 en total. Si eliges 3 cambios, el tope es S/27. Y si eliges más de 3 cambios (4 o más), el total máximo es S/30.',
  },
  {
    q: '¿Qué pasa si mi polo no queda igual al boceto aprobado?',
    a: 'Cuentas con nuestra garantía de ajuste gratuito: revisamos el detalle contigo y realizamos la corrección sin costo adicional antes o después de la entrega.',
  },
  {
    q: '¿Para qué sirve subir una foto referencial?',
    a: 'Nos permite entender exactamente la caída, el ancho del corte boxy, el estilo de bolsillo o la estética del bordado que buscas. Así el boceto previo que diseñamos acierta desde el primer envío.',
  },
  {
    q: '¿Cuándo y cómo se realiza el pago?',
    a: 'Recibir el boceto previo es gratis. Una vez que lo apruebas, puedes pagar el 50% para iniciar en taller (y el 50% restante al recibir tu polo) o el 100% mediante Yape, Plin, transferencia bancaria o tarjeta.',
  },
];

export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethodInfo> = {
  yape: {
    id: 'yape',
    name: 'Yape',
    shortName: 'Yape',
    timing: 'Confirmación inmediata',
    feeNote: '0% comisión',
    instructionTitle: 'Pago directo con Yape',
    instructionDetail:
      'Escanea nuestro QR o yapea al +51 987 654 321 (Restyle Estudio) solo después de aprobar tu boceto previo.',
    copyLabel: 'Copiar número Yape',
    copyValue: '987654321',
  },
  plin: {
    id: 'plin',
    name: 'Plin',
    shortName: 'Plin',
    timing: 'Confirmación inmediata',
    feeNote: '0% comisión',
    instructionTitle: 'Pago directo con Plin (BBVA, Interbank, Scotiabank)',
    instructionDetail:
      'Envía al +51 987 654 321 (Restyle Estudio) cuando apruebes el boceto y adjunta tu constancia.',
    copyLabel: 'Copiar número Plin',
    copyValue: '987654321',
  },
  transferencia: {
    id: 'transferencia',
    name: 'Transferencia bancaria',
    shortName: 'Transferencia',
    timing: 'BCP / Interbank / CCI',
    feeNote: '0% comisión',
    instructionTitle: 'Transferencia interbancaria (CCI)',
    instructionDetail:
      'Cuenta Soles BCP 193-4829104-0-18 · CCI 00219300482910401815 a nombre de Restyle Estudio.',
    copyLabel: 'Copiar CCI',
    copyValue: '00219300482910401815',
  },
  tarjeta: {
    id: 'tarjeta',
    name: 'Tarjeta de débito o crédito',
    shortName: 'Tarjeta',
    timing: 'Visa / Mastercard / Amex',
    feeNote: 'Sin recargo',
    instructionTitle: 'Enlace de pago seguro con tarjeta',
    instructionDetail:
      'Al confirmar tu boceto te enviamos un link de pago cifrado para abonar con débito o crédito sin recargos.',
  },
};

function makeSvgRef(bg: string, accent: string, title: string, lines: string[]): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="${bg}"/>
    <rect x="24" y="24" width="352" height="252" fill="#ffffff" stroke="#e2ddd4" stroke-width="2" rx="12"/>
    <path d="M135 72 L170 58 Q200 76 230 58 L265 72 L292 106 L264 126 L250 108 L250 202 L150 202 L150 108 L136 126 L108 106 Z" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="208" y="106" width="28" height="32" rx="3" fill="${accent}" fill-opacity="0.35" stroke="${accent}" stroke-width="2" stroke-dasharray="3 2"/>
    <line x1="142" y1="178" x2="258" y2="178" stroke="${accent}" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="200" y="236" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#18181b">${title}</text>
    <text x="200" y="256" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#52525b">${lines.join(' · ')}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const REFERENCE_PRESETS: ReferencePreset[] = [
  {
    id: 'ref-boxy-street',
    label: 'Ref. Corte Boxy + Bolsillo',
    note: 'Corte recto por encima de la cadera y bolsillo lateral con pespunte visible.',
    dataUrl: makeSvgRef('#F4F1EA', '#1E40AF', 'Referencia Boxy Urbano', ['Corte -8 cm', 'Bolsillo denim']),
  },
  {
    id: 'ref-terracota',
    label: 'Ref. Terracota + Bordado',
    note: 'Detalles en tono terracota cálido con bordado lineal en el pecho.',
    dataUrl: makeSvgRef('#F8EFE8', '#B45309', 'Referencia Terracota', ['Tono cálido', 'Bordado pecho']),
  },
  {
    id: 'ref-ringer',
    label: 'Ref. Cuello Ringer + Parche',
    note: 'Cuello y mangas con ribete contrastante más parche inferior.',
    dataUrl: makeSvgRef('#F1F0EE', '#881337', 'Referencia Ringer Borgoña', ['Cuello rib', 'Parche frontal']),
  },
];
