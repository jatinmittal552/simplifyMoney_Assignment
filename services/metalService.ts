import { MetalPrice } from '@/types/metal';

class MetalService {
  
  async getMetalPrice(symbol: string): Promise<MetalPrice> {
    try {
      // Simulate realistic network delay
      await new Promise(resolve => setTimeout(resolve, Math.random() * 1500 + 800));
      
      // Mock data that simulates a real API response
      // In a real app, you would use: 
      // const response = await fetch(`${this.baseUrl}/${symbol}`);
      // const data = await response.json();
      
      const mockPrice = this.generateMockPrice(symbol);
      return mockPrice;
    } catch (error) {
      console.error('Error fetching metal price:', error);
      throw new Error('Failed to fetch metal price');
    }
  }

  private generateMockPrice(symbol: string): MetalPrice {
    const basePrices = {
      'XAU': 2050,  // Gold
      'XAG': 24,    // Silver
      'XPT': 980,   // Platinum
      'XPD': 1420,  // Palladium
      'CU': 3.85,   // Copper
      'AL': 0.89,   // Aluminum
      'ZN': 1.15,   // Zinc
      'NI': 7.20,   // Nickel
    };

    const basePrice = basePrices[symbol as keyof typeof basePrices] || 100;
    
    // Generate realistic price variations
    const variation = (Math.random() - 0.5) * 0.08; // ±4% variation
    const currentPrice = basePrice * (1 + variation);
    
    // Generate realistic daily changes
    const changePercent = (Math.random() - 0.5) * 6; // ±3% daily change
    const changeAmount = (currentPrice * changePercent) / 100;
    
    const previousClose = currentPrice - changeAmount;
    const previousOpen = previousClose * (1 + (Math.random() - 0.5) * 0.015);
    
    // Generate high/low values with realistic spreads
    const dayRange = Math.random() * 0.04 + 0.01; // 1-5% daily range
    const high = Math.max(currentPrice, previousOpen, previousClose) * (1 + dayRange);
    const low = Math.min(currentPrice, previousOpen, previousClose) * (1 - dayRange);

    // Add some randomness to make it feel more realistic
    const volume = Math.floor(Math.random() * 1000000) + 100000;
    const marketCap = currentPrice * volume;

    return {
      price: Math.max(0.01, currentPrice), // Ensure positive price
      change: changeAmount,
      changePercent,
      previousClose: Math.max(0.01, previousClose),
      previousOpen: Math.max(0.01, previousOpen),
      high: Math.max(0.01, high),
      low: Math.max(0.01, low),
      timestamp: new Date().toISOString(),
      volume,
      marketCap,
    };
  }

  // Method to get historical data (for future enhancements)
  async getHistoricalPrices(symbol: string, days: number = 7): Promise<MetalPrice[]> {
    const prices: MetalPrice[] = [];
    const now = new Date();
    
    for (let i = days; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      const mockPrice = this.generateMockPrice(symbol);
      mockPrice.timestamp = date.toISOString();
      prices.push(mockPrice);
    }
    
    return prices;
  }
}

export const metalService = new MetalService();