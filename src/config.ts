// ⚙️ CONFIGURACIÓN GENERAL — cambia aquí el nombre, dominio, AdSense y redes
export const SITE = {
  name: 'Al Final de Mes',
  tagline: 'Pensiones, paro, Hacienda y luz: lo que afecta a tu bolsillo, explicado claro',
  url: 'https://alfinaldemes.com', // también en astro.config.mjs
  lang: 'es',
  locale: 'es_ES',
  email: 'contacto@alfinaldemes.com',
  // Autor que firma los artículos (página /autor/)
  // Firma de los artículos. «Marcos León» es el nombre de firma del editor (el titular legal está en el aviso legal).
  author: {
    name: 'Marcos León',
    slug: 'marcos-leon',
    bio: 'Marcos León escribe y revisa Al Final de Mes. Explica pensiones, paro, impuestos, vivienda y facturas con el dato oficial delante: cada artículo enlaza al BOE, la Seguridad Social, el SEPE, la Agencia Tributaria o el INE, y las calculadoras usan los parámetros de 2026.',
    temas: 'Pensiones, paro, Hacienda, vivienda y luz',
  },
  // Datos legales del titular (aviso legal y privacidad)
  ownerName: 'Marcos Fernández León',
  ownerNif: '48158108H', // si lo dejas vacío, no se muestra
  // AdSense: se puede usar la misma cuenta de Zona Leonida añadiendo este sitio en AdSense.
  // Déjalo vacío hasta que Google apruebe el sitio nuevo.
  adsenseClient: 'ca-pub-2093028838178784',
  // Contador de visitas GoatCounter (gratis, sin cookies). Es el nombre de tu cuenta en goatcounter.com.
  // Déjalo vacío para desactivarlo.
  goatcounterCode: 'alfinaldemes',
  // Redes sociales (deja vacío lo que aún no exista)
  // youtube, tiktok e instagram: el identificador sin la @ (por ejemplo 'alfinaldemes')
  social: { telegram: '', whatsapp: '', facebook: '', x: '', youtube: 'alfinaldemes', tiktok: '', instagram: '' },
  // Webs hermanas, para enlazarlas en el pie
  hermanas: [{ nombre: 'Dinero en Claro', url: 'https://dineroenclaro.com/', texto: 'ahorro e inversión explicados con datos oficiales: depósitos, Letras del Tesoro, fondos, bolsa y planes de pensiones' }],
};

// Perfiles de la marca en redes, para el marcado «sameAs»: así Google y los buscadores con IA saben que la web
// y estas cuentas son la misma marca. Se rellena solo con lo que haya en SITE.social.
const _s = SITE.social as Record<string, string | undefined>;
export const SAME_AS: string[] = [
  _s.x && `https://x.com/${_s.x}`,
  _s.instagram && `https://www.instagram.com/${_s.instagram}/`,
  _s.tiktok && `https://www.tiktok.com/@${_s.tiktok}`,
  _s.youtube && `https://www.youtube.com/@${_s.youtube}`,
  _s.telegram && `https://t.me/${_s.telegram}`,
  _s.facebook && `https://www.facebook.com/${_s.facebook}`,
].filter(Boolean) as string[];
export const ORG_ID = `${SITE.url}/#organizacion`;


// Secciones. Las que tienen `abierta: false` todavía no salen en el menú.
export const CATEGORIES = {
  luz: {
    label: 'Luz y carburantes',
    titulo: 'Precio de la luz, el gas y los carburantes',
    // Si una sección tiene `menu`, en la cabecera sale como desplegable con estos enlaces
    menu: [
      { href: '/luz/', label: 'Precio de la luz', rutas: ['/luz/'] },
      { href: '/luz/cuanto-cuesta-cada-electrodomestico/', label: 'Coste de cada electrodoméstico', rutas: ['/luz/cuanto-cuesta-cada-electrodomestico/'] },
      { href: '/gasolina/', label: 'Gasolina y diésel', rutas: ['/gasolina/'] },
    ],
    desc: 'El precio de la luz de hoy y de mañana por horas, y las noticias sobre la factura eléctrica, el gas, el butano, la gasolina y el bono social.',
  },
  pensiones: {
    label: 'Pensiones',
    titulo: 'Pensiones',
    desc: 'Subidas de las pensiones, fechas de cobro, pagas extra, jubilación y requisitos, explicados con los datos oficiales de la Seguridad Social.',
  },
  paro: {
    label: 'Empleo y paro',
    titulo: 'Empleo, paro y ayudas',
    desc: 'Salario mínimo, nóminas, prestación por desempleo, subsidios del SEPE, ingreso mínimo vital y ayudas públicas: requisitos, cuantías y cómo pedirlas.',
  },
  vivienda: {
    label: 'Vivienda',
    titulo: 'Vivienda, alquiler e hipotecas',
    desc: 'Alquiler, prórrogas y subidas de renta, ayudas a la vivienda, hipotecas y euríbor: lo que cambia para inquilinos, propietarios y compradores.',
  },
  hacienda: {
    label: 'Hacienda',
    titulo: 'Hacienda, renta e impuestos',
    desc: 'Declaración de la renta, IRPF, IVA, deducciones, plazos y avisos de la Agencia Tributaria explicados para que no se te escape nada.',
  },
  oposiciones: {
    label: 'Oposiciones',
    titulo: 'Oposiciones y empleo público',
    desc: 'Plazas de la oferta de empleo público, sueldos de los funcionarios por grupo, requisitos para opositar y fechas de las convocatorias, con datos del BOE.',
  },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
