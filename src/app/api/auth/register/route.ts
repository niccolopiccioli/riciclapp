import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod/v4";
import { rateLimit } from "@/lib/rate-limiter";

const registerSchema = z.object({
  name: z.string().min(1, "Il nome è obbligatorio").max(100),
  email: z.string().email("Email non valida").max(255),
  password: z
    .string()
    .min(8, "La password deve essere di almeno 8 caratteri")
    .max(128, "La password è troppo lunga")
    .regex(/[A-Z]/, "La password deve contenere almeno una lettera maiuscola")
    .regex(/[a-z]/, "La password deve contenere almeno una lettera minuscola")
    .regex(/[0-9]/, "La password deve contenere almeno un numero"),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    if (!rateLimit(`register:${ip}`, 5, 60000)) {
      return Response.json(
        { error: "Troppi tentativi. Riprova tra un minuto." },
        { status: 429 },
      );
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const error = parsed.error.issues[0]?.message || "Dati non validi";
      return Response.json({ error }, { status: 400 });
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return Response.json(
        { error: "Email già registrata" },
        { status: 409 },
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
