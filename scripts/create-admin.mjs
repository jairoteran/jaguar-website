import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";
const db = new PrismaClient();
try {
  const username = process.env.ADMIN_USERNAME || "";
  const password = process.env.ADMIN_PASSWORD || "";
  if (
    !username ||
    username.length > 100 ||
    password.length < 16 ||
    password.length > 200 ||
    /replace|changeme/i.test(password)
  )
    throw new Error(
      "Define ADMIN_USERNAME y una ADMIN_PASSWORD nueva de al menos 16 caracteres.",
    );
  if (await db.admin.findUnique({ where: { username } }))
    throw new Error(
      "El administrador ya existe; no se modificó su contraseña.",
    );
  const salt = randomBytes(16).toString("hex");
  const passwordHash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
  await db.admin.create({ data: { username, passwordHash } });
  console.log("Administrador creado.");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
