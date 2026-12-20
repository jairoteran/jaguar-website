import { db } from "../src/lib/db";
import { services, professionals } from "../src/lib/catalog";
async function main() {
  for (const { id, name, description, duration, price } of services)
    await db.service.upsert({
      where: { id },
      update: { name, description, duration, price },
      create: { id, name, description, duration, price },
    });
  for (const p of professionals)
    await db.professional.upsert({ where: { id: p.id }, update: p, create: p });
}
main().finally(() => db.$disconnect());
