"use client";
import Link from "next/link";
export default function ErrorPage({
  retry,
  reset,
}: {
  retry?: () => void;
  reset: () => void;
}) {
  return (
    <main className="site-fallback">
      <p>JAGUAR SOCIETY STUDIO</p>
      <h1>No pudimos cargar esta página.</h1>
      <p>
        Inténtalo de nuevo. Si estabas confirmando una cita, consulta con el
        estudio antes de repetirla.
      </p>
      <button onClick={retry || reset}>Volver a intentar</button>
      <Link href="/#contacto">Contactar al estudio</Link>
    </main>
  );
}
