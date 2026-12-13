import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return new Response("app_healthy 1\n");
  } catch (error) {
    console.error("health check failed:", error);
    return new Response("app_healthy 0\n", { status: 503 });
  }
}