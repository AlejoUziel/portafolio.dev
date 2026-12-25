// Tipos de proyecto que se muestran en la sección #precios y en el
// formulario. `price` es el precio "desde" en lempiras; sin precio se
// muestra `priceLabel` (por ejemplo, "A cotizar").

export type ProjectType = {
  id: string;
  name: string;
  /** Para quién es, en una línea. */
  audience: string;
  price?: number;
  priceLabel?: string;
  /** Etiqueta pequeña arriba del precio. Por defecto "desde" o "precio". */
  priceNote?: string;
  featured?: boolean;
  features: string[];
  /** Proyecto real que sirve de ejemplo. */
  example?: { name: string; url: string };
  /** Enlace a un artículo relacionado. */
  more?: { label: string; href: string };
  cta: string;
};

export const projectTypes: ProjectType[] = [
  {
    id: "sitio",
    name: "Sitio para tu negocio",
    audience: "Restaurantes, clínicas, tiendas y profesionales",
    price: 16000,
    features: [
      "Diseño a tu medida, pensado para celular",
      "Botón de WhatsApp y formulario de contacto",
      "Google Maps y SEO para aparecer en Google",
      "Rápido, seguro y con tu propio dominio",
    ],
    example: { name: "Ocean Code", url: "https://oceancoderoatan.com/" },
    cta: "Cotizar mi sitio",
  },
  {
    id: "reservas",
    name: "Reservas y tienda en línea",
    audience: "Tours, hoteles, restaurantes y tiendas",
    price: 30000,
    featured: true,
    features: [
      "Reservaciones o ventas las 24 horas",
      "Panel para administrar precios y fotos",
      "SEO avanzado y analítica",
      "Capacitación y 12 meses de soporte",
    ],
    example: {
      name: "Roatán Paradise Adventures",
      url: "https://roatanparadiseadventures.com/",
    },
    cta: "Cotizar mi proyecto",
  },
  {
    id: "software",
    name: "Software a la medida",
    audience: "Negocios que ya no caben en una hoja de Excel",
    priceLabel: "A cotizar",
    features: [
      "Inventario, clientes, reservaciones o reportes",
      "Hecho para la forma en que trabaja tu negocio",
      "Acceso desde la computadora o el celular",
      "Capacitación para tu equipo",
    ],
    cta: "Contarte mi idea",
  },
  {
    id: "automatizaciones",
    name: "Automatizaciones",
    audience: "Para dejar de hacer a mano lo mismo cada día",
    priceLabel: "A cotizar",
    features: [
      "Confirmaciones y recordatorios automáticos",
      "Seguimiento de clientes y reportes",
      "Conecto WhatsApp, correo y tus herramientas",
    ],
    cta: "Automatizar mi negocio",
  },
  {
    id: "revision",
    name: "Revisión y rediseño",
    audience: "Ya tienes sitio, pero no te trae clientes",
    priceNote: "revisión",
    priceLabel: "Sin compromiso",
    features: [
      "Reviso velocidad, seguridad y SEO",
      "Te digo qué arreglar primero, en palabras claras",
      "Lo mejoro sin empezar de cero, si se puede",
    ],
    more: {
      label: "¿Tu sitio tiene alguno de estos problemas?",
      href: "/posts/tu-sitio-web-necesita-una-revision/",
    },
    cta: "Revisar mi sitio",
  },
];

/** Oferta de la tarjeta para rascar. Con `active: false` desaparece del sitio. */
export const offer = {
  active: true,
  percent: 20,
  code: "UZIEL20",
  /** Tipos de proyecto (id) en los que aplica. */
  appliesTo: ["sitio", "reservas"],
};

export const hasOffer = (p: ProjectType) =>
  offer.active && offer.appliesTo.includes(p.id);

export const offerPrice = (n: number) =>
  Math.round(n * (1 - offer.percent / 100));

export const formatPrice = (n: number) => `L ${n.toLocaleString("en-US")}`;
