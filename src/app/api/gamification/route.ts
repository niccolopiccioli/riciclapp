import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const badge = await prisma.userBadge.findMany({
      where: { userId: session.user.id },
      include: { badge: true },
      orderBy: { ottenutoIl: "desc" },
    });

    const sfideAttive = await prisma.sfida.findMany({
      where: { attivo: true },
      include: {
        user: {
          where: { userId: session.user.id },
          select: { progresso: true, completata: true },
        },
      },
    });

    const utente = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { punti: true },
    });

    const leaderboard = await prisma.user.findMany({
      orderBy: { punti: "desc" },
      take: 10,
      select: { id: true, name: true, punti: true, image: true },
    });

    const sfide = sfideAttive.map((s) => ({
      id: s.id,
      titolo: s.titolo,
      descrizione: s.descrizione,
      puntiRicompensa: s.puntiRicompensa,
      obiettivo: s.obiettivo,
      tipo: s.tipo,
      inizio: s.inizio.toISOString(),
      fine: s.fine.toISOString(),
      progresso: s.user[0]?.progresso ?? 0,
      completata: s.user[0]?.completata ?? false,
    }));

    return Response.json({
      badge: badge.map((b) => ({
        ...b.badge,
        ottenutoIl: b.ottenutoIl.toISOString(),
      })),
      sfide,
      punteggio: utente?.punti ?? 0,
      leaderboard,
    });
  } catch {
    return Response.json({ error: "Errore durante il recupero" }, { status: 500 });
  }
}
