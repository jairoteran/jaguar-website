/** Commercial offer supplied by the studio, December 2026. No billing logic. */
export const membershipSharedBenefits = [
  "Uso prioritario de espacios recreativos y PlayStation",
  "Bebidas",
  "Preparación de hookah / shisha",
];

export const memberships = [
  {
    id: "essential-1",
    name: "Jaguar Essential 1",
    price: 17.99,
    allowance: "2 cortes Jaguar al mes",
    availability: "Tu rutina de cuidado, dos veces al mes.",
    highlights: ["Reserva prioritaria", "5% de descuento en productos y ropa"],
    benefits: ["Beneficio de cumpleaños"],
  },
  {
    id: "essential-2",
    name: "Jaguar Essential 2",
    price: 25,
    allowance: "3 cortes Jaguar al mes",
    availability: "Más visitas para mantener tu estilo.",
    highlights: ["Reserva prioritaria", "5% de descuento en productos y ropa"],
    benefits: ["Beneficios de cumpleaños"],
  },
  {
    id: "signature",
    name: "Jaguar Signature",
    price: 30,
    allowance: "2 cortes Signature al mes",
    availability: "Corte, barba y cejas en cada visita.",
    highlights: ["Reserva prioritaria", "5% de descuento en productos y ropa"],
    benefits: ["Beneficios de cumpleaños"],
  },
  {
    id: "essential-vip",
    name: "Jaguar Essential VIP",
    price: 34,
    allowance: "2 cortes VIP al mes",
    availability: "El ritual VIP, dos veces al mes.",
    highlights: ["Reserva prioritaria", "10% de descuento en productos y ropa"],
    benefits: [
      "Corte de 45 minutos con asesoría de imagen",
      "Diseño de corte, barba y cejas",
      "Limpieza facial y bebida premium",
      "Beneficios de cumpleaños",
    ],
  },
  {
    id: "black",
    name: "Jaguar Black",
    price: 30,
    allowance: "Cortes Jaguar ilimitados",
    availability: "De lunes a jueves.",
    highlights: ["Reserva prioritaria", "Bebida premium"],
    benefits: [
      "10% de descuento en productos",
      "10% de descuento en merchandising",
      "Beneficios de cumpleaños",
      "Invitación a eventos",
    ],
  },
  {
    id: "society",
    name: "Jaguar Society",
    price: 68,
    allowance: "Cortes VIP ilimitados",
    availability: "De lunes a sábado.",
    highlights: ["Prioridad máxima en reservas", "Asesoría de imagen"],
    benefits: [
      "15% de descuento en productos",
      "15% de descuento en merchandising",
      "Acceso anticipado a colecciones",
      "Invitaciones a eventos",
      "Regalo de cumpleaños",
      "10% de descuento en servicios de Balam",
      "Limpieza facial premium",
    ],
  },
];

export function membershipPrice(price: number) {
  return `$${new Intl.NumberFormat("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price)}`;
}
