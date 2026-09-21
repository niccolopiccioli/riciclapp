import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateSecret, generateURI } from "otplib";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, twoFactorSecret: true, twoFactorEnabled: true },
    });

    if (!user) {
      return Response.json({ error: "Utente non trovato" }, { status: 404 });
    }

    if (user.twoFactorEnabled) {
      return Response.json({ error: "2FA già attivo" }, { status: 400 });
    }

    const secret = generateSecret();
    const uri = generateURI({ label: user.email, issuer: "Riciclapp", secret });

    await prisma.user.update({
      where: { id: session.user.id },
      data: { twoFactorSecret: secret },
    });

    const qrcode = await import("qrcode");
    const qr = await qrcode.toDataURL(uri);

    return Response.json({ qr, secret });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
