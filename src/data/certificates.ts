import type { ImageMetadata } from "astro";
import ciscoImg from "@/assets/certs/cisco-ciberseguridad.png";
import ahrefsImg from "@/assets/certs/ahrefs-academy.svg";

export type Certificate = {
  image: ImageMetadata;
  /** Fondo de la insignia, para las que vienen sin fondo propio. */
  background?: string;
  title: string;
  issuer: string;
  date: string;
  /** Página oficial donde cualquiera puede comprobarlo. */
  url: string;
};

export const certificates: Certificate[] = [
  {
    title: "Introducción a la ciberseguridad",
    issuer: "Cisco Networking Academy",
    date: "2026",
    image: ciscoImg,
    url: "https://www.credly.com/badges/54bb8a00-254c-46f6-ae1d-035c5b1f3111",
  },
  {
    // Vence el 6 de diciembre de 2027: renovarlo o quitarlo de la lista.
    title: "Plataforma de marketing de Ahrefs",
    issuer: "Ahrefs Academy",
    date: "2026",
    image: ahrefsImg,
    background: "#3a5bff",
    url: "https://ahrefs.com/academy/certificate/02bcb13d4ca34273b75dda4756a9ef11",
  },
];
