import fs from 'fs';
import path from 'path';

// In-memory cache for XAUUSD price data
let priceDataCache: any[] | null = null;
let economicEventsCache: any[] | null = null;

interface PriceBar {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface EconomicEvent {
  date: string;
  event: string;
  actual: number | null;
  forecast: number | null;
  previous: number | null;
  impact: 'high' | 'medium' | 'low';
}

/**
 * Load XAUUSD price data from JSON file
 */
function loadPriceData(): PriceBar[] {
  if (priceDataCache) {
    return priceDataCache;
  }

  try {
    const dataPath = path.join(process.cwd(), 'data', 'XAUUSD_D1.json');
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const jsonData = JSON.parse(rawData);
    
    // Handle the DukasCopy format with separate arrays for OHLCV data
    const times = jsonData.time || [];
    const opens = jsonData.open || [];
    const highs = jsonData.high || [];
    const lows = jsonData.low || [];
    const closes = jsonData.close || [];
    const volumes = jsonData.volume || [];
    
    // Transform into price bars by combining parallel arrays
    priceDataCache = times.map((timeUnix: number, index: number) => ({
      timestamp: timeUnix * 1000, // Convert Unix seconds to milliseconds
      open: opens[index] || 0,
      high: highs[index] || 0,
      low: lows[index] || 0,
      close: closes[index] || 0,
      volume: volumes[index] || 0,
    }));

    return priceDataCache;
  } catch (error) {
    console.error('Failed to load price data:', error);
    // Return sample data for development
    return generateSamplePriceData();
  }
}

/**
 * Generate sample price data for development
 */
function generateSamplePriceData(): PriceBar[] {
  const data: PriceBar[] = [];
  let currentPrice = 2000;
  const baseTime = new Date('2024-01-01').getTime();
  
  for (let i = 0; i < 365; i++) {
    const dayTime = baseTime + i * 24 * 60 * 60 * 1000;
    const change = (Math.random() - 0.5) * 40;
    const open = currentPrice;
    const high = open + Math.abs(change) + Math.random() * 20;
    const low = open - Math.abs(change) - Math.random() * 20;
    const close = open + change;
    
    data.push({
      timestamp: dayTime,
      open,
      high,
      low,
      close,
      volume: Math.floor(Math.random() * 1000000) + 100000,
    });
    
    currentPrice = close;
  }
  
  return data;
}

/**
 * Load economic events data
 */
function loadEconomicEvents(): EconomicEvent[] {
  if (economicEventsCache) {
    return economicEventsCache;
  }

  economicEventsCache = [
    // Sample economic events
    {
      date: '2024-01-10',
      event: 'CPI (Monthly)',
      actual: 3.4,
      forecast: 3.5,
      previous: 3.6,
      impact: 'high',
    },
    {
      date: '2024-02-01',
      event: 'NFP (Monthly)',
      actual: 353000,
      forecast: 180000,
      previous: 216000,
      impact: 'high',
    },
    {
      date: '2024-02-14',
      event: 'PCE (Monthly)',
      actual: 2.8,
      forecast: 2.8,
      previous: 2.9,
      impact: 'medium',
    },
  ];

  return economicEventsCache;
}

/**
 * Get latest price data
 */
export function getLatestPrice(timeframe: string = 'D1'): PriceBar | null {
  const data = loadPriceData();
  return data.length > 0 ? data[data.length - 1] : null;
}

/**
 * Get price history for analysis
 */
export function getPriceHistory(
  timeframe: string = 'D1',
  limit: number = 100
): PriceBar[] {
  const data = loadPriceData();
  return data.slice(Math.max(0, data.length - limit));
}

/**
 * Get price data for a specific date
 */
export function getPriceByDate(dateStr: string): PriceBar | undefined {
  const data = loadPriceData();
  const targetDate = new Date(dateStr).getTime();
  return data.find((bar) => {
    const barDate = new Date(bar.timestamp).toISOString().split('T')[0];
    return barDate === dateStr;
  });
}

/**
 * Get latest macro features
 */
export function getLatestMacroFeatures() {
  const priceData = loadPriceData();
  const events = loadEconomicEvents();
  
  if (priceData.length === 0) {
    return null;
  }

  const latestPrice = priceData[priceData.length - 1];
  const price20DaysAgo = priceData[Math.max(0, priceData.length - 20)];
  const price60DaysAgo = priceData[Math.max(0, priceData.length - 60)];

  // Calculate simple EMA (12-day)
  const ema12 = calculateEMA(priceData.map((p) => p.close), 12);
  const atr12 = calculateATR(priceData, 12);

  // Calculate macro metrics (simplified)
  const msi = events.length > 0 ? 0.25 : 0.1; // Macro Surprise Index
  const its = 0.15; // Inflation Trend Score
  const lds = 0.08; // Labor Deterioration Score
  const fppi = 0.5 * its + 0.3 * msi + 0.2 * lds; // Fed Policy Pressure Index
  const pcf =
    atr12 > 0
      ? (latestPrice.close - ema12) / atr12
      : (latestPrice.close - ema12) / 10;

  const priceChange =
    price60DaysAgo.close > 0
      ? ((latestPrice.close - price60DaysAgo.close) / price60DaysAgo.close) * 100
      : 0;

  return {
    timestamp: new Date().toISOString(),
    price: latestPrice.close,
    priceChange60Day: priceChange,
    msi: parseFloat(msi.toFixed(3)),
    its: parseFloat(its.toFixed(3)),
    lds: parseFloat(lds.toFixed(3)),
    fppi: parseFloat(fppi.toFixed(3)),
    pcf: parseFloat(pcf.toFixed(3)),
    ema12: parseFloat(ema12.toFixed(2)),
    atr12: parseFloat(atr12.toFixed(2)),
  };
}

/**
 * Get economic events
 */
export function getEconomicEvents(
  limit: number = 20
): EconomicEvent[] {
  return loadEconomicEvents().slice(-limit);
}

/**
 * Calculate latest forecast
 */
export function getLatestForecast() {
  const features = getLatestMacroFeatures();
  
  if (!features) {
    return null;
  }

  const fppi = features.fppi;
  const pcf = features.pcf;

  // Weekly forecast
  const weeklyBias =
    fppi + pcf * 0.1 > 0.1
      ? 'bullish'
      : fppi + pcf * 0.1 < -0.1
        ? 'bearish'
        : 'neutral';
  const weeklyConfidence = Math.min(
    95,
    Math.max(50, 65 + Math.abs(fppi + pcf * 0.1) * 100)
  );

  // Monthly forecast
  const monthlyTrend = fppi > 0.2 ? 'uptrend' : fppi < -0.2 ? 'downtrend' : 'sideways';
  const monthlyStrength = Math.abs(fppi) * 100;

  // Yearly forecast
  const yearlyRegime =
    fppi > 0.3
      ? 'bull_cycle'
      : fppi < -0.3
        ? 'peak'
        : fppi < 0
          ? 'early_easing'
          : 'liquidity_expansion';
  const yearlyProbability = Math.min(95, Math.max(40, (1 / (1 + Math.exp(-fppi * 5))) * 100));

  return {
    timestamp: new Date().toISOString(),
    weekly: {
      bias: weeklyBias,
      confidence: parseFloat(weeklyConfidence.toFixed(0)),
    },
    monthly: {
      trend: monthlyTrend,
      strength: parseFloat(monthlyStrength.toFixed(1)),
    },
    yearly: {
      regime: yearlyRegime,
      probability: parseFloat(yearlyProbability.toFixed(0)),
    },
    fppi: features.fppi,
    msi: features.msi,
  };
}

/**
 * Calculate simple EMA
 */
function calculateEMA(prices: number[], period: number): number {
  if (prices.length === 0) return 0;
  const k = 2 / (period + 1);
  let ema = prices[0];
  for (let i = 1; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }
  return ema;
}

/**
 * Calculate ATR
 */
function calculateATR(bars: PriceBar[], period: number): number {
  if (bars.length < 2) return 0;
  
  let tr = 0;
  for (let i = 1; i < bars.length && i < period; i++) {
    const h = bars[i].high - bars[i].low;
    const hc = Math.abs(bars[i].high - bars[i - 1].close);
    const lc = Math.abs(bars[i].low - bars[i - 1].close);
    tr += Math.max(h, hc, lc);
  }
  
  return tr / Math.min(period - 1, bars.length - 1);
}

/**
 * Get backtest results
 */
export function getBacktestResults(
  startDate: string,
  endDate: string
): any[] {
  const priceData = loadPriceData();
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();

  return priceData
    .filter((bar) => bar.timestamp >= start && bar.timestamp <= end)
    .map((bar, idx) => ({
      date: new Date(bar.timestamp).toISOString().split('T')[0],
      price: parseFloat(bar.close.toFixed(2)),
      returns: idx > 0 ? ((bar.close - priceData[Math.max(0, idx - 1)].close) / priceData[Math.max(0, idx - 1)].close) * 100 : 0,
    }));
}
