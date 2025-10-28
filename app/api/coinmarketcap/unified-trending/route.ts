import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/unified-trending:
 *   get:
 *     summary: Get unified trending data
 *     description: Fetches trending data across all categories (crypto, NFT, exchanges)
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: interval
 *         in: query
 *         description: Time interval for trending calculation
 *         required: false
 *         schema:
 *           type: string
 *           default: "24h"
 *           example: "24h"
 *       - name: pageNum
 *         in: query
 *         description: Page number for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *           example: 1
 *       - name: pageSize
 *         in: query
 *         description: Number of results per page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 100
 *           example: 100
 *     responses:
 *       200:
 *         description: Successful response with unified trending data
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/CMCUnifiedTrendingData'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const intervalParam = searchParams.get('interval');
		const pageNumParam = searchParams.get('pageNum');
		const pageSizeParam = searchParams.get('pageSize');

		const params: {
			interval?: string;
			pageNum?: number;
			pageSize?: number;
		} = {};

		if (intervalParam) {
			params.interval = intervalParam;
		}

		if (pageNumParam) {
			const pageNum = parseInt(pageNumParam, 10);
			if (!isNaN(pageNum) && pageNum > 0) {
				params.pageNum = pageNum;
			}
		}

		if (pageSizeParam) {
			const pageSize = parseInt(pageSizeParam, 10);
			if (!isNaN(pageSize) && pageSize > 0 && pageSize <= 500) {
				params.pageSize = pageSize;
			}
		}

		const data = await coinMarketCapService.getUnifiedTrending(params);

		return NextResponse.json(data);
	} catch (error) {
		console.error('Error fetching unified trending data:', error);

		return NextResponse.json(
			{
				error: 'Internal server error',
				message: 'Failed to fetch unified trending data'
			},
			{ status: 500 }
		);
	}
}