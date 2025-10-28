import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/listings:
 *   get:
 *     summary: Get cryptocurrency listings from CoinMarketCap
 *     description: Fetches a paginated list of cryptocurrencies with market data, prices, and statistics
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: start
 *         in: query
 *         description: Starting position for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *       - name: limit
 *         in: query
 *         description: Number of results to return
 *         required: false
 *         schema:
 *           type: integer
 *           default: 100
 *           minimum: 1
 *           maximum: 5000
 *       - name: sortBy
 *         in: query
 *         description: Field to sort by
 *         required: false
 *         schema:
 *           type: string
 *           default: market_cap
 *           enum: [market_cap, price, percent_change_24h, percent_change_7d, volume_24h]
 *       - name: sortDir
 *         in: query
 *         description: Sort direction
 *         required: false
 *         schema:
 *           type: string
 *           default: desc
 *           enum: [asc, desc]
 *       - name: cryptocurrencyType
 *         in: query
 *         description: Filter by cryptocurrency type
 *         required: false
 *         schema:
 *           type: string
 *           default: all
 *           enum: [all, coins, tokens]
 *       - name: tagType
 *         in: query
 *         description: Filter by tag type
 *         required: false
 *         schema:
 *           type: string
 *           default: all
 *       - name: audited
 *         in: query
 *         description: Filter by audited status
 *         required: false
 *         schema:
 *           type: boolean
 *           default: false
 *     responses:
 *       200:
 *         description: Successful response with cryptocurrency listings
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         cryptoCurrencyList:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/CMCCryptocurrency'
 *                         totalCount:
 *                           type: integer
 *                           example: 10000
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);

		const params = {
			start: searchParams.get('start') ? parseInt(searchParams.get('start')!) : 1,
			limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 100,
			sortBy: searchParams.get('sortBy') || 'market_cap',
			sortDir: (searchParams.get('sortDir') as 'asc' | 'desc') || 'desc',
			cryptocurrencyType: searchParams.get('cryptocurrencyType') || 'all',
			tagType: searchParams.get('tagType') || 'all',
			audited: searchParams.get('audited') === 'true',
		};

		const data = await coinMarketCapService.getCryptocurrencyListings(params);
		return NextResponse.json(data);
	} catch (error) {
		console.error('CoinMarketCap listings API error:', error);
		return NextResponse.json(
			{ error: 'Failed to fetch cryptocurrency listings' },
			{ status: 500 }
		);
	}
}