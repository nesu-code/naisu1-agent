import type { Intent } from "./schemas.js";
import type { ExecutionPlan } from "./planner.js";
import type { ExecutionResult } from "./executor.js";

export type ProofOfIntentReceipt = {
  intentRaw: string;
  intentParsed: Intent;
  constraints: {
    risk: Intent["risk"];
    maxSlippageBps: number;
  };
  planHash: string;
  simulation: {
    expectedOutUsd: number;
  };
  txProofs: string[];
  outcome: {
    status: ExecutionResult["status"];
    actualOutUsd: number;
    expectedVsActualDeltaUsd: number;
  };
  createdAt: string;
};

export function buildReceipt(params: {
  intent: Intent;
  plan: ExecutionPlan;
  expectedOutUsd: number;
  execution: ExecutionResult;
}): ProofOfIntentReceipt {
  const { intent, plan, expectedOutUsd, execution } = params;

  return {
    intentRaw: intent.intentRaw,
    intentParsed: intent,
    constraints: {
      risk: intent.risk,
      maxSlippageBps: intent.maxSlippageBps
    },
    planHash: plan.planHash,
    simulation: { expectedOutUsd },
    txProofs: execution.txHashes,
    outcome: {
      status: execution.status,
      actualOutUsd: execution.actualOutUsd,
      expectedVsActualDeltaUsd: Number((execution.actualOutUsd - expectedOutUsd).toFixed(2))
    },
    createdAt: new Date().toISOString()
  };
}
