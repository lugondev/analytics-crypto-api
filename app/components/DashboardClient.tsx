'use client'

import {useState} from 'react'
import SelectorControls from './SelectorControls'
import ChartPanel from './ChartPanel'

type IndicatorSettings = {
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

interface DashboardClientProps {
	symbol: string
	interval: string
	taLimit: number
}

export default function DashboardClient({symbol, interval, taLimit}: DashboardClientProps) {
	const [indicators, setIndicators] = useState<IndicatorSettings>({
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
		showBullBearFlags: false,
		showTriangles: false,
		showChannels: false,
		showDoubleTopsBottoms: false,
		showTripleTopsBottoms: false,
		showRectangles: false,
		showHeadShoulders: false,
	})

	const handleIndicatorsChange = (newIndicators: IndicatorSettings) => {
		setIndicators(newIndicators)
	}

	return (
		<>
			<SelectorControls symbol={symbol} interval={interval} taLimit={taLimit} onIndicatorsChange={handleIndicatorsChange} />
			<p className='text-xs text-gray-500 mt-1'>
				Server params → symbol: {symbol}, interval: {interval}, taLimit: {taLimit}
			</p>

			<div className='mt-6'>
				<h2 className='font-semibold mb-2'>
					Price Chart ({symbol}, {interval})
				</h2>
				<ChartPanel symbol={symbol} interval={interval} limit={taLimit} indicators={indicators} />
			</div>
		</>
	)
}
