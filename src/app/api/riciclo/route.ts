import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }
  const items = await prisma.riciclo.findMany({
    where: { userId: session.user.id },
    orderBy: { data: "desc" },
  });
  return Response.json(items);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }
  const { tipologia, quantita, note } = await request.json();
  const item = await prisma.riciclo.create({
    data: {
      userId: session.user.id,
      tipologia,
      quantita: Number(quantita),
      note: note || null,
    },
  });
  return Response.json(item);
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Non autorizzato" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "ID richiesto" }, { status: 400 });
  await prisma.riciclo.deleteMany({ where: { id, userId: session.user.id } });
  return Response.json({ ok: true });
}
