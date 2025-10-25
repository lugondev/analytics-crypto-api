'use client'

import React, {useEffect, useState} from 'react'
import {usePathname, useRouter, useSearchParams} from 'next/navigation'

type Props = {
	symbol: string
	interval: string
	taLimit?: number
	onIndicatorsChange?: (indicators: IndicatorSettings) => void
}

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

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'ADAUSDT', 'XRPUSDT', 'DOGEUSDT', 'AVAXUSDT', 'TONUSDT', 'TRXUSDT', 'LINKUSDT', 'MATICUSDT', 'DOTUSDT', 'LTCUSDT']
const INTERVALS = ['15m', '1h', '4h', '1d']

export default function SelectorControls({symbol, interval, taLimit = 300, onIndicatorsChange}: Props) {
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()

	// Derive current values from URL (fallback to props)
	const currentSymbol = searchParams?.get('symbol') || symbol
	const currentInterval = searchParams?.get('interval') || interval
	const currentLimit = Number(searchParams?.get('limit') ?? taLimit)

	const [localLimit, setLocalLimit] = useState(currentLimit)

	// Indicator settings state
	const [indicators, setIndicators] = useState<IndicatorSettings>({
		smaPeriod: Number(searchParams?.get('smaPeriod') ?? 20),
		emaPeriod: Number(searchParams?.get('emaPeriod') ?? 20),
		rsiPeriod: Number(searchParams?.get('rsiPeriod') ?? 14),
		bbPeriod: Number(searchParams?.get('bbPeriod') ?? 20),
		bbStdDev: Number(searchParams?.get('bbStdDev') ?? 2),
		macdFast: Number(searchParams?.get('macdFast') ?? 12),
		macdSlow: Number(searchParams?.get('macdSlow') ?? 26),
		macdSignal: Number(searchParams?.get('macdSignal') ?? 9),
		showSMA: searchParams?.get('showSMA') !== 'false',
		showEMA: searchParams?.get('showEMA') !== 'false',
		showRSI: searchParams?.get('showRSI') !== 'false',
		showBB: searchParams?.get('showBB') !== 'false',
		showMACD: searchParams?.get('showMACD') !== 'false',
		showBullBearFlags: searchParams?.get('showBullBearFlags') !== 'false',
		showTriangles: searchParams?.get('showTriangles') !== 'false',
		showChannels: searchParams?.get('showChannels') !== 'false',
		showDoubleTopsBottoms: searchParams?.get('showDoubleTopsBottoms') !== 'false',
		showTripleTopsBottoms: searchParams?.get('showTripleTopsBottoms') !== 'false',
		showRectangles: searchParams?.get('showRectangles') !== 'false',
		showHeadShoulders: searchParams?.get('showHeadShoulders') !== 'false',
	})

	useEffect(() => {
		setLocalLimit(currentLimit)
	}, [currentLimit])

	// Notify parent of indicator changes
	useEffect(() => {
		if (onIndicatorsChange) {
			onIndicatorsChange(indicators)
		}
	}, [indicators, onIndicatorsChange])

	const buildUrl = (nextSymbol: string, nextInterval: string, nextLimit?: number, nextIndicators?: Partial<IndicatorSettings>) => {
		const params = new URLSearchParams(searchParams ? searchParams.toString() : '')
		params.set('symbol', nextSymbol)
		params.set('interval', nextInterval)
		if (typeof nextLimit === 'number') {
			params.set('limit', String(nextLimit))
		} else {
			if (!params.get('limit')) params.set('limit', String(taLimit))
		}

		// Add indicator parameters
		const finalIndicators = nextIndicators ? {...indicators, ...nextIndicators} : indicators
		params.set('smaPeriod', String(finalIndicators.smaPeriod))
		params.set('emaPeriod', String(finalIndicators.emaPeriod))
		params.set('rsiPeriod', String(finalIndicators.rsiPeriod))
		params.set('bbPeriod', String(finalIndicators.bbPeriod))
		params.set('bbStdDev', String(finalIndicators.bbStdDev))
		params.set('macdFast', String(finalIndicators.macdFast))
		params.set('macdSlow', String(finalIndicators.macdSlow))
		params.set('macdSignal', String(finalIndicators.macdSignal))
		params.set('showSMA', String(finalIndicators.showSMA))
		params.set('showEMA', String(finalIndicators.showEMA))
		params.set('showRSI', String(finalIndicators.showRSI))
		params.set('showBB', String(finalIndicators.showBB))
		params.set('showMACD', String(finalIndicators.showMACD))
		params.set('showBullBearFlags', String(finalIndicators.showBullBearFlags))
		params.set('showTriangles', String(finalIndicators.showTriangles))
		params.set('showChannels', String(finalIndicators.showChannels))
		params.set('showDoubleTopsBottoms', String(finalIndicators.showDoubleTopsBottoms))
		params.set('showTripleTopsBottoms', String(finalIndicators.showTripleTopsBottoms))
		params.set('showRectangles', String(finalIndicators.showRectangles))
		params.set('showHeadShoulders', String(finalIndicators.showHeadShoulders))

		return `${pathname}?${params.toString()}`
	}

	const navigate = (url: string) => {
		router.push(url, {scroll: false})
		router.refresh()
	}

	const onSymbolChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const next = e.target.value
		navigate(buildUrl(next, currentInterval, localLimit))
	}

	const onIntervalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const next = e.target.value
		navigate(buildUrl(currentSymbol, next, localLimit))
	}

	const updateIndicators = (updates: Partial<IndicatorSettings>) => {
		const newIndicators = {...indicators, ...updates}
		setIndicators(newIndicators)
		navigate(buildUrl(currentSymbol, currentInterval, localLimit, newIndicators))
	}

	const onIndicatorChange = (key: keyof IndicatorSettings, value: number | boolean) => {
		updateIndicators({[key]: value})
	}

	const onLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = parseInt(e.target.value || '0', 10)
		const clamp = Math.max(100, Math.min(raw, 1000))
		setLocalLimit(clamp)
	}
	const onLimitBlur = () => {
		if (typeof localLimit === 'number') {
			navigate(buildUrl(currentSymbol, currentInterval, localLimit))
		}
	}
	const onLimitKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter' && typeof localLimit === 'number') {
			navigate(buildUrl(currentSymbol, currentInterval, localLimit))
		}
	}

	return (
		<div className='mt-3 flex flex-wrap items-center gap-3 text-sm'>
			<label className='text-gray-400' htmlFor='symbol-select'>
				Symbol:
			</label>
			<select id='symbol-select' value={currentSymbol} onChange={onSymbolChange} className='px-2 py-1 rounded border bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800'>
				{SYMBOLS.map((s) => (
					<option key={s} value={s}>
						{s}
					</option>
				))}
			</select>

			<label className='ml-2 text-gray-400' htmlFor='interval-select'>
				Interval:
			</label>
			<select id='interval-select' value={currentInterval} onChange={onIntervalChange} className='px-2 py-1 rounded border bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800'>
				{INTERVALS.map((iv) => (
					<option key={iv} value={iv}>
						{iv}
					</option>
				))}
			</select>

			<label className='ml-2 text-gray-400' htmlFor='ta-limit'>
				TA Limit:
			</label>
			<input id='ta-limit' type='number' value={localLimit} onChange={onLimitChange} onBlur={onLimitBlur} onKeyDown={onLimitKeyDown} min={100} max={1000} step={50} className='px-2 py-1 w-24 rounded border bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800' />
			<span className='text-gray-500'>bars</span>

			{/* Indicator Controls */}
			<div className='flex flex-wrap items-center gap-4 mt-2 border-t border-gray-700 pt-2'>
				{/* SMA */}
				<div className='flex items-center gap-2'>
					<label className='flex items-center gap-1'>
						<input type='checkbox' checked={indicators.showSMA} onChange={(e) => onIndicatorChange('showSMA', e.target.checked)} className='rounded' />
						<span className='text-gray-400'>SMA</span>
					</label>
					<input type='number' value={indicators.smaPeriod} onChange={(e) => onIndicatorChange('smaPeriod', Number(e.target.value))} min={5} max={200} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showSMA} />
				</div>

				{/* EMA */}
				<div className='flex items-center gap-2'>
					<label className='flex items-center gap-1'>
						<input type='checkbox' checked={indicators.showEMA} onChange={(e) => onIndicatorChange('showEMA', e.target.checked)} className='rounded' />
						<span className='text-gray-400'>EMA</span>
					</label>
					<input type='number' value={indicators.emaPeriod} onChange={(e) => onIndicatorChange('emaPeriod', Number(e.target.value))} min={5} max={200} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showEMA} />
				</div>

				{/* RSI */}
				<div className='flex items-center gap-2'>
					<label className='flex items-center gap-1'>
						<input type='checkbox' checked={indicators.showRSI} onChange={(e) => onIndicatorChange('showRSI', e.target.checked)} className='rounded' />
						<span className='text-gray-400'>RSI</span>
					</label>
					<input type='number' value={indicators.rsiPeriod} onChange={(e) => onIndicatorChange('rsiPeriod', Number(e.target.value))} min={2} max={50} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showRSI} />
				</div>

				{/* Bollinger Bands */}
				<div className='flex items-center gap-2'>
					<label className='flex items-center gap-1'>
						<input type='checkbox' checked={indicators.showBB} onChange={(e) => onIndicatorChange('showBB', e.target.checked)} className='rounded' />
						<span className='text-gray-400'>BB</span>
					</label>
					<input type='number' value={indicators.bbPeriod} onChange={(e) => onIndicatorChange('bbPeriod', Number(e.target.value))} min={5} max={100} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showBB} placeholder='Period' />
					<input type='number' value={indicators.bbStdDev} onChange={(e) => onIndicatorChange('bbStdDev', Number(e.target.value))} min={0.5} max={5} step={0.1} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showBB} placeholder='StdDev' />
				</div>

				{/* MACD */}
				<div className='flex items-center gap-2'>
					<label className='flex items-center gap-1'>
						<input type='checkbox' checked={indicators.showMACD} onChange={(e) => onIndicatorChange('showMACD', e.target.checked)} className='rounded' />
						<span className='text-gray-400'>MACD</span>
					</label>
					<input type='number' value={indicators.macdFast} onChange={(e) => onIndicatorChange('macdFast', Number(e.target.value))} min={5} max={50} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showMACD} placeholder='Fast' />
					<input type='number' value={indicators.macdSlow} onChange={(e) => onIndicatorChange('macdSlow', Number(e.target.value))} min={10} max={100} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showMACD} placeholder='Slow' />
					<input type='number' value={indicators.macdSignal} onChange={(e) => onIndicatorChange('macdSignal', Number(e.target.value))} min={3} max={30} className='px-2 py-1 w-16 rounded border bg-gray-900 text-gray-300 border-gray-800 text-xs' disabled={!indicators.showMACD} placeholder='Signal' />
				</div>
			</div>

			{/* Pattern Controls */}
			<div className='flex flex-wrap items-center gap-4 mt-2 border-t border-gray-700 pt-2'>
				<span className='text-gray-400 font-medium'>Patterns:</span>

				<label className='flex items-center gap-1'>
					<input type='checkbox' checked={indicators.showBullBearFlags} onChange={(e) => onIndicatorChange('showBullBearFlags', e.target.checked)} className='rounded' />
					<span className='text-gray-400 text-sm'>Bull/Bear Flag</span>
				</label>

				<label className='flex items-center gap-1'>
					<input type='checkbox' checked={indicators.showTriangles} onChange={(e) => onIndicatorChange('showTriangles', e.target.checked)} className='rounded' />
					<span className='text-gray-400 text-sm'>Triangle</span>
				</label>

				<label className='flex items-center gap-1'>
					<input type='checkbox' checked={indicators.showChannels} onChange={(e) => onIndicatorChange('showChannels', e.target.checked)} className='rounded' />
					<span className='text-gray-400 text-sm'>Channel</span>
				</label>

				<label className='flex items-center gap-1'>
					<input type='checkbox' checked={indicators.showDoubleTopsBottoms} onChange={(e) => onIndicatorChange('showDoubleTopsBottoms', e.target.checked)} className='rounded' />
					<span className='text-gray-400 text-sm'>Double Top/Bottom</span>
				</label>

				<label className='flex items-center gap-1'>
					<input type='checkbox' checked={indicators.showTripleTopsBottoms} onChange={(e) => onIndicatorChange('showTripleTopsBottoms', e.target.checked)} className='rounded' />
					<span className='text-gray-400 text-sm'>Triple Top/Bottom</span>
				</label>

				<label className='flex items-center gap-1'>
					<input type='checkbox' checked={indicators.showRectangles} onChange={(e) => onIndicatorChange('showRectangles', e.target.checked)} className='rounded' />
					<span className='text-gray-400 text-sm'>Rectangle</span>
				</label>

				<label className='flex items-center gap-1'>
					<input type='checkbox' checked={indicators.showHeadShoulders} onChange={(e) => onIndicatorChange('showHeadShoulders', e.target.checked)} className='rounded' />
					<span className='text-gray-400 text-sm'>Head & Shoulders</span>
				</label>
			</div>
		</div>
	)
}
