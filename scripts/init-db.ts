import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Drop existing tables if they exist (for clean initialization)
db.exec(`
  DROP TABLE IF EXISTS forecast_results;
  DROP TABLE IF EXISTS macro_features;
  DROP TABLE IF EXISTS price_data;
  DROP TABLE IF EXISTS economic_events;
`);

// Create economic_events table
db.exec(`
  CREATE TABLE economic_events (
    id TEXT PRIMARY KEY,
    event_name TEXT NOT NULL,
    event_date DATETIME NOT NULL,
    country TEXT NOT NULL,
    category TEXT NOT NULL,
    previous_value REAL,
    forecast_value REAL,
    actual_value REAL,
    surprise_percent REAL,
    importance INTEGER DEFAULT 2,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX idx_events_date ON economic_events(event_date);
  CREATE INDEX idx_events_country ON economic_events(country);
  CREATE INDEX idx_events_category ON economic_events(category);
`);

// Create price_data table
db.exec(`
  CREATE TABLE price_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timeframe TEXT NOT NULL,
    timestamp DATETIME NOT NULL,
    open REAL NOT NULL,
    high REAL NOT NULL,
    low REAL NOT NULL,
    close REAL NOT NULL,
    volume INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(timeframe, timestamp)
  );

  CREATE INDEX idx_price_timeframe ON price_data(timeframe);
  CREATE INDEX idx_price_timestamp ON price_data(timestamp);
`);

// Create macro_features table
db.exec(`
  CREATE TABLE macro_features (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    feature_date DATETIME NOT NULL,
    msi REAL,
    its REAL,
    lds REAL,
    fppi REAL,
    ryp REAL,
    pcf REAL,
    cpi_surprise REAL,
    nfp_surprise REAL,
    pce_surprise REAL,
    claims_surprise REAL,
    unemployment_surprise REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(feature_date)
  );

  CREATE INDEX idx_features_date ON macro_features(feature_date);
`);

// Create forecast_results table
db.exec(`
  CREATE TABLE forecast_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    forecast_date DATETIME NOT NULL,
    horizon TEXT NOT NULL,
    bias TEXT,
    trend TEXT,
    regime TEXT,
    confidence_percent REAL,
    explanation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(forecast_date, horizon)
  );

  CREATE INDEX idx_forecast_date ON forecast_results(forecast_date);
  CREATE INDEX idx_forecast_horizon ON forecast_results(horizon);
`);

console.log(`✓ Database initialized at ${dbPath}`);
db.close();
