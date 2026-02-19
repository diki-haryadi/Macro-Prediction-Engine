import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data.db');
const db = new Database(dbPath);

// Read XAUUSD data from JSON
const xauusdPath = path.join(process.cwd(), 'data', 'XAUUSD_D1.json');

interface XAUUSDData {
  time: number[];
  open: number[];
  high: number[];
  low: number[];
  close: number[];
  volume?: number[];
}

function loadXAUUSDData(): XAUUSDData {
  try {
    const data = JSON.parse(fs.readFileSync(xauusdPath, 'utf-8'));
    return {
      time: data.time || [],
      open: data.open || [],
      high: data.high || [],
      low: data.low || [],
      close: data.close || [],
      volume: data.volume || []
    };
  } catch (e) {
    console.warn('XAUUSD data file not found, using empty data');
    return { time: [], open: [], high: [], low: [], close: [], volume: [] };
  }
}

function unixToDatetime(unixSeconds: number): string {
  const date = new Date(unixSeconds * 1000);
  return date.toISOString();
}

async function seedXAUUSD() {
  const data = loadXAUUSDData();
  
  if (data.time.length === 0) {
    console.log('No XAUUSD data to seed');
    return;
  }

  const insertPrice = db.prepare(`
    INSERT OR REPLACE INTO price_data (timeframe, timestamp, open, high, low, close, volume)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertBatch = db.transaction((bars: any[]) => {
    for (const bar of bars) {
      insertPrice.run(bar);
    }
  });

  const bars = [];
  for (let i = 0; i < data.time.length; i++) {
    bars.push([
      'D1',
      unixToDatetime(data.time[i]),
      data.open[i],
      data.high[i],
      data.low[i],
      data.close[i],
      data.volume?.[i] || 0
    ]);
  }

  insertBatch(bars);
  
  console.log(`✓ Seeded ${bars.length} XAUUSD D1 bars`);
}

async function createSampleEconomicEvents() {
  const insertEvent = db.prepare(`
    INSERT OR REPLACE INTO economic_events 
    (id, event_name, event_date, country, category, forecast_value, actual_value, importance)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const events = [
    {
      id: 'cpi-2024-01',
      name: 'CPI YoY',
      date: '2024-01-10',
      country: 'US',
      category: 'Inflation',
      forecast: 3.1,
      actual: 3.1,
      importance: 3
    },
    {
      id: 'nfp-2024-01',
      name: 'Non-Farm Payroll',
      date: '2024-01-12',
      country: 'US',
      category: 'Employment',
      forecast: 200000,
      actual: 216000,
      importance: 3
    },
    {
      id: 'pce-2024-01',
      name: 'PCE YoY',
      date: '2024-01-12',
      country: 'US',
      category: 'Inflation',
      forecast: 2.9,
      actual: 2.8,
      importance: 2
    }
  ];

  for (const event of events) {
    insertEvent.run(
      event.id,
      event.name,
      new Date(event.date).toISOString(),
      event.country,
      event.category,
      event.forecast,
      event.actual,
      event.importance
    );
  }

  console.log(`✓ Created ${events.length} sample economic events`);
}

// Run seeds
console.log('Seeding database...');
seedXAUUSD();
createSampleEconomicEvents();
console.log('✓ Database seed complete');

db.close();
