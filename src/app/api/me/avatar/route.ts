import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import sharp from "sharp";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("avatar") as File | null;
    if (!file) {
      return Response.json({ error: "Nessun file fornito" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const webp = await sharp(buffer).resize(256, 256, { fit: "cover" }).webp({ quality: 80 }).toBuffer();

    const dir = path.join(process.cwd(), "public/avatars");
    await mkdir(dir, { recursive: true });
    const filename = `${session.user.id}.webp`;
    await writeFile(path.join(dir, filename), webp);

    const imageUrl = `/avatars/${filename}`;
    await prisma.user.update({
      where: { id: session.user.id },
      data: { image: imageUrl },
    });

    return Response.json({ image: imageUrl });
  } catch {
    return Response.json({ error: "Errore durante l'upload" }, { status: 500 });
  }
}
