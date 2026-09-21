import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const oggetti = await prisma.oggettoRiciclo.findMany({
      orderBy: { nome: "asc" },
    });

    return Response.json(oggetti);
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { nome, categoria, istruzioni, curiosita, searchKeywords } = await request.json();
    if (!nome || !categoria || !istruzioni) {
      return Response.json({ error: "Nome, categoria e istruzioni richiesti" }, { status: 400 });
    }

    const oggetto = await prisma.oggettoRiciclo.create({
      data: { nome, categoria, istruzioni, curiosita: curiosita || null, searchKeywords: searchKeywords || "" },
    });

    return Response.json(oggetto, { status: 201 });
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.ruolo !== "ADMIN") {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { id, nome, categoria, istruzioni, curiosita, searchKeywords } = await request.json();
    if (!id || !nome || !categoria || !istruzioni) {
      return Response.json({ error: "Campi richiesti mancanti" }, { status: 400 });
    }

    const oggetto = await prisma.oggettoRiciclo.update({
      where: { id },
      data: { nome, categoria, istruzioni, curiosita: curiosita || null, searchKeywords: searchKeywords || "" },
    });

    return Response.json(oggetto);
  } catch {
    return Response.json({ error: "Errore" }, { status: 500 });
  }
}
