// Server-only Anthropic Messages API helper. Never import from a client component.
const API = "https://api.anthropic.com/v1/messages";

// Ask Claude to answer by "calling" a single tool, which gives us JSON matching `schema`.
export async function claudeJSON<T>(opts: {
  system: string;
  prompt: string;
  toolName: string;
  toolDescription: string;
  schema: Record<string, unknown>;
  maxTokens?: number;
  model: string;
}): Promise<T> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set. Add it to .env.local.");

  const res = await fetch(API, {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: opts.model,
      max_tokens: opts.maxTokens ?? 1500,
      system: opts.system,
      tools: [{ name: opts.toolName, description: opts.toolDescription, input_schema: opts.schema }],
      tool_choice: { type: "tool", name: opts.toolName },
      messages: [{ role: "user", content: opts.prompt }],
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Claude ${res.status}: ${detail.slice(0, 200)}`);
  }
  const data = (await res.json()) as { content: { type: string; name?: string; input?: unknown }[] };
  const block = data.content.find((b) => b.type === "tool_use" && b.name === opts.toolName);
  if (!block) throw new Error("Claude returned no suggestions.");
  return block.input as T;
}
