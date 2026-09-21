import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { groqVisionJson, estraiJson } from "@/lib/groq";

const CATEGORIE_VALIDE = [
  "PLASTICA", "VETRO", "CARTA", "ORGANICO", "INDIFERENZIATO",
  "ALLUMINIO", "OLIO", "RAEE", "INGOMBRANTI", "TESSILE",
];

const PROMPT = `Sei un assistente che riconosce oggetti riciclabili da immagini.
Analizza l'immagine e restituisci SOLO un JSON valido con questi campi:
{
  "nome": "nome dell'oggetto in italiano",
  "categoria": "categoria rifiuto in MAIUSCOLO tra: ${CATEGORIE_VALIDE.join(", ")}",
  "istruzioni": "breve testo su come smaltirlo/riciclarlo in italiano",
  "curiosita": "una curiosità breve sull'oggetto",
  "keywords": "parole chiave separate da virgola per la ricerca"
}
Niente altro, solo JSON.`;

async function chiamaAi(mime: string, base64: string, userApiKey?: string) {
  return groqVisionJson({
    mime,
    base64,
    prompt: PROMPT,
    userKey: userApiKey,
    maxTokens: 500,
    temperature: 0.1,
  });
}

export async function POST(request: Request) {
  try {
    let userApiKey: string | undefined;
    try {
      const session = await auth();
      if (session?.user?.id) {
        const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { apiKey: true } });
        userApiKey = user?.apiKey || undefined;
      }
    } catch {}

    let mime: string;
    let base64: string;
    const ct = request.headers.get("content-type") || "";

    if (ct.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("image") as File | null;
      if (!file) {
        return Response.json({ error: "Immagine richiesta" }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      base64 = buffer.toString("base64");
      mime = file.type || "image/jpeg";
    } else {
      const body = await request.json();
      const image = body.image as string;
      if (!image || typeof image !== "string") {
        return Response.json({ error: "Immagine richiesta (base64)" }, { status: 400 });
      }
      const mimeMatch = image.match(/^data:(image\/\w+);base64,/);
      if (!mimeMatch) {
        return Response.json({ error: "Formato immagine non valido" }, { status: 400 });
      }
      mime = mimeMatch[1];
      base64 = image.replace(/^data:image\/\w+;base64,/, "");
    }

    for (let tentativo = 1; tentativo <= 3; tentativo++) {
      try {
        const text = await chiamaAi(mime, base64, userApiKey);
        const parsed = estraiJson<Record<string, string>>(text);
        const categoria = CATEGORIE_VALIDE.includes(parsed.categoria) ? parsed.categoria : "INDIFERENZIATO";
        return Response.json({
          nome: parsed.nome || "",
          categoria,
          istruzioni: parsed.istruzioni || "",
          curiosita: parsed.curiosita || "",
          keywords: parsed.keywords || "",
        });
      } catch (err) {
        console.error(`Tentativo ${tentativo} fallito:`, err);
        if (tentativo === 3) throw err;
      }
    }
  } catch (err) {
    console.error("Scan error:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("GROQ_API_KEY mancante")) {
      return Response.json({ error: "Chiave Groq mancante: imposta GROQ_API_KEY" }, { status: 503 });
    }
    return Response.json({ error: "Errore durante il riconoscimento" }, { status: 500 });
  }
}
