import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/news:
 *   get:
 *     summary: Get news for a cryptocurrency
 *     description: Fetches news articles related to a specific cryptocurrency
 *     tags:
 *       - CoinMarketCap
 *     parameters:
 *       - name: crypto
 *         in: query
 *         description: Cryptocurrency ID (e.g., 1 for Bitcoin)
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: page
 *         in: query
 *         description: Page number for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *           example: 1
 *       - name: size
 *         in: query
 *         description: Number of articles per page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 50
 *           example: 50
 *       - name: language
 *         in: query
 *         description: Language code for news articles
 *         required: false
 *         schema:
 *           type: string
 *           default: "en"
 *           example: "en"
 *     responses:
 *       200:
 *         description: Successful response with cryptocurrency news
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/CMCNewsData'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const cryptoParam = searchParams.get('crypto');
		const pageParam = searchParams.get('page');
		const sizeParam = searchParams.get('size');
		const languageParam = searchParams.get('language');

		if (!cryptoParam) {
			return NextResponse.json(
				{
					error: 'Missing required parameter: crypto',
					message: 'Cryptocurrency ID is required'
				},
				{ status: 400 }
			);
		}

		const crypto = parseInt(cryptoParam, 10);
		if (isNaN(crypto) || crypto <= 0) {
			return NextResponse.json(
				{
					error: 'Invalid parameter: crypto',
					message: 'Cryptocurrency ID must be a positive integer'
				},
				{ status: 400 }
			);
		}

		const params: {
			crypto: number;
			page?: number;
			size?: number;
			language?: string;
		} = { crypto };

		if (pageParam) {
			const page = parseInt(pageParam, 10);
			if (!isNaN(page) && page > 0) {
				params.page = page;
			}
		}

		if (sizeParam) {
			const size = parseInt(sizeParam, 10);
			if (!isNaN(size) && size > 0 && size <= 100) {
				params.size = size;
			}
		}

		if (languageParam) {
			params.language = languageParam;
		}

		const data = await coinMarketCapService.getNewsByCrypto(params);

		return NextResponse.json(data);
	} catch (error) {
		console.error('Error fetching cryptocurrency news:', error);

		return NextResponse.json(
			{
				error: 'Internal server error',
				message: 'Failed to fetch cryptocurrency news'
			},
			{ status: 500 }
		);
	}
}