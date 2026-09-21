import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (session?.user?.ruolo !== "ADMIN") {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }
  const proposte = await prisma.oggettoProposta.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return Response.json(proposte);
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (session?.user?.ruolo !== "ADMIN") {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }
  const { id, stato, approvatoDa } = await request.json();

  if (stato === "APPROVATO") {
    const proposta = await prisma.oggettoProposta.findUnique({ where: { id } });
    if (!proposta) return Response.json({ error: "Non trovata" }, { status: 404 });

    await prisma.oggettoRiciclo.create({
      data: {
        nome: proposta.nome,
        categoria: proposta.categoria,
        istruzioni: proposta.istruzioni,
        curiosita: proposta.curiosita,
        searchKeywords: proposta.keywords,
      },
    });
  }

  const aggiornata = await prisma.oggettoProposta.update({
    where: { id },
    data: { stato, approvatoDa: session.user.id },
  });
  return Response.json(aggiornata);
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (session?.user?.ruolo !== "ADMIN") {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "ID richiesto" }, { status: 400 });
  await prisma.oggettoProposta.delete({ where: { id } });
  return Response.json({ ok: true });
}
