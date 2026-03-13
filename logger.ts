import Anthropic from "@anthropic-ai/sdk";
import { getMarketData } from "./market";
import { executeSwap, SwapResult } from "./swap";
import { logTrade } from "./logger";

const client = new Anthropic();

export interface AgentConfig {
  strategy: string;
  maxPerTrade: number;   // SOL
  maxPerSession: number; // SOL
  dryRun?: boolean;
  intervalMs?: number;
}

export interface TradeDecision {
  action: "buy" | "sell" | "hold";
  amount?: number;
  reasoning: string;
  confidence: "low" | "medium" | "high";
}

export class SolAgent {
  private config: AgentConfig;
  private sessionSpent = 0;
  private running = false;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  async run() {
    this.running = true;
    console.log("🤖 sol-agent-kit running...\n");

    while (this.running) {
      await this.tick();
      await sleep(this.config.intervalMs ?? 30_000);
    }
  }

  stop() {
    this.running = false;
  }

  private async tick() {
    const market = await getMarketData("SOL/USDC");
    const decision = await this.reason(market);

    console.log(`[${timestamp()}] Claude: ${decision.action.toUpperCase()} — ${decision.reasoning}`);

    if (decision.action === "hold") return;

    const amount = decision.amount ?? this.config.maxPerTrade;

    // Safety checks
    if (amount > this.config.maxPerTrade) {
      console.log(`[${timestamp()}] ⚠️  Amount ${amount} exceeds maxPerTrade ${this.config.maxPerTrade}. Skipping.`);
      return;
    }
    if (this.sessionSpent + amount > this.config.maxPerSession) {
      console.log(`[${timestamp()}] ⚠️  Session limit reached. Stopping.`);
      this.stop();
      return;
    }

    if (this.config.dryRun) {
      console.log(`[${timestamp()}] [DRY RUN] Would ${decision.action} ${amount} SOL`);
      return;
    }

    const result = await executeSwap({ action: decision.action, amount });
    this.sessionSpent += amount;

    logTrade({ decision, result, market, timestamp: new Date().toISOString() });
    console.log(`[${timestamp()}] ✅ ${decision.action} ${amount} SOL | tx: ${result.txHash}`);
  }

  private async reason(market: any): Promise<TradeDecision> {
    const prompt = `
You are an autonomous trading agent on Solana.

Your strategy:
${this.config.strategy}

Current market data:
${JSON.stringify(market, null, 2)}

Session spent so far: ${this.sessionSpent} SOL
Max per trade: ${this.config.maxPerTrade} SOL

Respond with JSON only:
{
  "action": "buy" | "sell" | "hold",
  "amount": number (SOL, optional),
  "reasoning": "one sentence explanation",
  "confidence": "low" | "medium" | "high"
}`;

    const res = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 256,
      messages: [{ role: "user", content: prompt }],
    });

    const text = (res.content[0] as Anthropic.TextBlock).text;
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean) as TradeDecision;
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function timestamp() {
  return new Date().toTimeString().slice(0, 8);
}
