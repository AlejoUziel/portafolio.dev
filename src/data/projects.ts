import type { ImageMetadata } from "astro";
import paradiseImg from "@/assets/projects/roatan-paradise-adventures.png";
import oceanCodeImg from "@/assets/projects/ocean-code.png";
import familyToursImg from "@/assets/projects/roatan-family-tours.png";
import platiaImg from "@/assets/projects/platia.png";

export type Project = {
  image: ImageMetadata;
  title: string;
  description: string;
  url?: string;
  tags: string[];
};

export const projects: Project[] = [
  {
    title: "Platia",
    image: platiaImg,
    description:
      "Sistema para restaurantes en Honduras: pedidos en tablet, pantalla de cocina, cobro y factura SAR, aun sin internet. Página de venta con animaciones.",
    url: "/platia/",
    tags: ["SaaS", "Restaurantes", "Animación"],
  },
  {
    title: "Roatán Paradise Adventures",
    image: paradiseImg,
    description:
      "Sitio para tour operator con excursiones de snorkel, ATV, canopy y cabalgatas, con precios y reservación en línea.",
    url: "https://roatanparadiseadventures.com/",
    tags: ["Turismo", "Reservaciones", "SEO"],
  },
  {
    title: "Ocean Code",
    image: oceanCodeImg,
    description:
      "Sitio para empresa de software en Roatán: sistemas a la medida, tiendas en línea y apps como Manage X y Platia, con cotización y llamada por WhatsApp.",
    url: "https://oceancoderoatan.com/",
    tags: ["Software", "Portafolio", "SEO"],
  },
  {
    title: "Roatán Family Tours",
    image: familyToursImg,
    url: "https://www.roatanfamilytours.com/",
    description:
      "Plataforma de experiencias familiares con un diseño que genera confianza y convierte visitantes en clientes.",
    tags: ["Turismo", "Conversión", "Diseño"],
  },
];
