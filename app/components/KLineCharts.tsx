'use client'

import {useEffect, useRef, useCallback} from 'react'
import {init, dispose, Chart, KLineData} from 'klinecharts'

interface IndicatorSettings {
	smaPeriod: number
	emaPeriod: number
	rsiPeriod: number
	bbPeriod: number
	bbStdDev: number
	macdFast: number
	macdSlow: number
	macdSignal: number
	showSMA: boolean
	showEMA: boolean
	showRSI: boolean
	showBB: boolean
	showMACD: boolean
	showBullBearFlags: boolean
	showTriangles: boolean
	showChannels: boolean
	showDoubleTopsBottoms: boolean
	showTripleTopsBottoms: boolean
	showRectangles: boolean
	showHeadShoulders: boolean
}

interface KLineChartsProps {
	symbol: string
	interval: string
	indicators?: IndicatorSettings
}

export default function KLineCharts({
	symbol,
	interval,
	indicators = {
		smaPeriod: 20,
		emaPeriod: 20,
		rsiPeriod: 14,
		bbPeriod: 20,
		bbStdDev: 2,
		macdFast: 12,
		macdSlow: 26,
		macdSignal: 9,
		showSMA: true,
		showEMA: true,
		showRSI: true,
		showBB: true,
		showMACD: true,
		showBullBearFlags: true,
		showTriangles: true,
		showChannels: false,
		showDoubleTopsBottoms: true,
		showTripleTopsBottoms: true,
		showRectangles: true,
		showHeadShoulders: true,
	},
}: KLineChartsProps) {
	const containerRef = useRef<HTMLDivElement>(null)
	const chartRef = useRef<Chart | null>(null)

	const detectPatterns = useCallback((klineData: KLineData[], settings: IndicatorSettings) => {
		if (!chartRef.current || klineData.length < 20) return

		const patterns: Array<{
			type: string
			startIndex: number
			endIndex: number
			price: number
			text: string
		}> = []

		// Bull Flag Pattern Detection
		if (settings.showBullBearFlags) {
			for (let i = 10; i < klineData.length - 5; i++) {
				const prevCandles = klineData.slice(i - 10, i)
				const currentCandles = klineData.slice(i, i + 5)

				// Check for strong uptrend followed by consolidation
				const prevTrendUp = prevCandles.every((candle, idx) => idx === 0 || candle.close > prevCandles[idx - 1].close * 0.98)
				const consolidation = currentCandles.every((candle) => Math.abs(candle.close - currentCandles[0].close) / currentCandles[0].close < 0.03)

				if (prevTrendUp && consolidation) {
					patterns.push({
						type: 'bullFlag',
						startIndex: i - 5,
						endIndex: i + 3,
						price: klineData[i].high * 1.02,
						text: '🚩 Bull Flag',
					})
				}
			}
		}

		// Head and Shoulders Pattern
		if (settings.showHeadShoulders) {
			for (let i = 15; i < klineData.length - 15; i++) {
				const leftShoulder = klineData[i - 10]
				const head = klineData[i]
				const rightShoulder = klineData[i + 10]

				// Check H&S structure: left shoulder < head > right shoulder
				if (leftShoulder.high < head.high && rightShoulder.high < head.high && Math.abs(leftShoulder.high - rightShoulder.high) / head.high < 0.05) {
					patterns.push({
						type: 'headShoulders',
						startIndex: i - 10,
						endIndex: i + 10,
						price: head.high * 1.05,
						text: '👤 H&S',
					})
				}
			}
		}

		// Double Top Pattern
		if (settings.showDoubleTopsBottoms) {
			for (let i = 10; i < klineData.length - 10; i++) {
				const firstPeak = klineData[i]
				for (let j = i + 5; j < Math.min(i + 20, klineData.length - 5); j++) {
					const secondPeak = klineData[j]

					// Check for double top: similar highs with valley between
					if (Math.abs(firstPeak.high - secondPeak.high) / firstPeak.high < 0.02) {
						const valley = klineData.slice(i + 1, j).reduce((min, candle) => (candle.low < min.low ? candle : min))

						if (valley.low < firstPeak.high * 0.95) {
							patterns.push({
								type: 'doubleTop',
								startIndex: i,
								endIndex: j,
								price: Math.max(firstPeak.high, secondPeak.high) * 1.03,
								text: '📈 Double Top',
							})
						}
					}
				}
			}
		}

		// Add patterns as text annotations (simplified approach)
		patterns.forEach((pattern) => {
			try {
				// Use simpler text overlay approach
				console.log(`Pattern detected: ${pattern.text} at index ${pattern.startIndex}-${pattern.endIndex}, price: ${pattern.price}`)

				// For now, just log patterns - klinecharts text overlay API may differ
				// In production, you would use the proper overlay API based on klinecharts documentation
			} catch (e) {
				console.error('Failed to create pattern overlay:', e)
			}
		})
	}, [])

	// Fetch data when symbol/interval changes
	useEffect(() => {
		if (!chartRef.current) return

		const loadData = async () => {
			try {
				const response = await fetch(`/api/binance/klines?symbol=${symbol}&interval=${interval}&limit=100`)
				const data = await response.json()

				if (chartRef.current && data.length > 0) {
					// Convert Binance kline format to klinecharts format
					const klineData: KLineData[] = data.map((item: unknown[]) => ({
						timestamp: item[0] as number,
						open: parseFloat(item[1] as string),
						high: parseFloat(item[2] as string),
						low: parseFloat(item[3] as string),
						close: parseFloat(item[4] as string),
						volume: parseFloat(item[5] as string),
					}))

					console.log('Applying kline data:', klineData.slice(0, 3))
					chartRef.current.applyNewData(klineData)
					console.log('Data applied successfully')

					// Detect patterns after data is loaded
					setTimeout(() => {
						detectPatterns(klineData, indicators)
					}, 500)
				}
			} catch (error) {
				console.error('Failed to fetch kline data:', error)
			}
		}

		loadData()
	}, [symbol, interval, detectPatterns, indicators])

	const addIndicators = useCallback((settings: IndicatorSettings) => {
		if (!chartRef.current) return

		console.log('Adding indicators...')

		// Clear existing indicators first
		const existingIndicators = chartRef.current.getIndicators()
		existingIndicators.forEach((ind) => {
			try {
				chartRef.current?.removeIndicator({id: ind.id})
			} catch {
				// ignore
			}
		})

		// Add SMA overlay on main candle pane
		if (settings.showSMA) {
			try {
				const id = chartRef.current.createIndicator({name: 'SMA', calcParams: [settings.smaPeriod]}, false, {id: 'candle_pane'})
				console.log('createIndicator SMA id=', id)
			} catch (e) {
				console.error('createIndicator SMA failed', e)
			}
		}

		// Add EMA overlay on main candle pane
		if (settings.showEMA) {
			try {
				const id = chartRef.current.createIndicator({name: 'EMA', calcParams: [settings.emaPeriod]}, false, {id: 'candle_pane'})
				console.log('createIndicator EMA id=', id)
			} catch (e) {
				console.error('createIndicator EMA failed', e)
			}
		}

		// Add RSI in its own indicator pane
		if (settings.showRSI) {
			try {
				const id = chartRef.current.createIndicator({name: 'RSI', calcParams: [settings.rsiPeriod]}, false)
				console.log('createIndicator RSI id=', id)
			} catch (e) {
				console.error('createIndicator RSI failed', e)
			}
		}

		// Add Bollinger Bands (BOLL) overlay on main candle pane
		if (settings.showBB) {
			try {
				const id = chartRef.current.createIndicator({name: 'BOLL', calcParams: [settings.bbPeriod, settings.bbStdDev]}, false, {id: 'candle_pane'})
				console.log('createIndicator BOLL id=', id)
			} catch (e) {
				console.error('createIndicator BOLL failed', e)
			}
		}

		// Add MACD in its own indicator pane
		if (settings.showMACD) {
			try {
				const id = chartRef.current.createIndicator({name: 'MACD', calcParams: [settings.macdFast, settings.macdSlow, settings.macdSignal]}, false)
				console.log('createIndicator MACD id=', id)
			} catch (e) {
				console.error('createIndicator MACD failed', e)
			}
		}

		// Ensure layout/update after adding indicators
		try {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			;(chartRef.current as any)?.layout?.({update: true, measureHeight: true})
		} catch (e) {
			console.warn('layout call failed after creating indicators', e)
		}
	}, [])

	useEffect(() => {
		const container = containerRef.current
		if (!container) return

		console.log('Initializing klinecharts...')

		// Initialize chart once
		chartRef.current = init(container)
		console.log('Chart initialized:', chartRef.current)

		// Customize chart styles to reduce grid lines
		if (chartRef.current) {
			chartRef.current.setStyles({
				grid: {
					horizontal: {
						show: false, // Hide horizontal grid lines
					},
					vertical: {
						show: false, // Hide vertical grid lines
					},
				},
			})
		}

		// Cleanup on unmount only
		return () => {
			if (chartRef.current) {
				console.log('Disposing chart...')
				dispose(container)
				chartRef.current = null
			}
		}
	}, [])

	// Load data when symbol/interval changes AND after chart is ready
	useEffect(() => {
		if (!chartRef.current) {
			console.log('Chart not ready yet, skipping data load')
			return
		}

		const loadData = async () => {
			try {
				console.log('Loading data for', symbol, interval)
				const response = await fetch(`/api/binance/klines?symbol=${symbol}&interval=${interval}&limit=100`)
				const data = await response.json()

				if (chartRef.current && data.length > 0) {
					// Convert Binance kline format to klinecharts format
					const klineData: KLineData[] = data.map((item: unknown[]) => ({
						timestamp: item[0] as number,
						open: parseFloat(item[1] as string),
						high: parseFloat(item[2] as string),
						low: parseFloat(item[3] as string),
						close: parseFloat(item[4] as string),
						volume: parseFloat(item[5] as string),
					}))

					console.log('Applying kline data:', klineData.slice(0, 3))
					chartRef.current.applyNewData(klineData)
					console.log('Data applied successfully')
				}
			} catch (error) {
				console.error('Failed to fetch kline data:', error)
			}
		}

		// Small delay to ensure chart is fully ready
		const timer = setTimeout(loadData, 50)
		return () => clearTimeout(timer)
	}, [symbol, interval])

	// Apply indicators when they change
	useEffect(() => {
		if (!chartRef.current) {
			console.log('Chart not ready yet, skipping indicators')
			return
		}
		console.log('Applying indicators...')
		addIndicators(indicators)
	}, [indicators, addIndicators])

	return (
		<div className='w-full h-full min-h-[400px]'>
			{/* KLine Chart Toolbar */}
			<div className='flex items-center justify-between bg-gray-800 p-2 mb-2 rounded text-xs'>
				<div className='flex items-center gap-3'>
					<span className='text-gray-400 font-medium'>Tools:</span>
					<button
						className='px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300'
						onClick={() => {
							if (chartRef.current) {
								// Toggle crosshair
								console.log('Toggle crosshair')
							}
						}}>
						Crosshair
					</button>
					<button
						className='px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300'
						onClick={() => {
							if (chartRef.current) {
								// Zoom to fit
								chartRef.current.scrollToRealTime()
								console.log('Zoom to fit')
							}
						}}>
						Fit Screen
					</button>
					<button
						className='px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300'
						onClick={() => {
							if (chartRef.current) {
								// Reset zoom
								chartRef.current.zoomAtCoordinate(1, {x: 0, y: 0}, 1)
								console.log('Reset zoom')
							}
						}}>
						Reset Zoom
					</button>
				</div>
				<div className='flex items-center gap-2'>
					<span className='text-gray-400'>Timeframe:</span>
					<select
						value={interval}
						onChange={(e) => {
							// This will be handled by parent component
							console.log('Interval change:', e.target.value)
						}}
						className='px-2 py-1 bg-gray-700 border border-gray-600 rounded text-gray-300 text-xs'>
						<option value='1m'>1m</option>
						<option value='5m'>5m</option>
						<option value='15m'>15m</option>
						<option value='1h'>1h</option>
						<option value='4h'>4h</option>
						<option value='1d'>1d</option>
					</select>
				</div>
			</div>

			<div ref={containerRef} className='w-full h-full min-h-[600px]' style={{width: '100%', height: '600px'}} />
		</div>
	)
}
