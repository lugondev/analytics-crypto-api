# Investment Decision Support Dashboard (Next.js)

A server-rendered dashboard that aggregates crypto market data from Binance and CoinGecko to aid investment decisions. Built with Next.js 16, React 19, TypeScript, and Tailwind CSS.

## Features
- Price chart with candlesticks and overlays:
  - EMA fast/slow
  - Bollinger Bands (period, k)
  - Swing highs/lows
  - RSI panel (toggle, adjustable period)
  - MACD panel (fast, slow, signal)
- URL-synced chart configuration for easy sharing:
  - showEMA, emaFast, emaSlow
  - showBB, bbPeriod, bbK
  - showRSI, rsiPeriod
  - macdFast, macdSlow, macdSignal
  - showSwing
- JSON Data Preview (hidden by default) with a toggle and shareable via `showJson` query.
- Funding rate (Binance Futures), spot volume windows, taker buy/sell distribution, orderbook liquidity metrics.
- Top 10 coins by market cap (CoinGecko) with 7d sparkline.
- TA summary generated server-side (trend/context flags, risk hints).

## Getting Started
Requirements: Node.js 18+ recommended.

Install and run development server:

```
npm install
npm run dev
```

Open the app at:
- http://localhost:3000 (Next.js will fall back to another port like 3003 if 3000 is in use)

Available scripts:
- `npm run dev` — start dev server
- `npm run build` — build for production
- `npm run start` — start production server
- `npm run lint` — lint codebase

## URL-Synced Controls
Most chart settings persist in the URL so you can share configured views:
- Example: `/?showEMA=1&emaFast=20&emaSlow=50&showBB=1&bbPeriod=20&bbK=2&showRSI=1&rsiPeriod=14&macdFast=12&macdSlow=26&macdSignal=9&showSwing=1`

JSON preview:
- Hidden by default. Toggle in UI, or append `showJson=1` to show.

## API Routes
All routes are provided under `app/api/`:

- `GET /api/binance/funding-rate?symbol=BTCUSDT`
- `GET /api/binance/volume?window=1h|24h|1w&symbol=BTCUSDT`
- `GET /api/binance/buy-sell?window=24h&symbol=BTCUSDT`
- `GET /api/binance/orderbook?symbol=BTCUSDT&limit=50`
- `GET /api/ta/analyze?symbol=BTCUSDT&interval=1h&limit=300`
- `GET /api/top-marketcap`

## Project Structure
- `app/page.tsx` — server-side composition and sections (Chart, TA, Funding, Volume, Orderbook, Top 10). Includes JSON preview toggle.
- `app/components/ChartPanel.tsx` — client chart, overlays, URL syncing, RSI/MACD panels.
- `app/components/SelectorControls.tsx` — symbol/interval/TA limit selectors.
- `app/components/JsonPreviewToggle.tsx` — checkbox that controls `showJson` query.
- `app/api/*` — data endpoints (Binance, TA analysis, CoinGecko).
- `lib/ta/*` — technical analysis helpers and summary builder.

## Notes
- JSON preview exists for quick debugging and truncates long content.
- Some values are computed server-side (TA summary) and visualized client-side.

## License
TBD.
