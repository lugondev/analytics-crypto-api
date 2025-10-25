// Demo: run analysis from raw OHLC (and optional Binance fetch)
import { analyzeChart } from './analyzeChart.js';

// Generate sample OHLC
function genSample(n = 250, start = 50000) {
  const out = [];
  let price = start;
  for (let i = 0; i < n; i++) {
    const drift = (Math.random() - 0.5) * 200;
    const open = price;
    const close = Math.max(100, open + drift + (Math.random() - 0.5) * 100);
    const high = Math.max(open, close) + Math.random() * 80;
    const low = Math.min(open, close) - Math.random() * 80;
    const volume = 1000 + Math.random() * 500;
    out.push({ time: i, open, high, low, close, volume });
    price = close;
  }
  return out;
}

// Optionally fetch Binance klines (spot)
async function fetchBinance(symbol = 'BTCUSDT', interval = '1h', limit = 300) {
  const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
  const resp = await fetch(url, { headers: { Accept: 'application/json' } });
  const arr = await resp.json();
  return arr.map(k => ({
    time: k[0], open: Number(k[1]), high: Number(k[2]), low: Number(k[3]), close: Number(k[4]), volume: Number(k[5])
  }));
}

async function main() {
  const useBinance = false; // set true to fetch real data
  const ohlc = useBinance ? await fetchBinance('BTCUSDT', '1h', 300) : genSample(300);
  const result = analyzeChart(ohlc);
  console.log('Summary:', result.summaryText);
  console.log('JSON sample:', JSON.stringify({ trend: result.trend, contextFlags: result.contextFlags, risk: result.risk, sr: result.supportResistance }, null, 2));
}

main().catch(err => console.error(err));