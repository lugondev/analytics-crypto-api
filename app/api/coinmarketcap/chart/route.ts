import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/chart:
 *   get:
 *     summary: Get cryptocurrency chart data
 *     description: Fetches detailed chart data points for a specific cryptocurrency with customizable intervals and ranges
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
 *       - name: convertId
 *         in: query
 *         description: Currency IDs to convert to (comma-separated, e.g., "2781,1" for USD and BTC)
 *         required: false
 *         schema:
 *           type: string
 *           example: "2781,1"
 *       - name: interval
 *         in: query
 *         description: Time interval for chart data points
 *         required: false
 *         schema:
 *           type: string
 *           enum: [1h, 2h, 4h, 6h, 8h, 12h, 1d, 3d, 7d, 30d]
 *           default: 1h
 *           example: "1h"
 *       - name: range
 *         in: query
 *         description: Time range for chart data
 *         required: false
 *         schema:
 *           type: string
 *           enum: [1d, 7d, 30d, 90d, 1y, 2y, 3y, 5y]
 *           default: 1d
 *           example: "1d"
 *     responses:
 *       200:
 *         description: Successful response with cryptocurrency chart data
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/CMCChartData'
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
		const intervalParam = searchParams.get('interval');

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
			convertId?: string;
			interval?: string;
			range?: string;
		} = { id };

		if (convertIdParam) {
			params.convertId = convertIdParam;
		}

		if (intervalParam) {
			// Validate interval
			const validIntervals = ['1m', '5m', '15m', '30m', '1h', '2h', '4h', '6h', '8h', '12h', '1d', '3d', '7d', '30d'];
			if (validIntervals.includes(intervalParam)) {
				params.interval = intervalParam;
			} else {
				return NextResponse.json(
					{
						error: 'Invalid parameter: interval',
						message: `Interval must be one of: ${validIntervals.join(', ')}`
					},
					{ status: 400 }
				);
			}
		}

		const data = await coinMarketCapService.getChart(params);

		return NextResponse.json(data);
	} catch (error) {
		console.error('Error fetching chart data:', error);

		// Check if it's a custom error with status and response properties
		const customError = error as { status?: number; response?: unknown; message?: string };
		if (customError.status && customError.response) {
			return NextResponse.json(
				{
					error: 'CoinMarketCap API error',
					message: customError.message || 'Unknown API error',
					status: customError.status,
					details: customError.response
				},
				{ status: customError.status }
			);
		}

		// Otherwise return generic error
		return NextResponse.json(
			{
				error: 'Internal server error',
				message: 'Failed to fetch cryptocurrency chart data'
			},
			{ status: 500 }
		);
	}
}