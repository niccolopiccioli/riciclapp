import sharp from "sharp";

const MIME_ACCETTATI = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "image/avif",
]);

// Foto dei telefoni: 3-12MB, HEIC su iPhone. Groq accetta max 20MB ma
// formati strani o enormi falliscono: normalizza tutto a JPEG compatto.
export async function normalizzaImmagine(
  buffer: Buffer,
  mime: string,
): Promise<{ base64: string; mime: "image/jpeg" }> {
  const tipo = mime.toLowerCase().split(";")[0].trim();
  if (!MIME_ACCETTATI.has(tipo)) {
    throw new Error(`Formato non supportato (${tipo || "sconosciuto"}): usa JPG, PNG o HEIC`);
  }
  try {
    const out = await sharp(buffer)
      .rotate()
      .resize({ width: 1568, height: 1568, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    return { base64: out.toString("base64"), mime: "image/jpeg" };
  } catch {
    throw new Error("Impossibile leggere l'immagine: file danneggiato o formato non supportato");
  }
}
