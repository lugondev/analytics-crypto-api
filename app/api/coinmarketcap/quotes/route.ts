import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/quotes:
 *   get:
 *     summary: Get cryptocurrency quotes by IDs
 *     description: Fetches detailed quote information for specific cryptocurrencies by their IDs or symbols
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: ids
 *         in: query
 *         description: Comma-separated list of cryptocurrency IDs or symbols
 *         required: true
 *         schema:
 *           type: string
 *           example: "1,1027,825"
 *         examples:
 *           byIds:
 *             summary: By cryptocurrency IDs
 *             value: "1,1027,825"
 *           bySymbols:
 *             summary: By cryptocurrency symbols
 *             value: "BTC,ETH,USDT"
 *     responses:
 *       200:
 *         description: Successful response with cryptocurrency quotes
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       additionalProperties:
 *                         $ref: '#/components/schemas/CMCCryptocurrency'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const idsParam = searchParams.get('ids');

		if (!idsParam) {
			return NextResponse.json(
				{ error: 'Missing required parameter: ids' },
				{ status: 400 }
			);
		}

		// Try to parse as numbers first, fallback to strings if needed
		const parsedIds = idsParam.split(',').map(id => parseInt(id.trim()));
		const isAllNumbers = parsedIds.every(id => !isNaN(id));

		const ids: string[] | number[] = isAllNumbers
			? parsedIds
			: idsParam.split(',').map(id => id.trim());

		const data = await coinMarketCapService.getCryptocurrencyQuotes(ids);
		return NextResponse.json(data);
	} catch (error) {
		console.error('CoinMarketCap quotes API error:', error);
		return NextResponse.json(
			{ error: 'Failed to fetch cryptocurrency quotes' },
			{ status: 500 }
		);
	}
}