import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const zona = searchParams.get("zona") || "centro";

    const calendario = await prisma.calendarioRaccolta.findMany({
      where: { zona, attivo: true },
      orderBy: { giornoSettimana: "asc" },
    });

    return Response.json(calendario);
  } catch {
    return Response.json({ error: "Errore durante il recupero" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { zona, giornoSettimana, tipologia, orario, note } =
      await request.json();

    if (!zona || giornoSettimana === undefined || !tipologia) {
      return Response.json(
        { error: "Zona, giornoSettimana e tipologia sono obbligatori" },
        { status: 400 },
      );
    }

    const record = await prisma.calendarioRaccolta.create({
      data: { zona, giornoSettimana, tipologia, orario, note },
    });

    return Response.json(record, { status: 201 });
  } catch {
    return Response.json({ error: "Errore durante la creazione" }, { status: 500 });
  }
}
