import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/trending-24h:
 *   get:
 *     summary: Get trending cryptocurrencies by 24h performance
 *     description: Fetches cryptocurrencies trending based on 24-hour performance metrics
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: convertIds
 *         in: query
 *         description: Comma-separated currency IDs to convert to
 *         required: false
 *         schema:
 *           type: string
 *           example: "2781"
 *       - name: start
 *         in: query
 *         description: Starting index for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *           example: 1
 *       - name: limit
 *         in: query
 *         description: Number of results to return
 *         required: false
 *         schema:
 *           type: integer
 *           default: 100
 *           example: 100
 *       - name: sortType
 *         in: query
 *         description: Sort direction
 *         required: false
 *         schema:
 *           type: string
 *           default: "desc"
 *           example: "desc"
 *       - name: sortBy
 *         in: query
 *         description: Sort field
 *         required: false
 *         schema:
 *           type: string
 *           default: "trending_24h"
 *           example: "trending_24h"
 *       - name: rankRange
 *         in: query
 *         description: Rank range filter
 *         required: false
 *         schema:
 *           type: string
 *           default: "0"
 *           example: "0"
 *       - name: aux
 *         in: query
 *         description: Auxiliary fields to include
 *         required: false
 *         schema:
 *           type: string
 *           example: "cmc_rank,date_added,max_supply,circulating_supply,total_supply,self_reported_circulating_supply,self_reported_market_cap"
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
 *                       $ref: '#/components/schemas/CMCTrending24hData'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const convertIdsParam = searchParams.get('convertIds');
		const startParam = searchParams.get('start');
		const limitParam = searchParams.get('limit');
		const sortTypeParam = searchParams.get('sortType');
		const sortByParam = searchParams.get('sortBy');
		const rankRangeParam = searchParams.get('rankRange');
		const auxParam = searchParams.get('aux');

		const params: {
			convertIds?: string;
			start?: number;
			limit?: number;
			sortType?: string;
			sortBy?: string;
			rankRange?: string;
			aux?: string;
		} = {};

		if (convertIdsParam) {
			params.convertIds = convertIdsParam;
		}

		if (startParam) {
			const start = parseInt(startParam, 10);
			if (!isNaN(start) && start >= 0) {
				params.start = start;
			}
		}

		if (limitParam) {
			const limit = parseInt(limitParam, 10);
			if (!isNaN(limit) && limit > 0 && limit <= 500) {
				params.limit = limit;
			}
		}

		if (sortTypeParam) {
			params.sortType = sortTypeParam;
		}

		if (sortByParam) {
			params.sortBy = sortByParam;
		}

		if (rankRangeParam) {
			params.rankRange = rankRangeParam;
		}

		if (auxParam) {
			params.aux = auxParam;
		}

		const data = await coinMarketCapService.getTrending24h(params);

		return NextResponse.json(data);
	} catch (error) {
		console.error('Error fetching trending cryptocurrencies:', error);

		return NextResponse.json(
			{
				error: 'Internal server error',
				message: 'Failed to fetch trending cryptocurrencies'
			},
			{ status: 500 }
		);
	}
}