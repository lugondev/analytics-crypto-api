import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/quote-latest:
 *   get:
 *     summary: Get latest cryptocurrency quotes
 *     description: Fetches the latest quote information for specific cryptocurrencies with multiple currency conversions
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: id
 *         in: query
 *         description: Comma-separated cryptocurrency IDs (e.g., "2781,1")
 *         required: true
 *         schema:
 *           type: string
 *           example: "2781,1"
 *       - name: convertId
 *         in: query
 *         description: Comma-separated currency IDs to convert to (e.g., "2781,1")
 *         required: false
 *         schema:
 *           type: string
 *           example: "2781,1"
 *     responses:
 *       200:
 *         description: Successful response with latest cryptocurrency quotes
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/CMCQuoteLatestData'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const idParam = searchParams.get('id');
		const convertIdParam = searchParams.get('convertId');

		if (!idParam) {
			return NextResponse.json(
				{
					error: 'Missing required parameter: id',
					message: 'Cryptocurrency IDs are required'
				},
				{ status: 400 }
			);
		}

		const params: {
			id: string;
			convertId?: string;
		} = { id: idParam };

		if (convertIdParam) {
			params.convertId = convertIdParam;
		}

		const data = await coinMarketCapService.getQuoteLatest(params);

		return NextResponse.json(data);
	} catch (error) {
		console.error('Error fetching latest quotes:', error);

		return NextResponse.json(
			{
				error: 'Internal server error',
				message: 'Failed to fetch latest cryptocurrency quotes'
			},
			{ status: 500 }
		);
	}
}