// Server-only: one entry point for "ask an LLM for JSON", with a switchable provider.
// Set AI_PROVIDER in .env.local: gemini (default, has a free tier) | groq | openrouter | ollama | claude.
// AI_MODEL overrides the provider's default model.
import { claudeJSON } from "./claude";

type Provider = "gemini" | "groq" | "openrouter" | "ollama" | "claude";

// Every provider except Claude speaks the OpenAI chat-completions format.
const OPENAI_COMPAT: Record<Exclude<Provider, "claude">, { url: string; keyEnv: string | null; model: string }> = {
  gemini: {
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    keyEnv: "GEMINI_API_KEY",
    model: "gemini-3.8-flash",
  },
  groq: {
    url: "https://api.groq.com/openai/v1/chat/completions",
    keyEnv: "GROQ_API_KEY",
    model: "llama-3.3-70b-versatile",
  },
  openrouter: {
    url: "https://openrouter.ai/api/v1/chat/completions",
    keyEnv: "OPENROUTER_API_KEY",
    model: "meta-llama/llama-3.3-70b-instruct:free",
  },
  ollama: {
    url: `${process.env.OLLAMA_URL ?? "http://localhost:11434"}/v1/chat/completions`,
    keyEnv: null, // runs locally, no key
    model: "llama3.1",
  },
};

const DEFAULT_CLAUDE_MODEL = "claude-sonnet-4-5";

export type AiJsonRequest = {
  system: string;
  prompt: string;
  // JSON Schema of the expected answer. Also described in the prompt, since not every
  // provider enforces it.
  schema: Record<string, unknown>;
  maxTokens?: number;
};

export function aiProvider(): Provider {
  const p = (process.env.AI_PROVIDER ?? "gemini").toLowerCase();
  return (["gemini", "groq", "openrouter", "ollama", "claude"] as const).includes(p as Provider)
    ? (p as Provider)
    : "gemini";
}

export async function aiJSON<T>(req: AiJsonRequest): Promise<T> {
  const provider = aiProvider();

  if (provider === "claude") {
    return claudeJSON<T>({
      system: req.system,
      prompt: req.prompt,
      toolName: "submit_answer",
      toolDescription: "Submit the answer.",
      schema: req.schema,
      maxTokens: req.maxTokens,
      model: process.env.AI_MODEL || DEFAULT_CLAUDE_MODEL,
    });
  }

  const cfg = OPENAI_COMPAT[provider];
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (cfg.keyEnv) {
    const key = process.env[cfg.keyEnv];
    if (!key) throw new Error(`${cfg.keyEnv} is not set. Add it to .env.local (AI_PROVIDER=${provider}).`);
    headers.Authorization = `Bearer ${key}`;
  }

  const res = await fetch(cfg.url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: process.env.AI_MODEL || cfg.model,
      max_tokens: req.maxTokens ?? 1500,
      // Keep Gemini's thinking short: this is a ranking task, and it saves free-tier quota/latency.
      ...(provider === "gemini" ? { reasoning_effort: "low" } : {}),
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `${req.system}\n\nRespond with only a JSON object matching this JSON Schema:\n${JSON.stringify(req.schema)}`,
        },
        { role: "user", content: req.prompt },
      ],
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    const hint = res.status === 429 ? " (rate limit / free-tier quota reached, try again later)" : "";
    throw new Error(`${provider} ${res.status}${hint}: ${detail.slice(0, 200)}`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? "";
  return parseJSON<T>(text, provider);
}

// Models sometimes wrap JSON in ``` fences or add a sentence around it.
function parseJSON<T>(text: string, provider: string): T {
  const cleaned = text.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try { return JSON.parse(cleaned.slice(start, end + 1)) as T; } catch {}
    }
    throw new Error(`${provider} returned something that isn't valid JSON.`);
  }
}
