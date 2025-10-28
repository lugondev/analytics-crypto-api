import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url)
	const symbol = searchParams.get('symbol')
	const interval = searchParams.get('interval')
	const limit = searchParams.get('limit') || '500'

	if (!symbol || !interval) {
		return NextResponse.json({ error: 'Symbol and interval are required' }, { status: 400 })
	}

	try {
		const response = await fetch(
			`https://api.binance.com/api/v3.3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`,
			{
				headers: {
					'Accept': 'application/json',
				},
			}
		)

		if (!response.ok) {
			throw new Error(`Binance API error: ${response.status}`)
		}

		const data = await response.json()
		return NextResponse.json(data)
	} catch (error) {
		console.error('Error fetching klines:', error)
		return NextResponse.json({ error: 'Failed to fetch klines data' }, { status: 500 })
	}
}