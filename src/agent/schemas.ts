import { z } from "zod";

export const RiskLevelSchema = z.enum(["low", "medium", "high"]);

export const IntentSchema = z.object({
  pattern: z.enum([
    "bridge_lend",
    "bridge_swap",
    "bridge_only",
    "swap_bridge_lend",
    "exit_solana"
  ]),
  sourceChain: z.string(),
  destinationChain: z.string().default("solana"),
  sourceAsset: z.string(),
  targetAsset: z.string().optional(),
  amount: z.number().positive(),
  risk: RiskLevelSchema.default("low"),
  maxSlippageBps: z.number().int().min(1).max(300).default(50),
  intentRaw: z.string()
});

export type Intent = z.infer<typeof IntentSchema>;

export const ChatRequestSchema = z.object({
  message: z.string().min(1),
  sessionId: z.string().optional(),
  userId: z.string().default("anonymous")
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;
