import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const badge = await prisma.badge.findMany({
      orderBy: { nome: "asc" },
      include: {
        _count: { select: { user: true } },
        user: {
          include: { user: { select: { name: true, email: true, punti: true } } },
          orderBy: { ottenutoIl: "desc" },
        },
      },
    });

    return Response.json(badge);
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
