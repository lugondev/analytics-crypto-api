import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Latest funding rate for a symbol from Binance Futures
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol') || 'BTCUSDT';
    const limit = Number(searchParams.get('limit') || '1');

    const url = `https://fapi.binance.com/fapi/v1/fundingRate?symbol=${symbol}&limit=${limit}`;
    const resp = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json({ error: `Binance error ${resp.status}: ${text}` }, { status: resp.status });
    }
    const data = await resp.json();
    return NextResponse.json(Array.isArray(data) ? data : [data]);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Internal Error' }, { status: 500 });
  }
}