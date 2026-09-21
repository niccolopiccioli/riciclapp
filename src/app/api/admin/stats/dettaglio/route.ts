import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const [
      segnalazioniPerTipo,
      segnalazioniPerMese,
      utentiPerZona,
      topUtenti,
      badgeCount,
      badgeDistribuzione,
      totaliRicerche,
      punteggiRecenti,
    ] = await Promise.all([
      prisma.segnalazione.groupBy({ by: ["tipo"], _count: true }),
      prisma.$queryRawUnsafe<Array<{ mese: string; count: number }>>(
        `SELECT strftime('%Y-%m', createdAt) as mese, COUNT(*) as count FROM Segnalazione WHERE createdAt >= date('now', '-11 months') GROUP BY mese ORDER BY mese ASC`
      ),
      prisma.user.groupBy({ by: ["zona"], _count: true, where: { zona: { not: null } } }),
      prisma.user.findMany({
        where: { punti: { gt: 0 } },
        orderBy: { punti: "desc" },
        take: 5,
        select: { name: true, email: true, punti: true, _count: { select: { segnalazioni: true } } },
      }),
      prisma.badge.count(),
      prisma.$queryRawUnsafe<Array<{ nome: string; count: number }>>(
        `SELECT b.nome, COUNT(ub.userId) as count FROM Badge b LEFT JOIN UserBadge ub ON ub.badgeId = b.id GROUP BY b.id ORDER BY count DESC`
      ),
      prisma.storicoRicerca.count(),
      prisma.punteggio.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { punti: true, azione: true, descrizione: true, createdAt: true, user: { select: { name: true } } },
      }),
    ]);

    return Response.json({
      segnalazioniPerTipo,
      segnalazioniPerMese,
      utentiPerZona,
      topUtenti,
      badgeCount,
      badgeDistribuzione,
      totaliRicerche,
      punteggiRecenti,
    });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
