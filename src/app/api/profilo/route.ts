import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod/v4";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      badge: {
        include: { badge: true },
        orderBy: { ottenutoIl: "desc" },
      },
      segnalazioni: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });

  if (!user) {
    return Response.json({ error: "Utente non trovato" }, { status: 404 });
  }

  const oggi = new Date();
  const giornoSettimana = oggi.getDay();
  const calendario = await prisma.calendarioRaccolta.findMany({
    where: {
      zona: user.zona || "centro",
      attivo: true,
      giornoSettimana: {
        gte: giornoSettimana,
      },
    },
    orderBy: { giornoSettimana: "asc" },
    take: 4,
  });

  const giorniNomi = [
    "Domenica", "Lunedì", "Martedì", "Mercoledì",
    "Giovedì", "Venerdì", "Sabato",
  ];

  const prossimaRaccolta = calendario.map((r) => ({
    ...r,
    giorno: giorniNomi[r.giornoSettimana],
    giornoNome: giorniNomi[r.giornoSettimana],
  }));

  const rank = await prisma.user.count({
    where: { punti: { gt: user.punti } },
  });

  return Response.json({
    punteggio: user.punti,
    badgeCount: user.badge.length,
    badgeList: user.badge.map((ub) => ({
      ...ub.badge,
      ottenutoIl: ub.ottenutoIl.toISOString(),
    })),
    segnalazioniRecenti: user.segnalazioni,
    prossimaRaccolta,
    rank: rank + 1,
  });
}

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(8, "Minimo 8 caratteri")
    .max(128)
    .regex(/[A-Z]/, "Deve contenere una maiuscola")
    .regex(/[a-z]/, "Deve contenere una minuscola")
    .regex(/[0-9]/, "Deve contenere un numero")
    .optional(),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Dati non validi" },
        { status: 400 },
      );
    }

    const { name, currentPassword, newPassword } = parsed.data;

    const data: Record<string, unknown> = {};

    if (name) data.name = name;

    if (newPassword) {
      if (!currentPassword) {
        return Response.json(
          { error: "Inserisci la password attuale" },
          { status: 400 },
        );
      }

      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { password: true },
      });

      if (!user?.password) {
        return Response.json(
          { error: "Account Google: cambia password da Google" },
          { status: 400 },
        );
      }

      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid) {
        return Response.json(
          { error: "Password attuale errata" },
          { status: 403 },
        );
      }

      data.password = await bcrypt.hash(newPassword, 12);
    }

    if (Object.keys(data).length === 0) {
      return Response.json({ error: "Nessun dato da aggiornare" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data,
    });

    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }

  try {
    await prisma.user.delete({ where: { id: session.user.id } });
    return Response.json({ success: true });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
