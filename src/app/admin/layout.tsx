import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./admin.css";
export const metadata: Metadata = {
  title: "Panel del estudio | Jaguar Society Studio",
  alternates: { canonical: null },
  description: "Acceso privado del equipo de Jaguar Society Studio.",
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
