import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ hasKey: !!process.env.GROQ_API_KEY });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { apiKey: true },
  });

  const hasKey = !!(process.env.GROQ_API_KEY || user?.apiKey);
  return Response.json({ hasKey });
}
