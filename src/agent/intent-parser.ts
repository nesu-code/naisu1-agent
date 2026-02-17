import { ChatOpenAI } from "@langchain/openai";
import { env } from "../config/env.js";
import { IntentSchema, type Intent } from "./schemas.js";

const SYSTEM = `You are Naisu1 parser. Convert user text into ONE supported deterministic intent.
Rules:
- Return only schema fields.
- Use one of the supported patterns.
- If unclear, choose safest interpretation with risk=low and maxSlippageBps=50.
- sourceChain and assets must be lowercase strings.`;

const model = new ChatOpenAI({
  apiKey: env.OPENAI_API_KEY,
  model: env.MODEL,
  temperature: 0
});

const structured = model.withStructuredOutput(IntentSchema);

export async function parseIntent(message: string): Promise<Intent> {
  const parsed = await structured.invoke([
    { role: "system", content: SYSTEM },
    { role: "user", content: message }
  ]);

  return IntentSchema.parse({ ...parsed, intentRaw: message });
}
