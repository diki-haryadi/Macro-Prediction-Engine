/**
 * XAUUSD Forecast Models
 * Multi-horizon prediction engine for gold price regimes
 */

export type Horizon = 'weekly' | 'monthly' | 'yearly';
export type BiasType = 'bullish' | 'bearish' | 'neutral';
export type TrendType = 'uptrend' | 'downtrend' | 'range';
export type RegimeType =
  | 'bull_cycle'
  | 'peak'
  | 'early_easing'
  | 'liquidity_expansion';

export interface WeeklyForecast {
  bias: BiasType;
  confidence: number; // 0-100
}

export interface MonthlyForecast {
  trend: TrendType;
  strength: number; // 0-100
}

export interface YearlyForecast {
  regime: RegimeType;
  probability: number; // 0-100
}

export interface CompleteForecast {
  weekly: WeeklyForecast;
  monthly: MonthlyForecast;
  yearly: YearlyForecast;
  timestamp: string;
}

/**
 * Weekly Bias Forecast
 * sign(FPPI_latest + Δ PCF_5day)
 * Output: Bullish/Bearish/Neutral + confidence %
 */
export function forecastWeekly(
  fppi: number,
  pcfCurrent: number,
  pcf5DayAgo: number
): WeeklyForecast {
  const pcfChange = pcfCurrent - pcf5DayAgo;
  const signal = fppi + pcfChange;

  let bias: BiasType;
  let confidence: number;

  if (signal > 0.5) {
    bias = 'bullish';
    confidence = Math.min(85, 50 + Math.abs(signal) * 10);
  } else if (signal < -0.5) {
    bias = 'bearish';
    confidence = Math.min(85, 50 + Math.abs(signal) * 10);
  } else {
    bias = 'neutral';
    confidence = 50 + (1 - Math.abs(signal)) * 20;
  }

  return {
    bias,
    confidence: Math.round(confidence)
  };
}

/**
 * Monthly Trend Forecast
 * MA_4(FPPI) + MA_4(PCF)
 * Output: Trend direction + strength score (0-100)
 */
export function forecastMonthly(
  fppiHistory: number[],
  pcfHistory: number[]
): MonthlyForecast {
  // Calculate 4-period moving average
  const getMA4 = (values: number[]) => {
    if (values.length < 4) {
      return values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
    }
    return values
      .slice(-4)
      .reduce((a, b) => a + b, 0) / 4;
  };

  const fppiMA4 = getMA4(fppiHistory);
  const pcfMA4 = getMA4(pcfHistory);
  const compositeScore = fppiMA4 * 0.6 + pcfMA4 * 0.4; // Weighted by importance

  let trend: TrendType;
  let strength: number;

  if (compositeScore > 0.3) {
    trend = 'uptrend';
    strength = Math.min(95, 50 + Math.abs(compositeScore) * 15);
  } else if (compositeScore < -0.3) {
    trend = 'downtrend';
    strength = Math.min(95, 50 + Math.abs(compositeScore) * 15);
  } else {
    trend = 'range';
    strength = 50 + (1 - Math.abs(compositeScore)) * 15;
  }

  return {
    trend,
    strength: Math.round(strength)
  };
}

/**
 * Yearly Regime Forecast (Macro Cycle)
 * Uses logistic regression σ(1.8·FPPI_6M + 1.2·ITS + 0.8·LDS)
 * Output: Bull Cycle / Peak / Early Easing / Liquidity Expansion + probability
 */
export function forecastYearly(
  fppi6M: number,
  its: number,
  lds: number
): YearlyForecast {
  // Logistic function (sigmoid)
  const sigmoid = (x: number): number => 1 / (1 + Math.exp(-x));

  // Calculate composite macro pressure index
  const macroPressure = 1.8 * fppi6M + 1.2 * its + 0.8 * lds;
  const pressureProbability = sigmoid(macroPressure) * 100;

  // Map to regime based on macro pressure
  let regime: RegimeType;
  let probability: number;

  if (macroPressure < -0.8) {
    // Low pressure: Liquidity Expansion
    regime = 'liquidity_expansion';
    probability = Math.min(95, pressureProbability + 40);
  } else if (macroPressure < -0.2) {
    // Moderate low: Early Easing
    regime = 'early_easing';
    probability = Math.min(90, pressureProbability + 20);
  } else if (macroPressure < 0.5) {
    // Neutral/Moderate: Peak
    regime = 'peak';
    probability = Math.round((pressureProbability + 100 - pressureProbability) / 2);
  } else {
    // High pressure: Bull Cycle (paradoxically bullish for gold when inflation expectations high)
    regime = 'bull_cycle';
    probability = Math.min(95, 100 - pressureProbability / 2 + 30);
  }

  return {
    regime,
    probability: Math.round(Math.min(95, Math.max(5, probability)))
  };
}

/**
 * Generate complete forecast for all horizons
 */
export function generateCompleteForecast(
  fppiCurrent: number,
  fppi6MAgo: number,
  itsCurrent: number,
  ldsCurrent: number,
  pcfCurrent: number,
  pcf5DayAgo: number,
  fppiHistory: number[],
  pcfHistory: number[],
  timestamp: string
): CompleteForecast {
  // Calculate 6-month FPPI average
  const fppi6M = fppiHistory.length > 0
    ? fppiHistory.slice(-26).reduce((a, b) => a + b, 0) / Math.min(26, fppiHistory.length)
    : fppiCurrent;

  return {
    weekly: forecastWeekly(fppiCurrent, pcfCurrent, pcf5DayAgo),
    monthly: forecastMonthly(fppiHistory, pcfHistory),
    yearly: forecastYearly(fppi6M, itsCurrent, ldsCurrent),
    timestamp
  };
}

/**
 * Interpret forecast regime to human-readable description
 */
export function regimeDescription(regime: RegimeType): string {
  const descriptions: Record<RegimeType, string> = {
    bull_cycle:
      'High inflation expectations drive safe haven demand for gold.',
    peak:
      'Plateau phase: Mixed signals between inflation and policy tightening.',
    early_easing:
      'Central banks shift to easing, supporting gold prices.',
    liquidity_expansion:
      'Accommodative policy with ample liquidity favors gold.'
  };
  return descriptions[regime];
}
