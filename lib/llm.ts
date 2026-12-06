// Asks Groq, trying a few models in order so one rate limit or empty answer does not end the chat.
export const GROQ_MODELS = [
  { model: 'qwen/qwen3.8-27b', extra: { reasoning_effort: 'none' } },
  { model: 'openai/gpt-oss-120b', extra: { reasoning_effort: 'low' } },
  { model: 'openai/gpt-oss-20b', extra: { reasoning_effort: 'low' } },
] as const;

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export async function askGroq(opts: {
  key: string;
  system: string;
  message: string;
  fetchImpl?: Fetch;
}): Promise<{ reply: string | null; model?: string; attempts: string[] }> {
  const doFetch: Fetch = opts.fetchImpl ?? ((u, i) => fetch(u, i));
  const attempts: string[] = [];
  for (const { model, extra } of GROQ_MODELS) {
    try {
      const r = await doFetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${opts.key}` },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: opts.system }, { role: 'user', content: opts.message }],
          temperature: 0.6,
          max_completion_tokens: 1200,
          ...extra,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) { attempts.push(`${model}:${r.status}`); continue; }
      const data = (await r.json()) as { choices?: Array<{ message?: { content?: string | null } }> };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) { attempts.push(`${model}:empty`); continue; }
      return { reply: text, model, attempts };
    } catch {
      attempts.push(`${model}:network`);
    }
  }
  return { reply: null, attempts };
}
