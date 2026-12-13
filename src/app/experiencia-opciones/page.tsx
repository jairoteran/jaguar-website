import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperienceOptions } from "./options-client";

export const metadata: Metadata = {
  title: "Jaguar | Pruebas de animación",
  robots: { index: false, follow: false },
};

export default function ExperienceOptionsPage() {
  // Local design review only; this page is unavailable in a production build.
  if (process.env.NODE_ENV !== "development") notFound();
  return <ExperienceOptions />;
}
