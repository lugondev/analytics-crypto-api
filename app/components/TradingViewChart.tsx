'use client'

import {useEffect, useRef} from 'react'
import {createChart, ColorType, CrosshairMode, CandlestickSeries, LineSeries, Time} from 'lightweight-charts'
import {SMA, EMA, RSI, Bollinger} from '../../lib/ta/indicators'

interface KlineData {
	time: Time
	open: number
	high: number
	low: number
	close: number
}

interface IndicatorSettings {
	smaPeriod: number
	emaPeriod: number
	rsiPeriod: number
	bbPeriod: number
	bbStdDev: number
	showSMA: boolean
	showEMA: boolean
	showRSI: boolean
	showBB: boolean
}

interface TradingViewChartProps {
	symbol: string
	interval: string
	showIndicators?: boolean
	indicators?: IndicatorSettings
}

export default function TradingViewChart({
	symbol,
	interval,
	showIndicators = true,
	indicators = {
		smaPeriod: 20,
		emaPeriod: 20,
		rsiPeriod: 14,
		bbPeriod: 20,
		bbStdDev: 2,
		showSMA: true,
		showEMA: true,
		showRSI: true,
		showBB: true,
	},
}: TradingViewChartProps) {
	const containerRef = useRef<HTMLDivElement>(null)
	const chartRef = useRef<ReturnType<typeof createChart> | null>(null)

	useEffect(() => {
		if (!containerRef.current) return

		// Create chart
		const chart = createChart(containerRef.current, {
			layout: {
				background: {type: ColorType.Solid, color: '#1a1a1a'},
				textColor: '#d1d4dc',
			},
			grid: {
				vertLines: {color: '#2a2e39'},
				horzLines: {color: '#2a2e39'},
			},
			crosshair: {
				mode: CrosshairMode.Normal,
			},
			rightPriceScale: {
				borderColor: '#485158',
			},
			timeScale: {
				borderColor: '#485158',
				timeVisible: true,
				secondsVisible: false,
			},
			width: containerRef.current.clientWidth,
			height: 600,
		})

		chartRef.current = chart

		// Create candlestick series
		const candlestickSeries = chart.addSeries(CandlestickSeries, {
			upColor: '#26a69a',
			downColor: '#ef5350',
			borderVisible: false,
			wickUpColor: '#26a69a',
			wickDownColor: '#ef5350',
		})

		// Fetch data and create indicators
		const fetchData = async () => {
			try {
				const response = await fetch(`/api/binance/klines?symbol=${symbol}&interval=${interval}&limit=500`)
				if (!response.ok) throw new Error('Failed to fetch data')

				const data = await response.json()

				const chartData: KlineData[] = data.map((kline: unknown[]) => ({
					time: Math.floor((kline[0] as number) / 1000) as Time,
					open: parseFloat(kline[1] as string),
					high: parseFloat(kline[2] as string),
					low: parseFloat(kline[3] as string),
					close: parseFloat(kline[4] as string),
				}))

				candlestickSeries.setData(chartData)

				// Create indicators dynamically
				if (showIndicators && chartData.length > 0) {
					const closes = chartData.map((d: KlineData) => d.close)

					// SMA
					if (indicators.showSMA) {
						const smaSeries = chart.addSeries(LineSeries, {
							color: '#2196F3',
							lineWidth: 2,
							title: `SMA ${indicators.smaPeriod}`,
						})
						const smaValues = SMA(closes, indicators.smaPeriod)
						const smaData = chartData
							.map((d: KlineData, i: number) => ({
								time: d.time,
								value: smaValues[i],
							}))
							.filter((d) => d.value !== null)
						smaSeries.setData(smaData)
					}

					// EMA
					if (indicators.showEMA) {
						const emaSeries = chart.addSeries(LineSeries, {
							color: '#FF9800',
							lineWidth: 2,
							title: `EMA ${indicators.emaPeriod}`,
						})
						const emaValues = EMA(closes, indicators.emaPeriod)
						const emaData = chartData
							.map((d: KlineData, i: number) => ({
								time: d.time,
								value: emaValues[i],
							}))
							.filter((d) => d.value !== null)
						emaSeries.setData(emaData)
					}

					// RSI
					if (indicators.showRSI) {
						const rsiSeries = chart.addSeries(LineSeries, {
							color: '#9C27B0',
							lineWidth: 1,
							title: `RSI ${indicators.rsiPeriod}`,
							priceScaleId: 'rsi',
						})
						const rsiValues = RSI(closes, indicators.rsiPeriod)
						const rsiData = chartData
							.map((d: KlineData, i: number) => ({
								time: d.time,
								value: rsiValues[i],
							}))
							.filter((d) => d.value !== null)
						rsiSeries.setData(rsiData)

						// Configure RSI price scale
						chart.priceScale('rsi').applyOptions({
							scaleMargins: {
								top: 0.8,
								bottom: 0.1,
							},
							borderVisible: true,
							borderColor: '#485158',
						})
					}

					// Bollinger Bands
					if (indicators.showBB) {
						const bbUpperSeries = chart.addSeries(LineSeries, {
							color: '#4CAF50',
							lineWidth: 1,
							title: `BB Upper ${indicators.bbPeriod}`,
						})
						const bbLowerSeries = chart.addSeries(LineSeries, {
							color: '#F44336',
							lineWidth: 1,
							title: `BB Lower ${indicators.bbPeriod}`,
						})

						const bbValues = Bollinger(closes, indicators.bbPeriod, indicators.bbStdDev)
						const bbUpperData = chartData
							.map((d: KlineData, i: number) => ({
								time: d.time,
								value: bbValues[i].upper,
							}))
							.filter((d) => d.value !== null)
						const bbLowerData = chartData
							.map((d: KlineData, i: number) => ({
								time: d.time,
								value: bbValues[i].lower,
							}))
							.filter((d) => d.value !== null)

						bbUpperSeries.setData(bbUpperData)
						bbLowerSeries.setData(bbLowerData)
					}
				}

				// Fit content
				chart.timeScale().fitContent()
			} catch (error) {
				console.error('Error fetching chart data:', error)
			}
		}

		fetchData()

		// Handle resize
		const handleResize = () => {
			if (containerRef.current && chart) {
				chart.applyOptions({
					width: containerRef.current.clientWidth,
				})
			}
		}

		window.addEventListener('resize', handleResize)

		return () => {
			window.removeEventListener('resize', handleResize)
			if (chart) {
				chart.remove()
			}
		}
	}, [symbol, interval, showIndicators, indicators])

	return <div ref={containerRef} style={{width: '100%', height: '600px'}} />
}
