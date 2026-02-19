/**
 * Macro Features Calculation Engine
 * Calculates economic surprise indices and macro metrics for XAUUSD prediction
 */

export interface EconomicSurpriseData {
  cpi?: number;
  nfp?: number;
  pce?: number;
  claims?: number;
  unemployment?: number;
}

export interface MacroFeatures {
  msi: number; // Macro Surprise Index
  its: number; // Inflation Trend Score
  lds: number; // Labor Deterioration Score
  fppi: number; // Fed Policy Pressure Index
  ryp: number; // Real Yield Proxy
  pcf: number; // Price Confirmation Factor
  timestamp: string;
}

/**
 * Calculate economic surprise percentage
 * (Actual - Forecast) / |Forecast|
 */
export function calculateSurprise(actual: number, forecast: number): number {
  if (forecast === 0) return 0;
  return ((actual - forecast) / Math.abs(forecast)) * 100;
}

/**
 * Z-score normalization
 * (value - mean) / stdDev
 */
export function zScore(values: number[]): number[] {
  if (values.length === 0) return [];
  
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return values.map(() => 0);
  return values.map((x) => (x - mean) / stdDev);
}

/**
 * Weighted Macro Surprise Index (MSI)
 * 0.35·CPI + 0.25·NFP + 0.20·PCE + 0.10·Claims + 0.10·Unemployment
 */
export function calculateMSI(surprises: EconomicSurpriseData): number {
  const weights = {
    cpi: 0.35,
    nfp: 0.25,
    pce: 0.2,
    claims: 0.1,
    unemployment: 0.1
  };

  let msi = 0;
  if (surprises.cpi !== undefined)
    msi += surprises.cpi * weights.cpi;
  if (surprises.nfp !== undefined)
    msi += surprises.nfp * weights.nfp;
  if (surprises.pce !== undefined)
    msi += surprises.pce * weights.pce;
  if (surprises.claims !== undefined)
    msi += surprises.claims * weights.claims;
  if (surprises.unemployment !== undefined)
    msi += surprises.unemployment * weights.unemployment;

  return msi;
}

/**
 * Inflation Trend Score (ITS)
 * Linear regression slope of CPI over 3 months (normalized)
 */
export function calculateITS(cpiHistory: number[]): number {
  if (cpiHistory.length < 2) return 0;

  // Simple linear regression: slope
  const n = cpiHistory.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const y = cpiHistory;

  const xMean = x.reduce((a, b) => a + b, 0) / n;
  const yMean = y.reduce((a, b) => a + b, 0) / n;

  const numerator = x.reduce((sum, xi, i) => sum + (xi - xMean) * (y[i] - yMean), 0);
  const denominator = x.reduce((sum, xi) => sum + Math.pow(xi - xMean, 2), 0);

  if (denominator === 0) return 0;
  return numerator / denominator;
}

/**
 * Labor Deterioration Score (LDS)
 * z(Claims) + z(Unemployment) - z(NFP)
 * Uses z-scores for normalization
 */
export function calculateLDS(
  claimsHistory: number[],
  unemploymentHistory: number[],
  nfpHistory: number[]
): number {
  const claimsZ = zScore(claimsHistory);
  const unemploymentZ = zScore(unemploymentHistory);
  const nfpZ = zScore(nfpHistory);

  const lastIdx = Math.max(
    claimsZ.length,
    unemploymentZ.length,
    nfpZ.length
  ) - 1;

  const claims = claimsZ[lastIdx] || 0;
  const unemployment = unemploymentZ[lastIdx] || 0;
  const nfp = nfpZ[lastIdx] || 0;

  return claims + unemployment - nfp;
}

/**
 * Fed Policy Pressure Index (FPPI)
 * 0.5·ITS + 0.3·MSI + 0.2·LDS
 * Measures upward pressure on policy rates (inverse to gold)
 */
export function calculateFPPI(
  its: number,
  msi: number,
  lds: number
): number {
  return 0.5 * its + 0.3 * msi + 0.2 * lds;
}

/**
 * Real Yield Proxy (RYP)
 * -FPPI (inverse relationship with gold)
 * Positive RYP = higher real yields = bearish for gold
 * Negative RYP = lower real yields = bullish for gold
 */
export function calculateRYP(fppi: number): number {
  return -fppi;
}

/**
 * Price Confirmation Factor (PCF)
 * (Close_W - EMA_12W) / ATR_12W
 * Measures price strength relative to volatility
 */
export function calculatePCF(
  currentClose: number,
  ema12: number,
  atr12: number
): number {
  if (atr12 === 0) return 0;
  return (currentClose - ema12) / atr12;
}

/**
 * Simple EMA calculation
 * EMA = (Close - EMA_prev) * multiplier + EMA_prev
 */
export function calculateEMA(values: number[], period: number): number {
  if (values.length === 0) return 0;
  if (values.length === 1) return values[0];

  const multiplier = 2 / (period + 1);
  let ema = values[0];

  for (let i = 1; i < values.length; i++) {
    ema = (values[i] - ema) * multiplier + ema;
  }

  return ema;
}

/**
 * Average True Range (ATR) calculation
 */
export function calculateATR(
  highs: number[],
  lows: number[],
  closes: number[],
  period: number = 14
): number {
  if (highs.length < period) return 0;

  const trueRanges: number[] = [];

  for (let i = 0; i < highs.length; i++) {
    let tr: number;

    if (i === 0) {
      tr = highs[i] - lows[i];
    } else {
      const h_l = highs[i] - lows[i];
      const h_c = Math.abs(highs[i] - closes[i - 1]);
      const l_c = Math.abs(lows[i] - closes[i - 1]);
      tr = Math.max(h_l, h_c, l_c);
    }

    trueRanges.push(tr);
  }

  // Calculate ATR using EMA of true ranges
  return calculateEMA(trueRanges.slice(-period), period);
}

/**
 * Compile all macro features into single object
 */
export function compileMacroFeatures(
  cpiSurprise: number,
  nfpSurprise: number,
  pceSurprise: number,
  claimsSurprise: number,
  unemploymentSurprise: number,
  cpiHistory: number[],
  claimsHistory: number[],
  unemploymentHistory: number[],
  nfpHistory: number[],
  currentClose: number,
  ema12: number,
  atr12: number,
  timestamp: string
): MacroFeatures {
  const msi = calculateMSI({
    cpi: cpiSurprise,
    nfp: nfpSurprise,
    pce: pceSurprise,
    claims: claimsSurprise,
    unemployment: unemploymentSurprise
  });

  const its = calculateITS(cpiHistory);
  const lds = calculateLDS(claimsHistory, unemploymentHistory, nfpHistory);
  const fppi = calculateFPPI(its, msi, lds);
  const ryp = calculateRYP(fppi);
  const pcf = calculatePCF(currentClose, ema12, atr12);

  return {
    msi,
    its,
    lds,
    fppi,
    ryp,
    pcf,
    timestamp
  };
}
