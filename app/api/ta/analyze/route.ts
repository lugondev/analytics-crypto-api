import { NextResponse } from 'next/server';
import { analyzeChart } from '../../../../lib/ta/analyzeChart.js';

export const dynamic = 'force-dynamic';

// Analyze chart from Binance OHLC and return indicators + summary
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'BTCUSDT';
    const interval = searchParams.get('interval') || '1h';
    const limit = Number(searchParams.get('limit') || '300');

    const url = `https://api.binance.com/api/v3.3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
    const resp = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json({ error: `Binance error ${resp.status}: ${text}` }, { status: resp.status });
    }
    const arr = await resp.json();
    const ohlc = arr.map((k: any) => ({
      time: k[0], open: Number(k[1]), high: Number(k[2]), low: Number(k[3]), close: Number(k[4]), volume: Number(k[5])
    }));

    const result = analyzeChart(ohlc);
    return NextResponse.json({ symbol, interval, limit, ohlc, ...result });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Internal Error' }, { status: 500 });
  }
}