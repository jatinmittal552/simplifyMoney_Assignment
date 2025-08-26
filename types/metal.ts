export interface Metal {
  symbol: string;
  name: string;
  color: [string, string];
  unit: string;
}

export interface MetalPrice {
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  previousOpen: number;
  high: number;
  low: number;
  timestamp: string;
  volume?: number;
  marketCap?: number;
}