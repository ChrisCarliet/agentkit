// market.ts — fetch price + basic indicators
export interface MarketData {
  pair: string;
  price: number;
  change24h: number;
  volume24h: number;
  rsi?: number;
  fetchedAt: string;
}

export async function getMarketData(pair: string): Promise<MarketData> {
  // In production: fetch from Birdeye or CoinGecko
  // For demo: returns mock data
  const price = 142 + Math.random() * 10 - 5;
  return {
    pair,
    price: parseFloat(price.toFixed(2)),
    change24h: parseFloat((Math.random() * 10 - 5).toFixed(2)),
    volume24h: Math.floor(800_000_000 + Math.random() * 200_000_000),
    rsi: parseFloat((25 + Math.random() * 50).toFixed(1)),
    fetchedAt: new Date().toISOString(),
  };
}
