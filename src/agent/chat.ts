import { AIMessage, HumanMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { env } from "../config/env.js";
import { buildAgentTools } from "./tools.js";
import { appendSessionMessage, getSessionContext, getOrCreateSession } from "./session-store.js";

const SYSTEM_PROMPT = `You are Naisu1 assistant.
Principles:
- Keep responses practical and concise.
- Use tools for memory/session context when useful.
- Never invent transaction outcomes.
- If uncertain, state assumptions clearly.`;

const baseModel = new ChatOpenAI({
  apiKey: env.OPENAI_API_KEY,
  model: env.MODEL,
  temperature: 0.2
});

export async function runAgentChat(input: { message: string; sessionId: string; userId: string }) {
  const { message, sessionId, userId } = input;

  getOrCreateSession(sessionId, userId);
  const sessionHistory = getSessionContext(sessionId, userId, 10);

  const tools = buildAgentTools({ userId, sessionId });
  const toolMap = new Map(tools.map((tool) => [tool.name, tool]));
  const model = baseModel.bindTools(tools);

  const messages = [
    new SystemMessage(SYSTEM_PROMPT),
    ...sessionHistory.map((m) => (m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content))),
    new HumanMessage(message)
  ];

  let finalText = "";

  for (let i = 0; i < 3; i += 1) {
    const ai = await model.invoke(messages);
    messages.push(ai);

    if (!ai.tool_calls?.length) {
      finalText = typeof ai.content === "string" ? ai.content : JSON.stringify(ai.content);
      break;
    }

    for (const call of ai.tool_calls) {
      const tool = toolMap.get(call.name);
      if (!tool) continue;
      const result = await (tool as any).invoke(call.args ?? {});
      messages.push(
        new ToolMessage({
          tool_call_id: call.id ?? call.name,
          content: typeof result === "string" ? result : JSON.stringify(result)
        })
      );
    }
  }

  appendSessionMessage(sessionId, userId, { role: "user", content: message });
  appendSessionMessage(sessionId, userId, { role: "assistant", content: finalText || "Acknowledged." });

  return {
    sessionId,
    message: finalText || "Acknowledged."
  };
}
