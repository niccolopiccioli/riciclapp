import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { vecchia, nuova } = await request.json();

    if (!nuova || nuova.length < 6) {
      return Response.json({ error: "La password deve essere di almeno 6 caratteri" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    });

    if (user?.password) {
      if (!vecchia) {
        return Response.json({ error: "Inserisci la password attuale" }, { status: 400 });
      }
      const valida = await bcrypt.compare(vecchia, user.password);
      if (!valida) {
        return Response.json({ error: "Password attuale errata" }, { status: 400 });
      }
    }

    const hash = await bcrypt.hash(nuova, 12);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hash },
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
