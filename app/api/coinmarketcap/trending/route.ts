import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/trending:
 *   get:
 *     summary: Get trending cryptocurrencies
 *     description: Fetches currently trending cryptocurrencies based on CoinMarketCap data
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: interval
 *         in: query
 *         description: Time interval for trending data
 *         required: false
 *         schema:
 *           type: string
 *           enum: [1h, 24h, 7d, 30d]
 *           default: 24h
 *           example: "24h"
 *       - name: pageNum
 *         in: query
 *         description: Page number for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *           example: 1
 *       - name: pageSize
 *         in: query
 *         description: Number of items per page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 100
 *           example: 100
 *     responses:
 *       200:
 *         description: Successful response with trending cryptocurrencies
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
 *                         trending:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/CMCCryptocurrency'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);

		const params: {
			interval?: string;
			pageNum?: number;
			pageSize?: number;
		} = {};

		const interval = searchParams.get('interval');
		const pageNum = searchParams.get('pageNum');
		const pageSize = searchParams.get('pageSize');

		if (interval) {
			const validIntervals = ['1h', '24h', '7d', '30d'];
			if (validIntervals.includes(interval)) {
				params.interval = interval;
			}
		}

		if (pageNum) {
			const pageNumInt = parseInt(pageNum, 10);
			if (!isNaN(pageNumInt) && pageNumInt > 0) {
				params.pageNum = pageNumInt;
			}
		}

		if (pageSize) {
			const pageSizeInt = parseInt(pageSize, 10);
			if (!isNaN(pageSizeInt) && pageSizeInt > 0 && pageSizeInt <= 100) {
				params.pageSize = pageSizeInt;
			}
		}

		const data = await coinMarketCapService.getTrending(params);
		return NextResponse.json(data);
	} catch (error) {
		console.error('CoinMarketCap trending API error:', error);
		return NextResponse.json(
			{ error: 'Failed to fetch trending cryptocurrencies' },
			{ status: 500 }
		);
	}
}