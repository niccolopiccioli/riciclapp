import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const sfide = await prisma.sfida.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { user: true } },
        user: {
          where: { completata: true },
          select: { userId: true },
        },
      },
    });

    return Response.json(
      sfide.map((s) => ({
        ...s,
        inizio: s.inizio.toISOString(),
        fine: s.fine.toISOString(),
        createdAt: s.createdAt.toISOString(),
        partecipanti: s._count.user,
        completati: s.user.length,
      })),
    );
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { titolo, descrizione, puntiRicompensa, obiettivo, tipo, inizio, fine } = await request.json();

    if (!titolo || !descrizione || !obiettivo || !tipo || !inizio || !fine) {
      return Response.json({ error: "Campi richiesti mancanti" }, { status: 400 });
    }

    const sfida = await prisma.sfida.create({
      data: {
        titolo,
        descrizione,
        puntiRicompensa: Number(puntiRicompensa) || 50,
        obiettivo: Number(obiettivo),
        tipo,
        inizio: new Date(inizio),
        fine: new Date(fine),
      },
    });

    return Response.json(sfida, { status: 201 });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { id, attivo } = await request.json();
    if (!id) return Response.json({ error: "ID richiesto" }, { status: 400 });

    const sfida = await prisma.sfida.update({
      where: { id },
      data: { attivo: attivo ?? true },
    });

    return Response.json(sfida);
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
