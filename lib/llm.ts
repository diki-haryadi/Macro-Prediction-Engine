import { generateText } from 'ai';

export interface MacroNarrativeInput {
  fppi: number;
  msi: number;
  its: number;
  lds: number;
  weeklyBias: string;
  monthlyTrend: string;
  yearlyRegime: string;
  latestPrice: number;
  priceChange: number;
}

/**
 * Generate macro narrative using LLM
 * Provides AI-powered explanation of current macro state and implications for gold
 */
export async function generateMacroNarrative(
  input: MacroNarrativeInput
): Promise<string> {
  try {
    const prompt = `
You are an expert macroeconomic analyst specializing in commodity markets, particularly gold (XAUUSD).

Current Market State:
- FPPI (Fed Policy Pressure Index): ${input.fppi.toFixed(3)} (${input.fppi > 0 ? 'Hawkish' : 'Dovish'})
- MSI (Macro Surprise Index): ${input.msi.toFixed(3)}
- ITS (Inflation Trend Score): ${input.its.toFixed(3)} (${input.its > 0 ? 'Inflation Rising' : 'Inflation Falling'})
- LDS (Labor Deterioration Score): ${input.lds.toFixed(3)} (${input.lds > 0 ? 'Labor Weakening' : 'Labor Stable'})

Current Forecasts:
- Weekly Bias: ${input.weeklyBias}
- Monthly Trend: ${input.monthlyTrend}
- Yearly Regime: ${input.yearlyRegime}

Price Action:
- Latest Price: $${input.latestPrice.toFixed(2)}/oz
- Recent Change: ${input.priceChange > 0 ? '+' : ''}${input.priceChange.toFixed(2)}

Provide a concise 2-3 sentence macro narrative that:
1. Explains the current economic environment (hawkish vs dovish)
2. Connects this to gold price dynamics (safe haven, real yields, etc.)
3. Hints at the directional bias for the period

Be professional and institutional in tone. Focus on macro drivers, not price predictions.
Do NOT mention specific price targets. Emphasize regimes and directional bias.
`;

    const { text } = await generateText({
      model: 'groq/mixtral-8x7b-32768',
      prompt,
      temperature: 0.7,
      maxTokens: 150
    });

    return text;
  } catch (error) {
    console.error('Error generating macro narrative:', error);
    // Fallback to rule-based narrative
    return generateRuleBasedNarrative(input);
  }
}

/**
 * Fallback rule-based narrative generation
 */
function generateRuleBasedNarrative(input: MacroNarrativeInput): string {
  const narratives: string[] = [];

  // Hawkish vs Dovish
  if (input.fppi > 0.5) {
    narratives.push(
      'Hawkish macro environment with upward policy pressure suggests headwinds for gold as real yields rise.'
    );
  } else if (input.fppi < -0.5) {
    narratives.push(
      'Dovish macro backdrop supports gold prices as real yield expectations decline, enhancing safe-haven appeal.'
    );
  } else {
    narratives.push('Mixed macro signals create a balanced environment with two-way risks for gold.');
  }

  // Inflation trend
  if (input.its > 0.2) {
    narratives.push('Rising inflation expectations reinforce gold demand as an inflation hedge.');
  } else if (input.its < -0.2) {
    narratives.push('Declining inflation trend may reduce some inflation hedge demand for gold.');
  }

  // Labor market
  if (input.lds > 0.5) {
    narratives.push('Labor market softening raises recession concerns, supporting gold as a risk-off asset.');
  }

  return narratives.join(' ');
}

/**
 * Generate event impact explanation
 */
export async function generateEventExplanation(
  eventName: string,
  surprise: number,
  priceMove: number
): Promise<string> {
  try {
    const prompt = `
You are a financial analyst explaining how an economic release moved gold prices.

Event: ${eventName}
Economic Surprise: ${surprise > 0 ? '+' : ''}${surprise.toFixed(1)}% (higher than expected)
Gold Price Move: ${priceMove > 0 ? '+' : ''}${priceMove.toFixed(0)} pips (${priceMove > 0 ? 'up' : 'down'})

Provide a single sentence explaining the relationship between the surprise and gold's reaction.
Focus on the macro mechanism (real yields, safe haven, policy expectations, etc.).
`;

    const { text } = await generateText({
      model: 'groq/mixtral-8x7b-32768',
      prompt,
      temperature: 0.6,
      maxTokens: 80
    });

    return text;
  } catch (error) {
    console.error('Error generating event explanation:', error);
    return `${eventName} moved gold by ${priceMove} pips based on market repricing of macro expectations.`;
  }
}
