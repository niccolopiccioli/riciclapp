import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const utenti = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        punti: true,
        ruolo: true,
        zona: true,
        createdAt: true,
        _count: { select: { segnalazioni: true } },
      },
    });

    return Response.json(utenti);
  } catch {
    return Response.json({ error: "Errore durante il recupero" }, { status: 500 });
  }
}
