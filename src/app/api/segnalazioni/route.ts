import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { creaNotifica, controllaBadge } from "@/lib/notifiche";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const stato = searchParams.get("stato");

    const where: Record<string, unknown> = {};
    if (session.user.ruolo !== "ADMIN") {
      where.userId = session.user.id;
    }
    if (stato) {
      where.stato = stato;
    }

    const segnalazioni = await prisma.segnalazione.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    return Response.json(segnalazioni);
  } catch {
    return Response.json({ error: "Errore durante il recupero" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { tipo, descrizione, fotoUrl, latitudine, longitudine, indirizzo } =
      await request.json();

    if (!tipo) {
      return Response.json({ error: "Il tipo è obbligatorio" }, { status: 400 });
    }

    const segnalazione = await prisma.segnalazione.create({
      data: {
        userId: session.user.id,
        tipo,
        descrizione,
        fotoUrl,
        latitudine,
        longitudine,
        indirizzo,
      },
    });

    await prisma.user.update({
      where: { id: session.user.id },
      data: { punti: { increment: 10 } },
    });

    await prisma.punteggio.create({
      data: {
        userId: session.user.id,
        punti: 10,
        azione: "SEGNALAZIONE",
        descrizione: `Segnalazione creata: ${tipo}`,
      },
    });

    await creaNotifica(
      session.user.id,
      "SEGNALAZIONE",
      "Segnalazione inviata",
      `La tua segnalazione "${tipo.replace(/_/g, " ").toLowerCase()}" è stata ricevuta. Hai guadagnato 10 punti!`,
      "/dashboard/segnalazioni",
    );

    await controllaBadge(session.user.id);

    return Response.json(segnalazione, { status: 201 });
  } catch {
    return Response.json({ error: "Errore durante la creazione" }, { status: 500 });
  }
}
