import type { Intent } from "../agent/schemas.js";

export class PolicyError extends Error {}

const ALLOWED_SOURCE_CHAINS = new Set(["ethereum", "arbitrum", "base", "solana"]);
const ALLOWED_DESTINATION_CHAINS = new Set(["solana", "ethereum", "arbitrum", "base"]);

export function enforcePolicy(intent: Intent): void {
  if (!ALLOWED_SOURCE_CHAINS.has(intent.sourceChain.toLowerCase())) {
    throw new PolicyError(`Unsupported source chain: ${intent.sourceChain}`);
  }

  if (!ALLOWED_DESTINATION_CHAINS.has(intent.destinationChain.toLowerCase())) {
    throw new PolicyError(`Unsupported destination chain: ${intent.destinationChain}`);
  }

  if (intent.maxSlippageBps > 100 && intent.risk === "low") {
    throw new PolicyError("Low risk mode must use maxSlippageBps <= 100");
  }

  if (intent.amount > 5000) {
    throw new PolicyError("MVP limit exceeded: amount must be <= 5000");
  }
}
