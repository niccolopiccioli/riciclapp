import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true, name: true, email: true, zona: true, ruolo: true,
        image: true, googleId: true, emailVerified: true, lingua: true,
        prefNotifiche: true, visibileClassifica: true, twoFactorEnabled: true,
        punti: true, ricerche: true, apiKey: true,
      },
    });

    if (!user) {
      return Response.json({ error: "Utente non trovato" }, { status: 404 });
    }

    return Response.json(user);
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const body = await request.json();
    const allowed = ["name", "zona", "lingua", "prefNotifiche", "visibileClassifica", "apiKey"];
    const data: Record<string, unknown> = {};

    for (const key of allowed) {
      if (body[key] !== undefined) data[key] = body[key];
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data,
      select: { id: true, name: true, email: true, zona: true, lingua: true, prefNotifiche: true, visibileClassifica: true },
    });

    return Response.json(user);
  } catch {
    return Response.json({ error: "Errore durante l'aggiornamento" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    await prisma.user.delete({ where: { id: session.user.id } });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore durante l'eliminazione" }, { status: 500 });
  }
}
