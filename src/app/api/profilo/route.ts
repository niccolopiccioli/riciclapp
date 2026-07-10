import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      badge: {
        include: { badge: true },
        orderBy: { ottenutoIl: "desc" },
      },
      segnalazioni: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!user) {
    return Response.json({ error: "Utente non trovato" }, { status: 404 });
  }

  const oggi = new Date();
  const giornoSettimana = oggi.getDay();
  const calendario = await prisma.calendarioRaccolta.findMany({
    where: {
      zona: user.zona || "centro",
      attivo: true,
      giornoSettimana: {
        gte: giornoSettimana,
      },
    },
    orderBy: { giornoSettimana: "asc" },
    take: 4,
  });

  const giorniNomi = [
    "Domenica", "Lunedì", "Martedì", "Mercoledì",
    "Giovedì", "Venerdì", "Sabato",
  ];

  const prossimaRaccolta = calendario.map((r) => ({
    ...r,
    giorno: giorniNomi[r.giornoSettimana],
    giornoNome: giorniNomi[r.giornoSettimana],
  }));

  const rank = await prisma.user.count({
    where: { punti: { gt: user.punti } },
  });

  return Response.json({
    punteggio: user.punti,
    badgeCount: user.badge.length,
    badgeList: user.badge.map((ub) => ({
      ...ub.badge,
      ottenutoIl: ub.ottenutoIl.toISOString(),
    })),
    segnalazioniRecenti: user.segnalazioni,
    prossimaRaccolta,
    rank: rank + 1,
  });
}