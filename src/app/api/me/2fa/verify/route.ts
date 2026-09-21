import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verify } from "otplib";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { codice } = await request.json();
    if (!codice) {
      return Response.json({ error: "Codice richiesto" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { twoFactorSecret: true },
    });

    if (!user?.twoFactorSecret) {
      return Response.json({ error: "Nessun secret trovato. Avvia prima il setup." }, { status: 400 });
    }

    const valido = await verify({ token: codice, secret: user.twoFactorSecret });
    if (!valido) {
      return Response.json({ error: "Codice non valido" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { twoFactorEnabled: true },
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
