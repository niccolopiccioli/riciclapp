import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const [totaleSegnalazioni, aperte, inLavorazione, chiuse, totaleUtenti, sommPunti] =
      await Promise.all([
        prisma.segnalazione.count(),
        prisma.segnalazione.count({ where: { stato: "APERTA" } }),
        prisma.segnalazione.count({ where: { stato: "IN_LAVORAZIONE" } }),
        prisma.segnalazione.count({ where: { stato: "CHIUSA" } }),
        prisma.user.count(),
        prisma.user.aggregate({ _sum: { punti: true } }),
      ]);

    return Response.json({
      totaleSegnalazioni,
      aperte,
      inLavorazione,
      chiuse,
      totaleUtenti,
      totalePunti: sommPunti._sum.punti ?? 0,
    });
  } catch {
    return Response.json({ error: "Errore durante il recupero" }, { status: 500 });
  }
}
