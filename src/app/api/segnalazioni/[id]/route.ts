import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { creaNotifica, controllaBadge } from "@/lib/notifiche";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { id } = await params;

    const segnalazione = await prisma.segnalazione.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!segnalazione) {
      return Response.json({ error: "Non trovata" }, { status: 404 });
    }

    if (session.user.ruolo !== "ADMIN" && session.user.id !== segnalazione.userId) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    await prisma.segnalazione.delete({ where: { id } });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore durante l'eliminazione" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { id } = await params;
    const { stato, noteAdmin } = await request.json();

    if (!stato) {
      return Response.json({ error: "Lo stato è obbligatorio" }, { status: 400 });
    }

    const vecchia = await prisma.segnalazione.findUnique({
      where: { id },
      select: { userId: true, stato: true },
    });

    const segnalazione = await prisma.segnalazione.update({
      where: { id },
      data: { stato, noteAdmin },
    });

    if (vecchia && stato !== vecchia.stato && session.user.id !== vecchia.userId) {
      const label = ({ APERTA: "aperta", IN_LAVORAZIONE: "in lavorazione", CHIUSA: "chiusa" } as Record<string, string>)[stato] || stato;
      await creaNotifica(
        vecchia.userId,
        "SEGNALAZIONE",
        "Stato segnalazione aggiornato",
        `La tua segnalazione è ora "${label}"`,
        "/dashboard/segnalazioni",
      );

      if (stato === "CHIUSA") {
        await prisma.user.update({
          where: { id: vecchia.userId },
          data: { punti: { increment: 5 } },
        });
        await creaNotifica(
          vecchia.userId,
          "PUNTI",
          "Punti bonus!",
          "Hai guadagnato 5 punti per la segnalazione risolta.",
          "/dashboard/gamification",
        );
        await controllaBadge(vecchia.userId);
      }
    }

    return Response.json(segnalazione);
  } catch {
    return Response.json({ error: "Errore durante l'aggiornamento" }, { status: 500 });
  }
}
