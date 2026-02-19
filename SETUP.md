# XAUUSD Macro Prediction Engine - Setup Guide

## Overview

This is an institutional-grade macro analysis and prediction system for gold prices. It combines economic surprise indicators, technical analysis, and LLM-powered explainability to provide multi-horizon forecasts for XAUUSD.

**Key Features:**
- 7 macro metrics (MSI, ITS, LDS, FPPI, RYP, PCF + Price Confirmation)
- Multi-horizon forecasting (weekly, monthly, yearly)
- Real-time macro state dashboard
- Economic event timeline and impact analysis
- Historical backtesting capability
- AI-powered macro narratives

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

This installs:
- **better-sqlite3**: Local database for price & macro data
- **ai** + **@ai-sdk/groq**: LLM integration for macro explanations
- **recharts**: Chart visualization
- **shadcn/ui**: Pre-built UI components

### 2. Initialize Database

```bash
npx ts-node scripts/init-db.ts
```

This creates:
- `economic_events` table (CPI, NFP, Claims, etc.)
- `price_data` table (OHLC bars)
- `macro_features` table (calculated metrics)
- `forecast_results` table (predictions)

### 3. Seed Historical Data

```bash
npx ts-node scripts/seed-xauusd.ts
```

This loads:
- 5,209 daily XAUUSD bars from `data/XAUUSD_D1.json`
- Sample economic events (expandable with API data)

### 4. Set Environment Variables

Create `.env.local` in the project root:

```env
# Groq API Key (for LLM explanations)
GROQ_API_KEY=your-groq-api-key-here
```

Get a free Groq API key at: https://console.groq.com/

### 5. Run the Development Server

```bash
pnpm dev
```

Navigate to `http://localhost:3000` to view the dashboard.

## Project Structure

```
/app
  /api
    /macro-data           # GET latest macro metrics
    /forecast             # GET multi-horizon predictions
  /backtest              # Historical date picker
  /event-impact          # Economic event analyzer
  /metrics               # Detailed metric charts
  page.tsx               # Main dashboard
  layout.tsx             # App root

/lib
  macro-features.ts      # Calculate 7 macro indices
  forecast-models.ts     # Weekly/Monthly/Yearly models
  db.ts                  # Database queries & mutations
  llm.ts                 # AI narrative generation

/components/dashboard
  dashboard-layout.tsx   # Header & navigation
  macro-state-panel.tsx  # FPPI, ITS, LDS, RYP gauges
  forecast-panel.tsx     # Weekly/Monthly/Yearly cards
  price-chart.tsx        # XAUUSD price + FPPI overlay
  economic-timeline.tsx  # Upcoming events list

/scripts
  init-db.ts            # Create all tables
  seed-xauusd.ts        # Load historical data

/data
  XAUUSD_D1.json        # 5209 daily bars (provided)
```

## Core Calculations

### 1. Weighted Macro Surprise Index (MSI)
```
MSI = 0.35·CPI + 0.25·NFP + 0.20·PCE + 0.10·Claims + 0.10·Unemployment
```
Measures aggregate economic surprise across major data releases.

### 2. Inflation Trend Score (ITS)
Linear regression slope of CPI over 3 months.
- Positive = Inflation rising
- Negative = Inflation falling

### 3. Labor Deterioration Score (LDS)
```
LDS = z(Claims) + z(Unemployment) - z(NFP)
```
Positive = Labor market weakening (recession risk).

### 4. Fed Policy Pressure Index (FPPI)
```
FPPI = 0.5·ITS + 0.3·MSI + 0.2·LDS
```
Composite measure of upward policy pressure.
- Positive FPPI = Hawkish (bearish for gold, higher real yields)
- Negative FPPI = Dovish (bullish for gold, lower real yields)

### 5. Real Yield Proxy (RYP)
```
RYP = -FPPI
```
Inverse relationship: Lower real yields → Gold bullish.

### 6. Price Confirmation Factor (PCF)
```
PCF = (Close_W - EMA_12W) / ATR_12W
```
Measures price strength relative to volatility.

## Forecast Models

### Weekly Bias
```
Signal = FPPI_latest + Δ PCF_5day
```
- Positive = Bullish (50-85% confidence)
- Negative = Bearish
- Near zero = Neutral

### Monthly Trend
```
Composite = MA_4(FPPI)·0.6 + MA_4(PCF)·0.4
```
- Uptrend, Downtrend, or Range

### Yearly Regime
```
Pressure = 1.8·FPPI_6M + 1.2·ITS + 0.8·LDS
Regime = σ(Pressure)  // Logistic sigmoid
```
Maps to macro cycle:
1. **Bull Cycle**: High inflation expectations
2. **Peak**: Transition phase
3. **Early Easing**: Policy pivot beginning
4. **Liquidity Expansion**: Accommodative environment

## API Endpoints

### GET /api/macro-data
Returns latest macro metrics:
```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "macroFeatures": {
    "msi": 0.18,
    "its": 0.05,
    "lds": -0.12,
    "fppi": 0.08,
    "ryp": -0.08,
    "pcf": 0.25
  },
  "priceData": {
    "timestamp": "2024-01-15T21:00:00Z",
    "close": 2058.50,
    "high": 2065.30,
    "low": 2052.10,
    "open": 2055.00
  }
}
```

### GET /api/forecast
Returns multi-horizon predictions:
```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "forecast": {
    "weekly": {
      "bias": "bullish",
      "confidence": 63
    },
    "monthly": {
      "trend": "uptrend",
      "strength": 52
    },
    "yearly": {
      "regime": "early_easing",
      "probability": 71
    }
  },
  "explanation": "Dovish macro backdrop..."
}
```

## Extending the System

### Add Real Economic Data

Update `scripts/seed-xauusd.ts` to fetch from Investing.com:

```typescript
// Example: Replace hardcoded events with API calls
const events = await fetch('https://api.investing.com/economic-calendar')
  .then(r => r.json());

for (const event of events) {
  saveEvent({
    id: event.id,
    eventName: event.name,
    eventDate: event.date,
    forecastValue: event.forecast,
    actualValue: event.actual,
    surprise: (event.actual - event.forecast) / event.forecast * 100
  });
}
```

### Enable Daily Updates

Add a cron job or scheduled API route:

```typescript
// app/api/cron/update-features.ts
export async function POST() {
  // Fetch new economic data
  // Calculate new macro features
  // Save to database
  // Generate new forecasts
  // Trigger LLM explanation
}
```

### Custom LLM Provider

Change the model in `lib/llm.ts`:

```typescript
// Use OpenAI instead of Groq
import { openai } from '@ai-sdk/openai';

const { text } = await generateText({
  model: openai('gpt-4'),
  prompt,
  ...
});
```

## Performance Tuning

- **Database Indexing**: Already optimized with indices on timestamps, countries, categories
- **Caching**: API routes use `Cache-Control: no-store` for real-time updates
- **Chart Rendering**: Recharts efficiently handles 60+ bars; consider aggregation for 1000+
- **LLM Calls**: Cache narratives to avoid repeated API calls

## Troubleshooting

**Issue: "No data available" error**
- Run `scripts/init-db.ts` then `scripts/seed-xauusd.ts`
- Verify `data/XAUUSD_D1.json` exists

**Issue: LLM narratives not generating**
- Check `GROQ_API_KEY` in `.env.local`
- System falls back to rule-based narratives if API fails

**Issue: Charts not rendering**
- Clear browser cache
- Ensure Recharts installed: `pnpm install recharts`

## Next Steps

1. **Connect Real Data**: Integrate Investing.com or FRED API for live economic data
2. **Backtesting**: Implement historical accuracy metrics across different macro regimes
3. **Notifications**: Add alerts when forecast changes significantly
4. **Mobile App**: Build React Native version for on-the-go monitoring
5. **Risk Management**: Add portfolio-level hedging recommendations

## Support

For issues or questions:
1. Check the `/metrics` page for detailed calculations
2. Review `lib/macro-features.ts` for formula implementations
3. Refer to plan file at `/v0_plans/practical-route.md`

---

**Disclaimer**: This system explains macro relationships to gold prices but does NOT make absolute price predictions. Use as part of a broader research framework, not as sole trading signal. Past performance does not guarantee future results.
