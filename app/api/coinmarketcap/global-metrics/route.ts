import { NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/global-metrics:
 *   get:
 *     summary: Get CoinMarketCap global market metrics
 *     description: Fetches global market metrics including total market cap, fear & greed index, BTC dominance, and market statistics
 *     tags:
 *       - CoinMarketCap
 *     responses:
 *       200:
 *         description: Successful response with global market metrics
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/CMCConfigsData'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET() {
	try {
		const data = await coinMarketCapService.getGlobalMetrics();
		return NextResponse.json(data);
	} catch (error) {
		console.error('CoinMarketCap global metrics API error:', error);
		return NextResponse.json(
			{ error: 'Failed to fetch CoinMarketCap global metrics' },
			{ status: 500 }
		);
	}
}