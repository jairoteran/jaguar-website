import Link from "next/link";
export default function NotFound() {
  return (
    <main className="site-fallback">
      <p>JAGUAR / 404</p>
      <h1>Este camino no existe.</h1>
      <p>La página que buscas cambió de lugar o ya no está disponible.</p>
      <Link href="/#inicio">Ir al inicio ↗</Link>
      <Link href="/#contacto">Contactar al estudio</Link>
    </main>
  );
}
