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
      select: { password: true },
    });

    if (!user?.password) {
      return Response.json({ error: "Imposta una password prima di scollegare Google" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { googleId: null },
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
