import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    await prisma.notifica.updateMany({
      where: { userId: session.user.id, letta: false },
      data: { letta: true },
    });

    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}