import type { ExecutionPlan } from "./planner.js";

export type ExecutionResult = {
  status: "success" | "failed";
  txHashes: string[];
  actualOutUsd: number;
  error?: string;
};

export async function simulatePlan(plan: ExecutionPlan): Promise<{ ok: true; expectedOutUsd: number }> {
  // Replace with real quote+simulation providers.
  const expectedOutUsd = Number((100 - plan.estimates.feesUsd).toFixed(2));
  return { ok: true, expectedOutUsd };
}

export async function executePlan(plan: ExecutionPlan): Promise<ExecutionResult> {
  // MVP stub - replace with chain adapters and real signer flow.
  const txHashes = plan.steps.map((step, idx) => `${step.fromChain}-${step.action}-${idx + 1}`);
  return {
    status: "success",
    txHashes,
    actualOutUsd: Number((100 - plan.estimates.feesUsd - 0.2).toFixed(2))
  };
}
