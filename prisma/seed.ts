import { db } from "../src/lib/db";
import { services, professionals } from "../src/lib/catalog";
import { hashPassword } from "../src/lib/auth";
async function main() {
  for (const { id, name, description, duration, price } of services)
    await db.service.upsert({
      where: { id },
      update: { name, description, duration, price },
      create: { id, name, description, duration, price },
    });
  for (const p of professionals)
    await db.professional.upsert({ where: { id: p.id }, update: p, create: p });
  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD)
    throw new Error("Configura ADMIN_USERNAME y ADMIN_PASSWORD");
  await db.admin.upsert({
    where: { username: process.env.ADMIN_USERNAME },
    update: { passwordHash: hashPassword(process.env.ADMIN_PASSWORD) },
    create: {
      username: process.env.ADMIN_USERNAME,
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD),
    },
  });
}
main().finally(() => db.$disconnect());
