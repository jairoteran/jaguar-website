export const services = [
  {
    id: "corte",
    name: "Corte de autor",
    description:
      "Un corte que entiende tu estilo. Diagnóstico, corte y acabado con atención a cada detalle.",
    duration: 45,
    price: 18,
    image: "/images/cut.jpg",
    tag: "TU ESTILO, TU FIRMA",
  },
  {
    id: "barba",
    name: "Ritual de barba",
    description:
      "Perfilado preciso, toalla caliente y cuidado para una barba con carácter.",
    duration: 30,
    price: 12,
    image: "/images/hero.jpg",
    tag: "EL DETALLE LO CAMBIA TODO",
  },
  {
    id: "completo",
    name: "La experiencia Jaguar",
    description:
      "Corte y barba en un mismo ritual. Una pausa para renovar tu imagen.",
    duration: 75,
    price: 28,
    image: "/images/cut.jpg",
    tag: "EL RITUAL COMPLETO",
  },
];
export const professionals = [
  {
    id: "profesional-1",
    name: "Profesional Jaguar 01",
    specialty: "Corte & styling",
  },
  {
    id: "profesional-2",
    name: "Profesional Jaguar 02",
    specialty: "Barba & precisión",
  },
];
export const business = {
  address:
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || "Dirección por confirmar",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  mapQuery: process.env.NEXT_PUBLIC_MAP_QUERY || "",
  hours: "Lunes a sábado · 10:00–19:00",
};
