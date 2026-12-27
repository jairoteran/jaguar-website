import { writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
const [domain, email] = process.argv.slice(2);
if (
  !domain ||
  !/^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(
    domain,
  ) ||
  !email ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
) {
  console.error(
    "Uso: node scripts/configure-vps.mjs tu-dominio.com correo@tu-dominio.com",
  );
  process.exit(1);
}
const password = randomBytes(32).toString("hex");
const appPassword = randomBytes(32).toString("hex");
const contents = `SITE_DOMAIN=${domain.toLowerCase()}
ACME_EMAIL=${email}
APP_ORIGIN=https://${domain.toLowerCase()}
POSTGRES_USER=jaguar_owner
POSTGRES_DB=jaguar
POSTGRES_PASSWORD=${password}
APP_DB_PASSWORD=${appPassword}
DATABASE_URL=postgresql://jaguar_app:${appPassword}@db:5432/jaguar?schema=public&connection_limit=10&connect_timeout=5&pool_timeout=5
MIGRATION_DATABASE_URL=postgresql://jaguar_owner:${password}@db:5432/jaguar?schema=public
SESSION_SECRET=${randomBytes(48).toString("hex")}
TRUST_PROXY=true
# Medicloud tiene prioridad sobre la agenda local. Usar primero la clave de prueba.
MEDICLOUD_API_KEY=
BOOKINGS_ENABLED=false
BOOKING_CONFIGURATION_READY=false
ADMIN_PREVIEW_ENABLED=false
NEXT_PUBLIC_GA_ID=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
`;
try {
  writeFileSync(".env.vps", contents, { flag: "wx", mode: 0o600 });
  console.log("Creado .env.vps con secretos aleatorios. No lo subas a GitHub.");
} catch (error) {
  console.error(
    error.code === "EEXIST"
      ? ".env.vps ya existe; no se sobrescribió."
      : "No se pudo crear .env.vps.",
  );
  process.exitCode = 1;
}
