import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { AdminBrand } from "@/components/admin-brand";
import { AdminSubmit } from "@/components/admin-submit";
import { login } from "../actions";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const ready = !!process.env.DATABASE_URL && !!process.env.SESSION_SECRET;
  return (
    <main className="admin-login-shell">
      <section className="admin-login-brand">
        <AdminBrand light />
        <div className="login-symbol">
          <Image
            src="/brand/original-15.png"
            alt="Símbolo del jaguar"
            width={3000}
            height={3000}
            unoptimized
          />
        </div>
        <div>
          <p className="dash-kicker">EL OTRO LADO DEL ESTUDIO</p>
          <h1>
            El detalle también
            <br />
            se gestiona.
          </h1>
          <p>Agenda. Clientes. Society.</p>
        </div>
        <span>JAGUAR SOCIETY STUDIO</span>
      </section>
      <section className="admin-login-form">
        <div>
          <p className="dash-kicker">ADMINISTRACIÓN</p>
          <h2>Bienvenido al estudio.</h2>
          <p>Tu agenda y tus clientes, en un solo lugar.</p>
          <form action={login}>
            <label>
              Usuario
              <input
                name="username"
                autoComplete="username"
                required
                maxLength={100}
              />
            </label>
            <label>
              Contraseña
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={200}
              />
            </label>
            <AdminSubmit disabled={!ready} />
          </form>
          {error && (
            <p className="login-notice" role="alert">
              {error === "setup"
                ? "El acceso necesita una base de datos y una sesión configuradas."
                : "No se pudo iniciar sesión. Revisa tus credenciales o inténtalo más tarde."}
            </p>
          )}
          {!ready && !error && (
            <p className="login-notice">
              El acceso estará disponible al configurar la base de datos y las
              credenciales del estudio.
            </p>
          )}
          {(process.env.NODE_ENV !== "production" ||
            process.env.ADMIN_PREVIEW_ENABLED === "true") && (
            <Link className="login-preview-link" href="/admin/preview">
              Explorar panel de ejemplo <span>↗</span>
            </Link>
          )}
          <Link className="login-public-link" href="/">
            ← Ir a la página de Jaguar
          </Link>
        </div>
      </section>
    </main>
  );
}
