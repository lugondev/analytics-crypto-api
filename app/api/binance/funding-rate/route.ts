import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/binance/funding-rate:
 *   get:
 *     summary: Get Binance futures funding rate
 *     description: Fetches the latest or historical funding rate data for a trading pair from Binance Futures
 *     tags:
 *       - Binance
 *     parameters:
 *       - name: symbol
 *         in: query
 *         description: Trading pair symbol
 *         required: false
 *         schema:
 *           type: string
 *           default: BTCUSDT
 *           example: BTCUSDT
 *       - name: limit
 *         in: query
 *         description: Number of funding rate records to return
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *           maximum: 1000
 *     responses:
 *       200:
 *         description: Successful response with funding rate data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   symbol:
 *                     type: string
 *                     example: BTCUSDT
 *                   fundingTime:
 *                     type: integer
 *                     description: Funding time as timestamp
 *                     example: 1640995200000
 *                   fundingRate:
 *                     type: string
 *                     description: Funding rate as string
 *                     example: "0.00010000"
 *                   markPrice:
 *                     type: string
 *                     description: Mark price as string
 *                     example: "47000.12345678"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}