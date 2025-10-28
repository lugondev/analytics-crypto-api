import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/top-marketcap:
 *   get:
 *     summary: Get top 10 cryptocurrencies by market cap
 *     description: Fetches the top 10 cryptocurrencies by market capitalization from CoinGecko with sparkline data
 *     tags:
 *       - Market Data
 *     responses:
 *       200:
 *         description: Successful response with top 10 cryptocurrencies
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: bitcoin
 *                   symbol:
 *                     type: string
 *                     example: btc
 *                   name:
 *                     type: string
 *                     example: Bitcoin
 *                   image:
 *                     type: string
 *                     format: uri
 *                     example: https://assets.coingecko.com/coins/images/1/large/bitcoin.png
 *                   current_price:
 *                     type: number
 *                     example: 67000.50
 *                   market_cap:
 *                     type: number
 *                     example: 1300000000000
 *                   market_cap_rank:
 *                     type: integer
 *                     example: 1
 *                   fully_diluted_valuation:
 *                     type: number
 *                     example: 1400000000000
 *                   total_volume:
 *                     type: number
 *                     example: 25000000000
 *                   high_24h:
 *                     type: number
 *                     example: 68000
 *                   low_24h:
 *                     type: number
 *                     example: 66000
 *                   price_change_24h:
 *                     type: number
 *                     example: 1500.25
 *                   price_change_percentage_24h:
 *                     type: number
 *                     example: 2.29
 *                   market_cap_change_24h:
 *                     type: number
 *                     example: 29000000000
 *                   market_cap_change_percentage_24h:
 *                     type: number
 *                     example: 2.28
 *                   circulating_supply:
 *                     type: number
 *                     example: 19500000
 *                   total_supply:
 *                     type: number
 *                     example: 21000000
 *                   max_supply:
 *                     type: number
 *                     example: 21000000
 *                   ath:
 *                     type: number
 *                     example: 69045
 *                   ath_change_percentage:
 *                     type: number
 *                     example: -2.96
 *                   ath_date:
 *                     type: string
 *                     format: date-time
 *                     example: "2021-11-10T14:24:11.849Z"
 *                   atl:
 *                     type: number
 *                     example: 67.81
 *                   atl_change_percentage:
 *                     type: number
 *                     example: 98745.12
 *                   atl_date:
 *                     type: string
 *                     format: date-time
 *                     example: "2013-07-06T00:00:00.000Z"
 *                   roi:
 *                     type: object
 *                     nullable: true
 *                   last_updated:
 *                     type: string
 *                     format: date-time
 *                     example: "2025-10-26T16:30:45.123Z"
 *                   sparkline_in_7d:
 *                     type: object
 *                     properties:
 *                       price:
 *                         type: array
 *                         items:
 *                           type: number
 *                         example: [66000, 66500, 67000, 67500, 67000]
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET() {
  try {
    const url = 'https://api.coingecko.com/api/v3.3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=true';
    const resp = await fetch(url, {
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store',
    });
    if (!resp.ok) {
      const text = await resp.text();
      return NextResponse.json({ error: `Upstream error ${resp.status}: ${text}` }, { status: resp.status });
    }
    const data = await resp.json();
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}