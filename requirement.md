Di bawah ini adalah **Blueprint Lengkap** untuk membuat **Web-Based XAUUSD Macro Prediction Engine** berbasis data news + candlestick historis.

Ini bukan sekadar “AI tebak harga”, tetapi **Macro-Quant Decision System** yang membaca:
➡ perubahan ekonomi → perubahan ekspektasi Fed → perubahan real yield → arah emas.

---

# 🧠 1. TUJUAN SISTEM

Sistem memprediksi **3 Horizon**:

| Horizon | Output                                         |
| ------- | ---------------------------------------------- |
| Weekly  | Tactical Bias (Bullish / Bearish / Neutral)    |
| Monthly | Directional Trend                              |
| Yearly  | Macro Regime (Easing Cycle / Tightening Cycle) |

---

# 📊 2. REQUIREMENT DATA

## A. ECONOMIC DATA (WAJIB)

Ambil dari Investing.com / FRED / manual scraping.

| Data                  | Field Minimum                    |
| --------------------- | -------------------------------- |
| CPI                   | date, actual, forecast, previous |
| Core CPI              | same                             |
| NFP                   | same                             |
| Unemployment          | same                             |
| Jobless Claims        | actual                           |
| PCE                   | actual, forecast                 |
| FOMC Rate             | actual                           |
| Fed Funds Expectation | probability                      |

Format tabel:

```text
economic_events
--------------
date
event_type
actual
forecast
previous
importance
```

---

## B. MARKET DATA (OHLC)

Minimal:

| TF | Kegunaan             |
| -- | -------------------- |
| M1 | volatility structure |
| H1 | news reaction        |
| H4 | swing confirmation   |
| D1 | macro validation     |
| W1 | regime detection     |

Schema:

```text
price_data
----------
timestamp
open
high
low
close
volume
timeframe
```

---

# 📐 3. FEATURE ENGINEERING (RUMUS WAJIB)

## 3.1 ECONOMIC SURPRISE (per event)

[
Surprise = \frac{Actual - Forecast}{|Forecast|}
]

---

## 3.2 WEIGHTED MACRO SURPRISE INDEX (MSI)

[
MSI_t =
0.35·CPI_s +
0.25·NFP_s +
0.20·PCE_s +
0.10·Claims_s +
0.10·Unemployment_s
]

Ini menggambarkan **shock terhadap ekspektasi Fed**.

---

## 3.3 INFLATION TREND SCORE (ITS)

Gunakan slope 3 bulan:

[
ITS = LinearRegression(CPI_{last3})
]

Negative slope = disinflation.

---

## 3.4 LABOR DETERIORATION SCORE (LDS)

[
LDS =
z(Claims) +
z(Unemployment) -
z(NFP)
]

Kalau naik → ekonomi melemah.

---

## 3.5 FED POLICY PRESSURE INDEX (FPPI)

Model utama:

[
FPPI =
0.5·ITS +
0.3·MSI +
0.2·LDS
]

Interpretasi:

```text
FPPI > 0  → easing pressure
FPPI < 0  → tightening pressure
```

---

## 3.6 REAL YIELD PROXY (RYP)

Gold sangat inverse terhadap ini:

[
RYP = -FPPI
]

---

## 3.7 PRICE CONFIRMATION FACTOR (PCF)

Gunakan trend statistik:

[
PCF =
\frac{Close_{W} - EMA_{12W}}{ATR_{12W}}
]

---

# 🔮 4. FORECAST MODEL

## WEEKLY MODEL

[
WeeklyBias =
sign(FPPI_{latest} + ΔPCF_{5day})
]

---

## MONTHLY MODEL

[
MonthlyTrend =
MA_{4}(FPPI) + MA_{4}(PCF)
]

---

## YEARLY REGIME CLASSIFIER

Gunakan logistic:

[
P(BullCycle) =
σ(1.8·FPPI_{6M} + 1.2·ITS + 0.8·LDS)
]

---

# 🤖 5. PROMPTING AI INTERPRETATION LAYER

Gunakan LLM hanya untuk **explainability**, bukan prediksi.

### MASTER PROMPT

```text
You are a macro trading analyst system.

Input Variables:
- Macro Surprise Index (MSI)
- Inflation Trend Score (ITS)
- Labor Deterioration Score (LDS)
- Fed Policy Pressure Index (FPPI)
- Price Confirmation Factor (PCF)

Tasks:
1. Determine if monetary policy expectation is shifting toward:
   {Tightening, Peak, Early Easing, Liquidity Expansion}

2. Output directional probability for XAUUSD:
   Weekly, Monthly, Yearly.

3. Explain the transmission mechanism from macro → yield → gold.

Rules:
- Never predict price levels.
- Only produce probabilistic directional bias.
- Justify using macro transmission logic.
```

---

# 🖥️ 6. TECH STACK YANG DIREKOMENDASIKAN

## Backend

* Python (FastAPI)
* Pandas / NumPy
* Statsmodels / Scikit-learn

## Data Storage

* PostgreSQL (time-series)
* TimescaleDB (optional)

## Frontend

* Next.js / React
* TradingView Charting Library
* Recharts / D3.js

## Scheduler

* Airflow / Cron (update data otomatis)

---

# 🧩 7. WEB FEATURE YANG HARUS ADA

## Dashboard Macro State

Menampilkan:

* FPPI Gauge
* Inflation Trend
* Labor Stress
* Gold Regime Status

---

## Forecast Panel

```text
Weekly Bias   : Bullish (63%)
Monthly Trend : Transition → Uptrend
Yearly Regime : Early Easing Cycle
```

---

## Historical Backtest Viewer

User bisa pilih tanggal:
→ lihat data macro saat itu
→ lihat reaksi gold.

---

## Event Impact Analyzer

Klik CPI tertentu → sistem tampilkan:

* surprise score
* gold reaction
* apakah regime berubah.

---

# 🔄 8. DATA PIPELINE

```text
Fetch Economic Data → Normalize → Calculate Surprise
Fetch OHLC → Aggregate Multi-TF
Merge Timeline
Generate Features
Run Forecast Engine
Store Result
Serve via API
Render Dashboard
```

---

# 📈 9. VALIDATION METHOD

Gunakan:

* Walk-forward testing
* Regime accuracy (bukan pip accuracy)

Metric:

[
DirectionalAccuracy = CorrectBias / TotalEvents
]

Target realistis:

```text
60–70% regime accuracy already very strong.
```

---

# 🎯 10. OUTPUT YANG BENAR (REALISTIC EXPECTATION)

Sistem ini tidak akan bilang:

```text
Gold akan ke 2500 minggu depan ❌
```

Tapi akan bilang:

```text
Macro pressure shifting dovish →
probability of sustained upside increasing ✔
```

Itu yang digunakan hedge fund.

---

Jika kamu mau lanjut implementasi, saya bisa bantu:

* buatkan struktur repo + API spec,
* atau contoh script feature calculation pertama.


source data
1. IHK Amerika Serikat
```
curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/69/occurrences?domain_id=54&limit=1000' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://id.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://id.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'

  response:
  {
    "next_page_cursor": null,
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 69,
            "occurrence_id": 542637,
            "occurrence_time": "2026-03-11T12:30:00Z",
            "precision": 1,
            "preliminary": false,
            "previous": 0.2,
            "reference_period": "Feb",
            "revised_to_previous": "neutral",
            "unit": "%"
        }
    ]}
    ```
   2. U.S. Nonfarm Payrolls
   ```
   curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/227/occurrences?domain_id=1&limit=1000' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://www.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://www.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'

  response
  {
    "next_page_cursor": null,
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 227,
            "occurrence_id": 542321,
            "occurrence_time": "2026-03-06T13:30:00Z",
            "precision": 0,
            "preliminary": false,
            "previous": 130,
            "reference_period": "Feb",
            "revised_to_previous": "neutral",
            "unit": "K"
        }]}
   ```

   3. U.S. Private Nonfarm Payrolls
   ```
   curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/528/occurrences?domain_id=1&limit=100' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://www.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://www.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'

  response
  {
    "next_page_cursor": "eyJ0aW1lIjoiMjAxNy0xMi0wOFQxMzozMDowMFoiLCJpZCI6MzU4MDc0fQ==",
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 528,
            "occurrence_id": 542320,
            "occurrence_time": "2026-03-06T13:30:00Z",
            "precision": 0,
            "preliminary": false,
            "previous": 172,
            "reference_period": "Feb",
            "revised_to_previous": "neutral",
            "unit": "K"
        }]}
   ```
   4. U.S. Initial Jobless Claims
   ```
   curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/294/occurrences?domain_id=1&limit=1000' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://www.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://www.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
  response
  {
    "next_page_cursor": "eyJ0aW1lIjoiMjAwMy0wMy0wMVQwOTowMDowMFoiLCJpZCI6MTAzNTEwfQ==",
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 294,
            "occurrence_id": 542399,
            "occurrence_time": "2026-02-26T13:30:00Z",
            "precision": 0,
            "preliminary": false,
            "revised_to_previous": "neutral",
            "unit": "K"
        }]}
   ```
   5. U.S. Consumer Price Index (CPI) YoY
   ```
   curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/733/occurrences?domain_id=1&limit=1000' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://www.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://www.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
   {
    "next_page_cursor": null,
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 733,
            "occurrence_id": 542638,
            "occurrence_time": "2026-03-11T12:30:00Z",
            "precision": 1,
            "preliminary": false,
            "previous": 2.4,
            "reference_period": "Feb",
            "revised_to_previous": "neutral",
            "unit": "%"
        }]}
   ```
   6. Fed Interest Rate Decision
   ```
   curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/168/occurrences?domain_id=1&limit=1000' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://www.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://www.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
  response 
  {
    "next_page_cursor": null,
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 168,
            "occurrence_id": 516974,
            "occurrence_time": "2026-12-09T19:00:00Z",
            "precision": 2,
            "preliminary": false,
            "revised_to_previous": "neutral",
            "unit": "%"
        }]}
   ```
   7. U.S. ADP Nonfarm Employment Change
   ```
   curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/1/occurrences?domain_id=1&limit=1000' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://www.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://www.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
  response 
  {
    "next_page_cursor": null,
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 1,
            "occurrence_id": 542170,
            "occurrence_time": "2026-03-04T13:15:00Z",
            "precision": 0,
            "preliminary": false,
            "previous": 22,
            "reference_period": "Feb",
            "revised_to_previous": "neutral",
            "unit": "K"
        }]}
   ```
   8. U.S. PCE Price index YoY
   ```
   curl 'https://endpoints.investing.com/pd-instruments/v1/calendars/economic/events/906/occurrences?domain_id=1&limit=1000' \
  -H 'accept: */*' \
  -H 'accept-language: en-US,en;q=0.7' \
  -H 'origin: https://www.investing.com' \
  -H 'priority: u=1, i' \
  -H 'referer: https://www.investing.com/' \
  -H 'sec-ch-ua: "Chromium";v="142", "Brave";v="142", "Not_A Brand";v="99"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-site' \
  -H 'sec-gpc: 1' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
  response
  {
    "next_page_cursor": null,
    "occurrences": [
        {
            "actual_to_forecast": "neutral",
            "event_id": 906,
            "forecast": 2.9,
            "occurrence_id": 541286,
            "occurrence_time": "2026-02-20T13:30:00Z",
            "precision": 1,
            "preliminary": false,
            "previous": 2.8,
            "reference_period": "Dec",
            "revised_to_previous": "neutral",
            "unit": "%"
        }]}
   ```