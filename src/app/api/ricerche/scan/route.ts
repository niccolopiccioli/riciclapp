import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { controllaBadge } from "@/lib/notifiche";
import { groqVisionJson, estraiJson } from "@/lib/groq";
import { normalizzaImmagine } from "@/lib/image";

const PROMPT = `Sei un esperto di riciclo. Guarda ATTENTAMENTE l'immagine e identifica l'oggetto. 
Pensa passo passo: cosa vedi? Che materiale è? Dove si butta?
Rispondi SOLO con un JSON valido:
{
  "nome": "nome oggetto in italiano (minuscolo, max 50 caratteri)",
  "categoria": "categoria rifiuto tra: PLASTICA, VETRO, CARTA, ORGANICO, INDIFERENZIATO, ALLUMINIO, OLIO, RAEE, INGOMBRANTI, TESSILE",
  "descrizione": "breve descrizione (max 100 caratteri)"
}
Niente altro, solo JSON.`;

async function chiamaApi(base64Data: string, mimeType: string, tentativo: number, userKey?: string) {
  const temperature = tentativo === 1 ? 0.1 : 0.3;
  try {
    const text = await groqVisionJson({
      mime: mimeType,
      base64: base64Data,
      prompt: PROMPT,
      userKey,
      maxTokens: 500,
      temperature,
    });
    return estraiJson<{ nome: string; categoria: string; descrizione: string }>(text);
  } catch (err) {
    console.error("Groq error (tentativo", tentativo + "):", err);
    return null;
  }
}

async function analizzaConAi(base64Data: string, mimeType: string, userKey?: string) {
  for (let i = 1; i <= 3; i++) {
    const result = await chiamaApi(base64Data, mimeType, i, userKey);
    if (result?.nome) return result;
    console.log("Tentativo", i, "fallito, riprovo...");
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { image } = await request.json();
    if (!image || typeof image !== "string") {
      return Response.json({ error: "Immagine richiesta" }, { status: 400 });
    }

    const mimeMatch = image.match(/^data:([^;,]+);base64,/);
    if (!mimeMatch) {
      return Response.json({ error: "Formato immagine non valido" }, { status: 400 });
    }

    let mimeType: string;
    let base64Data: string;
    try {
      const norm = await normalizzaImmagine(
        Buffer.from(image.replace(/^data:[^;,]+;base64,/, ""), "base64"),
        mimeMatch[1],
      );
      mimeType = norm.mime;
      base64Data = norm.base64;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Formato immagine non supportato";
      return Response.json({ error: msg }, { status: 400 });
    }

    const me = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { apiKey: true },
    });

    let parsed: { nome: string; categoria: string; descrizione: string } | null;
    try {
      parsed = await analizzaConAi(base64Data, mimeType, me?.apiKey || undefined);
    } catch {
      parsed = null;
    }

    if (!parsed) {
      if (!process.env.GROQ_API_KEY && !me?.apiKey) {
        return Response.json({ error: "Chiave Groq mancante: imposta GROQ_API_KEY" }, { status: 503 });
      }
      return Response.json({ error: "Impossibile riconoscere l'oggetto" }, { status: 503 });
    }

    const categoriaValida = [
      "PLASTICA", "VETRO", "CARTA", "ORGANICO", "INDIFERENZIATO",
      "ALLUMINIO", "OLIO", "RAEE", "INGOMBRANTI", "TESSILE",
    ];
    if (!categoriaValida.includes(parsed.categoria)) {
      parsed.categoria = "INDIFERENZIATO";
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { ricerche: { increment: 1 }, punti: { increment: 5 } },
    });

    await prisma.storicoRicerca.create({
      data: {
        userId: session.user.id,
        query: parsed.nome,
        oggettoId: null,
        categoria: parsed.categoria,
        tipo: "SCAN",
        punti: 5,
      },
    });

    await controllaBadge(session.user.id);

    return Response.json({
      riconosciuto: parsed.nome,
      categoria: parsed.categoria,
      descrizione: parsed.descrizione,
      punti: 5,
    });
  } catch (error) {
    console.error("Scan error:", error);
    return Response.json({ error: "Errore durante la scansione" }, { status: 500 });
  }
}