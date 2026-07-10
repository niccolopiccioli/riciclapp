import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { creaNotifica, controllaBadge } from "@/lib/notifiche";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const body = await request.json();
    const { query, oggettoId, categoria, tipo } = body;

    await prisma.user.update({
      where: { id: session.user.id },
      data: { ricerche: { increment: 1 } },
    });

    const puntiScan = tipo === "SCAN" ? 5 : 0;
    if (puntiScan > 0) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { punti: { increment: puntiScan } },
      });
    }

    await prisma.storicoRicerca.create({
      data: {
        userId: session.user.id,
        query: query || "",
        oggettoId: oggettoId || null,
        categoria: categoria || null,
        tipo: tipo || "RICERCA",
        punti: puntiScan,
      },
    });

    await controllaBadge(session.user.id);

    return Response.json({ ok: true, punti: puntiScan });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}