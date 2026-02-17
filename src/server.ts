import Fastify from "fastify";
import { env } from "./config/env.js";
import { ChatRequestSchema } from "./agent/schemas.js";
import { parseIntent } from "./agent/intent-parser.js";
import { enforcePolicy, PolicyError } from "./domain/policy.js";
import { buildPlan } from "./agent/planner.js";
import { executePlan, simulatePlan } from "./agent/executor.js";
import { buildReceipt } from "./agent/receipt.js";
import { runAgentChat } from "./agent/chat.js";

const app = Fastify({ logger: true });

app.get("/health", async () => ({ ok: true, service: "naisu1-agent-api" }));

app.post("/v1/agent/chat", async (req, reply) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.code(400).send({ ok: false, error: parsed.error.flatten() });
  }

  const sessionId = parsed.data.sessionId ?? crypto.randomUUID();

  try {
    const result = await runAgentChat({
      message: parsed.data.message,
      sessionId,
      userId: parsed.data.userId
    });

    return { ok: true, ...result };
  } catch (error) {
    req.log.error({ err: error }, "chat_failed");
    return reply.code(500).send({ ok: false, error: "Internal server error" });
  }
});

app.post("/v1/agent/execute", async (req, reply) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.code(400).send({ ok: false, error: parsed.error.flatten() });
  }

  try {
    const intent = await parseIntent(parsed.data.message);
    enforcePolicy(intent);

    const plan = buildPlan(intent);
    const simulation = await simulatePlan(plan);
    const execution = await executePlan(plan);
    const receipt = buildReceipt({
      intent,
      plan,
      expectedOutUsd: simulation.expectedOutUsd,
      execution
    });

    return {
      ok: true,
      intent,
      plan,
      receipt
    };
  } catch (error) {
    if (error instanceof PolicyError) {
      return reply.code(422).send({ ok: false, error: error.message });
    }

    req.log.error({ err: error }, "execution_failed");
    return reply.code(500).send({ ok: false, error: "Internal server error" });
  }
});

app.listen({ port: env.PORT, host: "0.0.0.0" });
