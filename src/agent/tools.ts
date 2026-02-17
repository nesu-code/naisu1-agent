import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { getMemory, searchMemory, setMemory } from "./memory-store.js";
import { getSessionContext } from "./session-store.js";

export function buildAgentTools(params: { userId: string; sessionId: string }) {
  const { userId, sessionId } = params;

  return [
    new DynamicStructuredTool({
      name: "memory_set",
      description: "Persist an important user preference or fact.",
      schema: z.object({
        key: z.string().min(1),
        value: z.string().min(1)
      }),
      func: async ({ key, value }) => {
        const item = setMemory(userId, key, value);
        return JSON.stringify({ ok: true, item });
      }
    }),
    new DynamicStructuredTool({
      name: "memory_get",
      description: "Read one memory value by key.",
      schema: z.object({ key: z.string().min(1) }),
      func: async ({ key }) => {
        const item = getMemory(userId, key);
        return JSON.stringify({ ok: true, item });
      }
    }),
    new DynamicStructuredTool({
      name: "memory_search",
      description: "Search memory for related facts.",
      schema: z.object({
        query: z.string().min(1),
        limit: z.number().int().positive().max(10).default(5)
      }),
      func: async ({ query, limit }) => {
        const items = searchMemory(userId, query, limit);
        return JSON.stringify({ ok: true, items });
      }
    }),
    new DynamicStructuredTool({
      name: "session_context_get",
      description: "Get recent conversation context for this session.",
      schema: z.object({
        limit: z.number().int().positive().max(20).default(10)
      }),
      func: async ({ limit }) => {
        const messages = getSessionContext(sessionId, userId, limit);
        return JSON.stringify({ ok: true, messages });
      }
    })
  ];
}
