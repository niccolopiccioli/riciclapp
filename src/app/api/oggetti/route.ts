import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";

    const oggetti = await prisma.oggettoRiciclo.findMany({
      where: {
        OR: [
          { nome: { contains: q } },
          { searchKeywords: { contains: q } },
        ],
      },
      orderBy: { nome: "asc" },
    });

    return Response.json(oggetti);
  } catch {
    return Response.json({ error: "Errore durante la ricerca" }, { status: 500 });
  }
}