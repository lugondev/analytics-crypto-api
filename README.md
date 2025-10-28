# Analytics Crypto API

A comprehensive Next.js 15 application providing cryptocurrency analytics with real-time market data, technical analysis, and professional API documentation.

## 🚀 Features

### CoinMarketCap Integration
- **Mobile-like API Access**: Authentic iOS app headers for better API access
- **Global Market Data**: Market cap, Fear & Greed index, BTC dominance
- **Cryptocurrency Listings**: Paginated listings with full market data
- **Trending Coins**: Real-time trending cryptocurrency data
- **Quote Data**: Detailed quotes for specific cryptocurrencies

### Binance Market Data
- **Funding Rates**: Real-time futures funding rate data
- **Candlestick Data**: OHLCV data for technical analysis
- **Order Book**: Market depth and liquidity data
- **Volume Statistics**: Trading volume analysis
- **Buy/Sell Pressure**: Market sentiment indicators

### Technical Analysis
- **Chart Analysis**: Technical indicators and pattern recognition
- **Real-time Processing**: Live market data analysis

### Professional Documentation
- **OpenAPI/Swagger**: Interactive API documentation
- **Type Safety**: Full TypeScript support with comprehensive interfaces
- **Live Demo**: Working examples with real market data

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript with strict type checking
- **Styling**: Tailwind CSS
- **Documentation**: Swagger UI with OpenAPI 3.0
- **Package Manager**: pnpm
- **Runtime**: React 19 Server Components

## 📚 API Documentation

Visit the following URLs when running the application:

- **API Overview**: http://localhost:3001/api-index
- **Interactive Documentation**: http://localhost:3001/api-docs
- **Live Demo**: http://localhost:3001/coinmarketcap
- **OpenAPI Spec**: http://localhost:3001/api/docs

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd analytics-crypto-api

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

The application will be available at `http://localhost:3000` (or next available port).

## 📖 API Endpoints

### CoinMarketCap APIs
```
GET /api/coinmarketcap/configs          # Global market configuration
GET /api/coinmarketcap/listings         # Cryptocurrency listings  
GET /api/coinmarketcap/trending         # Trending cryptocurrencies
GET /api/coinmarketcap/quotes           # Specific coin quotes
```

### Binance APIs  
```
GET /api/binance/funding-rate           # Futures funding rates
GET /api/binance/klines                 # Candlestick data
GET /api/binance/orderbook              # Order book depth
GET /api/binance/volume                 # Volume statistics
GET /api/binance/buy-sell               # Buy/sell pressure
```

### Market Data APIs
```
GET /api/top-marketcap                  # Top 10 cryptocurrencies
```

### Technical Analysis APIs
```
POST /api/ta/analyze                    # Technical analysis
```

## 🔧 Configuration

The application uses environment variables for configuration:

```env
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## 🎯 Key Features Implementation

### Mobile-like Headers
The CoinMarketCap service uses authentic iOS app headers to avoid rate limiting:

```typescript
// Authentic mobile headers
'user-agent': 'CoinMarketCap/61 CFNetwork/1312 Darwin/21.0.0'
'platform': 'iOS'
'appversion': '5.1.0'
// + randomized IPs and request IDs
```

### Type Safety
All APIs include comprehensive TypeScript interfaces:

```typescript
interface CMCConfigsData {
  metric: {
    marketCap: number;
    marketCapChangePercent: number;
  };
  fearGreed: {
    score: number;
    name: string;
  };
  // ... complete type definitions
}
```

### Error Handling
Robust error handling with proper HTTP status codes and user-friendly messages.

## 📱 Live Demo

The live demo showcases:
- Real-time market data display
- Interactive charts and statistics  
- Mobile-responsive design
- Professional UI components

## 🔗 Navigation

- **Dashboard** (`/`): Main analytics dashboard
- **API Overview** (`/api-index`): Complete API endpoint listing
- **CoinMarketCap Demo** (`/coinmarketcap`): Live market data demo
- **API Documentation** (`/api-docs`): Interactive Swagger UI

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## ⚠️ Disclaimer

This application is for educational and research purposes. Always respect API terms of service and rate limits when using external data sources.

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
