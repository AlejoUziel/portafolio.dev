// Fecha corta en español de Honduras: "21 oct 2026".
const fmt = new Intl.DateTimeFormat("es-HN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "America/Tegucigalpa",
});

export const formatPostDate = (date: Date) =>
  fmt.format(date).replace(/\./g, "");
