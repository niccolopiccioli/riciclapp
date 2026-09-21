import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { twoFactorSecret: null, twoFactorEnabled: false },
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
