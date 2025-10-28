import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/market-pairs:
 *   get:
 *     summary: Get market pairs for a cryptocurrency
 *     description: Fetches market pairs information for a specific cryptocurrency with filtering options
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: id
 *         in: query
 *         description: Cryptocurrency ID (e.g., 1 for Bitcoin)
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: centerType
 *         in: query
 *         description: Center type filter
 *         required: false
 *         schema:
 *           type: string
 *           default: "all"
 *           example: "all"
 *       - name: category
 *         in: query
 *         description: Category filter (comma-separated)
 *         required: false
 *         schema:
 *           type: string
 *           example: "perpetual,futures"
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
 *           default: 50
 *           example: 50
 *       - name: convertIds
 *         in: query
 *         description: Comma-separated currency IDs to convert to
 *         required: false
 *         schema:
 *           type: string
 *           example: "2781,1"
 *     responses:
 *       200:
 *         description: Successful response with market pairs data
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/CMCMarketPairsData'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const idParam = searchParams.get('id');
		const centerTypeParam = searchParams.get('centerType');
		const categoryParam = searchParams.get('category');
		const startParam = searchParams.get('start');
		const limitParam = searchParams.get('limit');
		const convertIdsParam = searchParams.get('convertIds');

		if (!idParam) {
			return NextResponse.json(
				{
					error: 'Missing required parameter: id',
					message: 'Cryptocurrency ID is required'
				},
				{ status: 400 }
			);
		}

		const id = parseInt(idParam, 10);
		if (isNaN(id) || id <= 0) {
			return NextResponse.json(
				{
					error: 'Invalid parameter: id',
					message: 'Cryptocurrency ID must be a positive integer'
				},
				{ status: 400 }
			);
		}

		const params: {
			id: number;
			centerType?: string;
			category?: string;
			start?: number;
			limit?: number;
			convertIds?: string;
		} = { id };

		if (centerTypeParam) {
			params.centerType = centerTypeParam;
		}

		if (categoryParam) {
			params.category = categoryParam;
		}

		if (startParam) {
			const start = parseInt(startParam, 10);
			if (!isNaN(start) && start >= 0) {
				params.start = start;
			}
		}

		if (limitParam) {
			const limit = parseInt(limitParam, 10);
			if (!isNaN(limit) && limit > 0 && limit <= 100) {
				params.limit = limit;
			}
		}

		if (convertIdsParam) {
			params.convertIds = convertIdsParam;
		}

		const data = await coinMarketCapService.getMarketPairs(params);

		return NextResponse.json(data);
	} catch (error) {
		console.error('Error fetching market pairs:', error);

		return NextResponse.json(
			{
				error: 'Internal server error',
				message: 'Failed to fetch market pairs data'
			},
			{ status: 500 }
		);
	}
}