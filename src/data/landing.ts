// Contenido del home (rediseño). Proyectos y precios vienen de
// `projects.ts` y `pricing.ts` para no duplicar datos.

export const landing = {
  name: "Uziel",
  fullName: "Uziel Garcia",
  title: "Uziel | Desarrollador web en Roatán, Honduras",
  description:
    "Desarrollador web en Roatán, Honduras. Sitios web, software a la medida y automatizaciones que convierten visitantes en clientes. Cotiza sin compromiso.",
  location: "Roatán / Islas de la Bahía / HN",
  coords: "16.32°N — 86.53°W",
  ogImage: "og-home.png",
};

export const contact = {
  email: "uzielalejandro777@gmail.com",
  phone: "+504 8893-5250",
  phoneHref: "tel:+50488935250",
  whatsapp: "https://wa.me/50488935250",
  github: "https://github.com/AlejoUziel",
  linkedin: "https://www.linkedin.com/in/uziel-garcia-322832252/",
  // Clave de Web3Forms (https://web3forms.com): se pide gratis con tu correo
  // y es pública, se puede dejar aquí. Sin clave, el botón abre WhatsApp.
  formKey: "cbfc272a-0653-4ed2-98ca-0dfa2d75420a",
};

export const heroWords = ["CONVIERTEN", "RESERVAN", "VENDEN", "ENAMORAN"];

export const services = [
  {
    title: "Presencia local, alcance global",
    text: "Entiendo el mercado de Honduras y las Islas de la Bahía. Diseño sitios que hablan a tus clientes, locales o extranjeros, y que aparecen en Google.",
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  },
  {
    title: "Sitios que venden",
    text: "Tiendas en línea, reservaciones, citas y cotizaciones: tu negocio recibe clientes 24/7, sea cual sea tu sector.",
    icon: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h12L22 7H6"/>',
  },
  {
    title: "Software a la medida",
    text: "Sistemas hechos para la forma en que trabaja tu negocio: reservaciones, inventario, clientes y lo que tu operación necesite.",
    icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="m8 10-2 2 2 2M16 10l2 2-2 2M13 9l-2 6M8 21h8"/>',
  },
  {
    title: "Automatizaciones",
    text: "Conecto tus herramientas para que las tareas repetitivas se hagan solas: confirmaciones, recordatorios, reportes y seguimiento.",
    icon: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/><path d="m9 12 2 2 4-4"/>',
  },
];

/** Colores de relleno al pasar el mouse sobre cada proyecto (en orden). */
export const projectColors = ["#3a5bff", "#d4ff3a", "#ff5b1f", "#ff7ad9"];
