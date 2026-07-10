import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const notifiche = await prisma.notifica.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const nonLette = await prisma.notifica.count({
      where: { userId: session.user.id, letta: false },
    });

    return Response.json({ notifiche, nonLette });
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

    const { id } = await request.json();

    await prisma.notifica.updateMany({
      where: { id, userId: session.user.id },
      data: { letta: true },
    });

    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}