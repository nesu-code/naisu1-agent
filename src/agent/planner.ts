import type { Intent } from "./schemas.js";

export type PlanStep = {
  id: string;
  action: "swap" | "bridge" | "lend" | "withdraw";
  protocol: string;
  fromChain: string;
  toChain?: string;
  assetIn: string;
  assetOut: string;
};

export type ExecutionPlan = {
  planHash: string;
  summary: string;
  steps: PlanStep[];
  estimates: {
    feesUsd: number;
    slippageBps: number;
    etaSec: number;
  };
};

const PLAN_BY_PATTERN: Record<Intent["pattern"], (intent: Intent) => PlanStep[]> = {
  bridge_lend: (i) => [
    { id: "s1", action: "bridge", protocol: "sunrise", fromChain: i.sourceChain, toChain: "solana", assetIn: i.sourceAsset, assetOut: "usdc" },
    { id: "s2", action: "lend", protocol: "kamino", fromChain: "solana", assetIn: "usdc", assetOut: "k-usdc" }
  ],
  bridge_swap: (i) => [
    { id: "s1", action: "bridge", protocol: "sunrise", fromChain: i.sourceChain, toChain: "solana", assetIn: i.sourceAsset, assetOut: "usdc" },
    { id: "s2", action: "swap", protocol: "jupiter", fromChain: "solana", assetIn: "usdc", assetOut: i.targetAsset ?? "sol" }
  ],
  bridge_only: (i) => [
    { id: "s1", action: "bridge", protocol: "sunrise", fromChain: i.sourceChain, toChain: "solana", assetIn: i.sourceAsset, assetOut: i.sourceAsset }
  ],
  swap_bridge_lend: (i) => [
    { id: "s1", action: "swap", protocol: "uniswap", fromChain: i.sourceChain, assetIn: i.sourceAsset, assetOut: i.targetAsset ?? "usdc" },
    { id: "s2", action: "bridge", protocol: "sunrise", fromChain: i.sourceChain, toChain: "solana", assetIn: i.targetAsset ?? "usdc", assetOut: "usdc" },
    { id: "s3", action: "lend", protocol: "kamino", fromChain: "solana", assetIn: "usdc", assetOut: "k-usdc" }
  ],
  exit_solana: (i) => [
    { id: "s1", action: "withdraw", protocol: "kamino", fromChain: "solana", assetIn: i.sourceAsset, assetOut: "usdc" },
    { id: "s2", action: "bridge", protocol: "sunrise", fromChain: "solana", toChain: i.destinationChain, assetIn: "usdc", assetOut: "usdc" }
  ]
};

export function buildPlan(intent: Intent): ExecutionPlan {
  const steps = PLAN_BY_PATTERN[intent.pattern](intent);
  const planBasis = JSON.stringify({ intent, steps });
  const planHash = Buffer.from(planBasis).toString("base64url").slice(0, 22);

  return {
    planHash,
    summary: `${intent.pattern} from ${intent.sourceChain} to ${intent.destinationChain}`,
    steps,
    estimates: {
      feesUsd: Number((0.8 + steps.length * 0.4).toFixed(2)),
      slippageBps: Math.min(intent.maxSlippageBps, 50),
      etaSec: 25 * steps.length
    }
  };
}
