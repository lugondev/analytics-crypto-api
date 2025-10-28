import { NextRequest, NextResponse } from 'next/server';
import { coinMarketCapService } from '../../../../lib/services/coinmarketcap';

/**
 * @swagger
 * /api/coinmarketcap/historical:
 *   get:
 *     summary: Get historical cryptocurrency data
 *     description: Fetches historical price and market data for a specific cryptocurrency with customizable intervals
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
 *         description: Currency ID to convert to (e.g., 2781 for USD)
 *         required: false
 *         schema:
 *           type: integer
 *           example: 2781
 *       - name: interval
 *         in: query
 *         description: Time interval for historical data
 *         required: false
 *         schema:
 *           type: string
 *           enum: [1h, 1d, 7d, 30d]
 *           default: 1h
 *           example: "1h"
 *       - name: timeStart
 *         in: query
 *         description: Start time for historical data (Unix timestamp)
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1761063222
 *       - name: timeEnd
 *         in: query
 *         description: End time for historical data (Unix timestamp)
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1761668022
 *     responses:
 *       200:
 *         description: Successful response with historical cryptocurrency data
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/CMCResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/CMCHistoricalData'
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
		const timeStartParam = searchParams.get('timeStart');
		const timeEndParam = searchParams.get('timeEnd');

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
			convertId?: number;
			interval?: string;
			timeStart?: number;
			timeEnd?: number;
		} = { id };

		if (convertIdParam) {
			const convertId = parseInt(convertIdParam, 10);
			if (!isNaN(convertId) && convertId > 0) {
				params.convertId = convertId;
			}
		}

		if (intervalParam) {
			// Validate interval
			const validIntervals = ['1h', '1d', '7d', '30d'];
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

		if (timeStartParam) {
			const timeStart = parseInt(timeStartParam, 10);
			if (!isNaN(timeStart) && timeStart > 0) {
				params.timeStart = timeStart;
			}
		}

		if (timeEndParam) {
			const timeEnd = parseInt(timeEndParam, 10);
			if (!isNaN(timeEnd) && timeEnd > 0) {
				params.timeEnd = timeEnd;
			}
		}

		const data = await coinMarketCapService.getHistorical(params);

		return NextResponse.json(data);
	} catch (error) {
		console.error('Error fetching historical data:', error);

		return NextResponse.json(
			{
				error: 'Internal server error',
				message: 'Failed to fetch historical cryptocurrency data'
			},
			{ status: 500 }
		);
	}
}