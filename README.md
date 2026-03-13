![](.github/banner.png)

# sol-agent-kit

> Toolkit to build autonomous AI trading agents on Solana. Inspired by droyd.ai — your own version, your own rules.

Give Claude a Solana wallet and a strategy. The agent monitors prices, reasons about market conditions, and executes swaps autonomously on Jupiter/Raydium.

---

## ✨ Features

- **Claude-powered reasoning** — agent thinks before it trades, not just rules
- **Jupiter swap integration** — best price routing across Solana DEXes
- **Real-time price feeds** — Birdeye + CoinGecko data
- **Spending limits** — set max SOL per trade and per session
- **Full trade log** — every decision saved with reasoning

---

## 📦 Install

```bash
git clone https://github.com/youruser/sol-agent-kit
cd sol-agent-kit
npm install
cp .env.example .env
```

---

## ⚙️ Setup

```env
ANTHROPIC_API_KEY=sk-ant-...
SOLANA_PRIVATE_KEY=your_base58_private_key
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
MAX_SOL_PER_TRADE=0.1
MAX_SOL_PER_SESSION=0.5
```

---

## 🚀 Usage

```typescript
import { SolAgent } from "./src/agent";

const agent = new SolAgent({
  strategy: "Buy SOL when RSI drops below 35. Sell when it hits 65. Never risk more than 0.1 SOL per trade.",
  maxPerTrade: 0.1,
  maxPerSession: 0.5,
});

await agent.run();
```

```
🤖 sol-agent-kit running...

[09:14:02] Fetching SOL/USDC price... $142.30
[09:14:03] Claude reasoning: RSI is 31.2, below threshold of 35. Volume is up 12% vs 24h avg. Conditions met.
[09:14:04] Executing swap: 0.05 SOL → USDC
[09:14:05] ✅ Swap confirmed | tx: 3xK9p...Wm2
[09:14:05] Position logged to trades.json
```

---

## 🔍 How it works

```
Fetch price + market data every 30s
        ↓
Send data + strategy to Claude
        ↓
Claude reasons: buy / sell / hold + why
        ↓
If action: check spending limits
        ↓
Execute swap via Jupiter API
        ↓
Log trade with full reasoning trace
```

---

## 🛡️ Safety

- Hard spending limits enforced before every trade
- Claude must justify each action — no blind execution
- Paper trading mode available (set `DRY_RUN=true`)
- Trade log saved locally for full audit trail

---

## 📁 Structure

```
sol-agent-kit/
├── src/
│   ├── agent.ts       — main agent loop
│   ├── market.ts      — price feeds and market data
│   ├── swap.ts        — Jupiter swap execution
│   └── logger.ts      — trade logging
├── examples/
│   └── basic-strategy.ts
└── package.json
```

---

## 📄 License

MIT
