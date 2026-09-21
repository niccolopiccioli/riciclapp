import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { groqVisionJson, estraiJson } from "@/lib/groq";
import { normalizzaImmagine } from "@/lib/image";

const CATEGORIE_VALIDE = [
  "PLASTICA", "VETRO", "CARTA", "ORGANICO", "INDIFERENZIATO",
  "ALLUMINIO", "OLIO", "RAEE", "INGOMBRANTI", "TESSILE",
];

const PROMPT_RICONOSCI = `Sei un assistente che riconosce oggetti riciclabili da immagini.
Analizza l'immagine e restituisci SOLO un JSON valido con questi campi:
{
  "nome": "nome dell'oggetto in italiano (minuscolo, max 50 caratteri)",
  "categoria": "categoria in MAIUSCOLO tra: ${CATEGORIE_VALIDE.join(", ")}",
   "descrizione": "breve spiegazione su come smaltirlo in italiano (max 100 caratteri)",
   "curiosita": "una curiosità breve sull'oggetto (max 100 caratteri)",
   "peso_kg": "peso approssimativo in kg dell'oggetto nella foto (numero, es: 0.5, 1.2, 0.05). stima in base alla dimensione media dell'oggetto"
 }
Niente altro, solo JSON.`;

async function chiamaAi(mime: string, base64: string, userApiKey?: string) {
  return groqVisionJson({
    mime,
    base64,
    prompt: PROMPT_RICONOSCI,
    userKey: userApiKey,
    maxTokens: 500,
    temperature: 0.1,
  });
}

function normalizzaNome(nome: string): string {
  return nome.toLowerCase().trim().replace(/[^a-z0-9 ]/g, "");
}

async function cercaOggettoInDb(nome: string): Promise<{ trovato: boolean; oggetto?: any }> {
  const nomeNorm = normalizzaNome(nome);
  if (!nomeNorm) return { trovato: false };

  const tutti = await prisma.oggettoRiciclo.findMany();

  for (const o of tutti) {
    const normDb = normalizzaNome(o.nome);
    if (normDb === nomeNorm) {
      return { trovato: true, oggetto: o };
    }
  }

  for (const o of tutti) {
    const normDb = normalizzaNome(o.nome);
    if (normDb.includes(nomeNorm) || nomeNorm.includes(normDb)) {
      return { trovato: true, oggetto: o };
    }
  }

  const keywords = tutti.filter((o) => {
    const kw = (o.searchKeywords || "").toLowerCase();
    return kw.split(",").some((k) => k.trim() && nomeNorm.includes(k.trim()));
  });
  if (keywords.length > 0) {
    return { trovato: true, oggetto: keywords[0] };
  }

  return { trovato: false };
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const ct = request.headers.get("content-type") || "";
    let rawBuffer: Buffer;
    let rawMime: string;

    if (ct.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("image") as File | null;
      if (!file) return Response.json({ error: "Immagine richiesta" }, { status: 400 });
      if (file.size > 20 * 1024 * 1024) {
        return Response.json({ error: "Immagine troppo grande (max 20MB)" }, { status: 400 });
      }
      rawBuffer = Buffer.from(await file.arrayBuffer());
      rawMime = file.type || "image/jpeg";
    } else {
      const body = await request.json();
      const image = body.image as string;
      if (!image) return Response.json({ error: "Immagine richiesta" }, { status: 400 });
      const mimeMatch = image.match(/^data:([^;,]+);base64,/);
      if (!mimeMatch) return Response.json({ error: "Formato non valido" }, { status: 400 });
      rawMime = mimeMatch[1];
      const b64 = image.replace(/^data:[^;,]+;base64,/, "");
      if (b64.length > 28 * 1024 * 1024) {
        return Response.json({ error: "Immagine troppo grande (max 20MB)" }, { status: 400 });
      }
      rawBuffer = Buffer.from(b64, "base64");
    }

    let mime: string;
    let base64: string;
    try {
      ({ base64, mime } = await normalizzaImmagine(rawBuffer, rawMime));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Formato immagine non supportato";
      return Response.json({ error: msg }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { apiKey: true },
    });

    let text = "";
    for (let tentativo = 1; tentativo <= 3; tentativo++) {
      try {
        text = await chiamaAi(mime, base64, user?.apiKey || undefined);
        break;
      } catch (err) {
        console.error(`Tentativo ${tentativo} fallito:`, err);
        if (tentativo === 3) throw err;
      }
    }

    const parsed = estraiJson<Record<string, string>>(text);
    const nome = parsed.nome || "";
    const categoria = CATEGORIE_VALIDE.includes(parsed.categoria) ? parsed.categoria : "INDIFERENZIATO";
    const descrizione = parsed.descrizione || "";
    const curiosita = parsed.curiosita || "";
    const pesoKg = parseFloat(parsed.peso_kg) || 0;

    const { trovato, oggetto } = await cercaOggettoInDb(nome);
    const punti = trovato ? 5 : 25;

    await prisma.user.update({
      where: { id: session.user.id },
      data: { punti: { increment: punti } },
    });

    if (!trovato) {
      await prisma.oggettoProposta.create({
        data: {
          userId: session.user.id,
          nome,
          categoria: categoria as any,
          istruzioni: descrizione,
          curiosita,
          fotoUrl: `data:${mime};base64,${base64.substring(0, 100)}...`,
        },
      });
    }

    return Response.json({
      riconosciuto: nome || "Sconosciuto",
      categoria,
      descrizione: descrizione || "Non riconosciuto",
      curiosita: curiosita || "",
      presenteInDb: trovato,
      imageBase64: `data:${mime};base64,${base64}`,
      pesoKg,
      punti,
    });
  } catch (err) {
    console.error("Scan error:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("GROQ_API_KEY mancante")) {
      return Response.json({ error: "Chiave Groq mancante: imposta GROQ_API_KEY" }, { status: 503 });
    }
    if (msg.startsWith("Groq ")) {
      return Response.json({ error: "Servizio AI non disponibile, riprova tra poco" }, { status: 503 });
    }
    return Response.json({ error: "Errore durante il riconoscimento" }, { status: 500 });
  }
}
