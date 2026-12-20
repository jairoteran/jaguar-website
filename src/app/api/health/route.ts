import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  if (process.env.DATABASE_URL) {
    try {
      await db.$queryRaw`SELECT 1`;
    } catch {
      return Response.json({ status: "unavailable" }, { status: 503 });
    }
  }
  return Response.json({ status: "ok" });
}
