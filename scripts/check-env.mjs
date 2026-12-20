import { pathToFileURL } from "node:url";
export function productionErrors(env) {
  const errors = [];
  const secret = env.SESSION_SECRET || "";
  if (secret.length < 32 || /replace|changeme|example/i.test(secret))
    errors.push(
      "SESSION_SECRET debe ser aleatorio y tener al menos 32 caracteres.",
    );
  try {
    const url = new URL(env.APP_ORIGIN || "");
    if (
      url.protocol !== "https:" ||
      url.origin !== env.APP_ORIGIN ||
      url.username ||
      url.password
    )
      throw new Error();
  } catch {
    errors.push(
      "APP_ORIGIN debe ser el origen HTTPS público, sin ruta ni barra final.",
    );
  }
  try {
    const url = new URL(env.DATABASE_URL || "");
    if (
      !["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.hostname ||
      !url.password ||
      /^(password|changeme|replace.*)$/i.test(decodeURIComponent(url.password))
    )
      throw new Error();
  } catch {
    errors.push(
      "DATABASE_URL debe apuntar a PostgreSQL con credenciales reales.",
    );
  }
  for (const name of [
    "BOOKINGS_ENABLED",
    "BOOKING_CONFIGURATION_READY",
    "TRUST_PROXY",
    "ADMIN_PREVIEW_ENABLED",
  ])
    if (env[name] && !["true", "false"].includes(env[name]))
      errors.push(`${name} debe ser true o false.`);
  if (env.NEXT_PUBLIC_GA_ID && !/^G-[A-Z0-9]+$/.test(env.NEXT_PUBLIC_GA_ID))
    errors.push(
      "NEXT_PUBLIC_GA_ID debe ser un identificador GA4 válido o quedar vacío.",
    );
  if (env.BOOKINGS_ENABLED === "true") {
    if (env.BOOKING_CONFIGURATION_READY !== "true")
      errors.push(
        "Completa la configuración y los avisos antes de habilitar reservas.",
      );
    if (
      !env.SMTP_HOST ||
      !env.SMTP_FROM ||
      !env.SMTP_USER ||
      !env.SMTP_PASSWORD ||
      !["465", "587"].includes(env.SMTP_PORT)
    )
      errors.push(
        "Las reservas requieren SMTP verificado en puerto 465 o 587.",
      );
  }
  return errors;
}
export function assertProductionEnv(env = process.env) {
  const errors = productionErrors(env);
  if (errors.length) throw new Error(errors.join("\n"));
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    assertProductionEnv();
    console.log("Configuración técnica de producción válida.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
