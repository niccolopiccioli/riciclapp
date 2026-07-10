import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        { error: "Email e password richieste" },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return Response.json(
        { error: "Email già registrata" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: name || email.split("@")[0],
        email,
        password: hashedPassword,
      },
    });

    return Response.json(
      { id: user.id, email: user.email, name: user.name },
      { status: 201 },
    );
  } catch {
    return Response.json(
      { error: "Errore durante la registrazione" },
      { status: 500 },
    );
  }
}