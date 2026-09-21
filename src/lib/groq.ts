const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "qwen/qwen3.8-27b";

export function getGroqKey(userKey?: string | null): string {
  return userKey || process.env.GROQ_API_KEY || "";
}

export async function groqVisionJson(opts: {
  mime: string;
  base64: string;
  prompt: string;
  userKey?: string | null;
  temperature?: number;
  maxTokens?: number;
}): Promise<string> {
  const key = getGroqKey(opts.userKey);
  if (!key) {
    throw new Error("GROQ_API_KEY mancante: imposta GROQ_API_KEY o una chiave personale");
  }

  const res = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: opts.prompt },
            {
              type: "image_url",
              image_url: { url: `data:${opts.mime};base64,${opts.base64}` },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: opts.maxTokens ?? 500,
      temperature: opts.temperature ?? 0.1,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq ${res.status}: ${errText}`);
  }

  const json = await res.json();
  return json.choices?.[0]?.message?.content?.trim() || "";
}

export function estraiJson<T extends Record<string, unknown>>(text: string): T {
  try {
    return JSON.parse(text) as T;
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]) as T;
  }
  return {} as T;
}
