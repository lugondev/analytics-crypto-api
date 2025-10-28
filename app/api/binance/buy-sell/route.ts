import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Compute taker buy vs sell volume ratios using Binance spot klines
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'BTCUSDT';
    const window = searchParams.get('window') || '24h'; // 1h, 24h, 1w

    let interval = '1h';
    let limit = 24;
    if (window === '1h') { interval = '1h'; limit = 1; }
    else if (window === '24h') { interval = '1h'; limit = 24; }
    else if (window === '1w') { interval = '1d'; limit = 7; }

    const url = `https://api.binance.com/api/v3.3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
    const resp = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json({ error: `Binance error ${resp.status}: ${text}` }, { status: resp.status });
    }
    const klines = await resp.json();
    // kline format: [ openTime, open, high, low, close, volume(base), closeTime, quoteAssetVolume, trades, takerBuyBase, takerBuyQuote, ignore ]
    const totalBase = klines.reduce((sum: number, k: any) => sum + Number(k[5]), 0);
    const takerBuyBase = klines.reduce((sum: number, k: any) => sum + Number(k[9]), 0);
    const takerSellBase = Math.max(0, totalBase - takerBuyBase);
    const buyRatio = totalBase > 0 ? takerBuyBase / totalBase : 0;
    const sellRatio = totalBase > 0 ? takerSellBase / totalBase : 0;

    return NextResponse.json({
      symbol, window, interval, datapoints: klines.length,
      volumeBaseAssetTotal: totalBase,
      takerBuyBaseAsset: takerBuyBase,
      takerSellBaseAsset: takerSellBase,
      buyRatio,
      sellRatio,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Internal Error' }, { status: 500 });
  }
}