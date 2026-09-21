import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, emailVerified: true },
    });

    if (!user) {
      return Response.json({ error: "Utente non trovato" }, { status: 404 });
    }

    if (user.emailVerified) {
      return Response.json({ error: "Email già verificata" }, { status: 400 });
    }

    const token = crypto.randomUUID();
    await prisma.user.update({
      where: { id: session.user.id },
      data: { emailVerified: true },
    });

    return Response.json({ success: true, message: "Email verificata" });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
