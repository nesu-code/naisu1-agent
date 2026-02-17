# naisu1-agent-api (LangChain TS scaffold)

Production-minded scaffold for **Naisu1 Sentinel**:
- deterministic intent parsing (LLM -> strict schema)
- policy-gated execution flow
- simple plan/simulate/execute pipeline
- basic session/context memory for chat
- tool-enabled agent loop (memory + session tools)
- Proof-of-Intent (PoI) receipt output

> This is an MVP scaffold, not mainnet-safe infra yet.

## Stack
- TypeScript + Fastify
- LangChain (`@langchain/openai`)
- Zod schemas for strict contracts

## Quick start

```bash
cd naisu1-agent-api
cp .env.example .env
# set OPENAI_API_KEY
npm install
npm run dev
```

Server default: `http://localhost:8787`

## API

### `GET /health`
Healthcheck.

### `POST /v1/agent/chat`
Runs a tool-enabled chat loop with per-user memory and per-session context.

Request:
```json
{
  "message": "remember my preferred risk is low",
  "sessionId": "optional-session-id",
  "userId": "jar"
}
```

Response:
```json
{
  "ok": true,
  "sessionId": "...",
  "message": "Got it — I’ll default to low risk."
}
```

### `POST /v1/agent/execute`
Runs parse -> policy -> plan -> simulate -> execute -> receipt.

Request:
```json
{
  "message": "I have 0.1 ETH on Arbitrum. Move it to Solana and earn yield with low risk"
}
```

Response (shape):
```json
{
  "ok": true,
  "intent": { "pattern": "bridge_lend", "...": "..." },
  "plan": { "planHash": "...", "steps": [] },
  "receipt": {
    "intentRaw": "...",
    "planHash": "...",
    "txProofs": [],
    "outcome": { "status": "success" }
  }
}
```

## Project structure

```txt
src/
  agent/
    schemas.ts         # contracts
    intent-parser.ts   # LangChain structured output
    planner.ts         # deterministic template planner
    executor.ts        # simulation + execution stubs
    receipt.ts         # Proof-of-Intent builder
    chat.ts            # tool-enabled agent chat loop
    tools.ts           # LangChain tools (memory + context)
    memory-store.ts    # basic user memory store (in-memory)
    session-store.ts   # basic session/context store (in-memory)
  domain/
    policy.ts          # guardrails / policy checks
  config/
    env.ts             # typed env loading
  server.ts            # Fastify entrypoint
```

## Next steps (recommended)
- Replace execution stubs with real chain adapters (Uniswap/Jupiter/Sunrise)
- Add wallet signing flow (non-custodial, scoped approvals)
- Persist receipts + anchor receipt hash to Solana PDA
- Add retries/fallbacks and detailed failure taxonomy
- Add tests for parser determinism and policy enforcement
