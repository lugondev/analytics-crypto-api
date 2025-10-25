'use client'

import {useEffect, useMemo, useState, useRef} from 'react'
import {usePathname, useRouter, useSearchParams} from 'next/navigation'

type OHLC = {time: number; open: number; high: number; low: number; close: number; volume: number}

type Props = {
	symbol: string
	interval: string
	limit?: number
}

function sma(values: number[], period: number): (number | null)[] {
	const out: (number | null)[] = new Array(values.length).fill(null)
	let sum = 0
	for (let i = 0; i < values.length; i++) {
		sum += values[i]
		if (i >= period) sum -= values[i - period]
		if (i >= period - 1) out[i] = sum / period
	}
	return out
}

function ema(values: number[], period: number): (number | null)[] {
	const out: (number | null)[] = new Array(values.length).fill(null)
	const k = 2 / (period + 1)
	let prev: number | null = null
	for (let i = 0; i < values.length; i++) {
		if (i === 0) {
			prev = values[i]
			out[i] = prev
		} else {
			prev = (values[i] - (prev as number)) * k + (prev as number)
			out[i] = prev
		}
	}
	return out
}

function stddev(values: number[], period: number): (number | null)[] {
	const out: (number | null)[] = new Array(values.length).fill(null)
	for (let i = 0; i < values.length; i++) {
		if (i >= period - 1) {
			const slice = values.slice(i - period + 1, i + 1)
			const mean = slice.reduce((a, b) => a + b, 0) / slice.length
			const variance = slice.reduce((a, b) => a + (b - mean) * (b - mean), 0) / slice.length
			out[i] = Math.sqrt(variance)
		}
	}
	return out
}

function rsi(values: number[], period = 14): (number | null)[] {
	const out: (number | null)[] = new Array(values.length).fill(null)
	let avgGain = 0
	let avgLoss = 0
	for (let i = 1; i < values.length; i++) {
		const change = values[i] - values[i - 1]
		const gain = Math.max(0, change)
		const loss = Math.max(0, -change)
		if (i <= period) {
			avgGain += gain
			avgLoss += loss
			if (i === period) {
				avgGain /= period
				avgLoss /= period
				const rs = avgLoss === 0 ? Infinity : avgGain / avgLoss
				out[i] = 100 - 100 / (1 + rs)
			}
		} else {
			avgGain = (avgGain * (period - 1) + gain) / period
			avgLoss = (avgLoss * (period - 1) + loss) / period
			const rs = avgLoss === 0 ? Infinity : avgGain / avgLoss
			out[i] = 100 - 100 / (1 + rs)
		}
	}
	return out
}

function macd(values: number[], fast = 12, slow = 26, signal = 9) {
	const emaFast = ema(values, fast)
	const emaSlow = ema(values, slow)
	const macdLine: (number | null)[] = values.map((_, i) => (emaFast[i] != null && emaSlow[i] != null ? (emaFast[i] as number) - (emaSlow[i] as number) : null))
	const signalLine = ema(
		macdLine.map((v) => (v == null ? 0 : v)),
		signal,
	)
	const histogram: (number | null)[] = macdLine.map((v, i) => (v != null && signalLine[i] != null ? (v as number) - (signalLine[i] as number) : null))
	return {macdLine, signalLine, histogram}
}

function findSwings(ohlc: OHLC[], lookback = 3) {
	const swings = ohlc.map((bar, i) => {
		const h = Number(bar.high),
			l = Number(bar.low)
		const prevs = ohlc.slice(Math.max(0, i - lookback), i)
		const nexts = ohlc.slice(i + 1, Math.min(ohlc.length, i + 1 + lookback))
		const isHigh = prevs.every((p) => h >= Number(p.high)) && nexts.every((n) => h >= Number(n.high))
		const isLow = prevs.every((p) => l <= Number(p.low)) && nexts.every((n) => l <= Number(n.low))
		return {index: i, isHigh, isLow, high: h, low: l}
	})
	return swings
}

export default function ChartPanel({symbol, interval, limit = 300}: Props) {
	const [data, setData] = useState<OHLC[]>([])
	const [chartPatterns, setChartPatterns] = useState<any>({})
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)

	// Overlay toggles and periods
	const [showEMA, setShowEMA] = useState(true)
	const [showBB, setShowBB] = useState(true)
	const [showSwing, setShowSwing] = useState(true)
	const [showRSI, setShowRSI] = useState(true)
	const [showBullBearFlags, setShowBullBearFlags] = useState(true)
	const [showTriangles, setShowTriangles] = useState(true)
	const [showChannels, setShowChannels] = useState(true)
	const [showDoubleTopsBottoms, setShowDoubleTopsBottoms] = useState(true)
	const [showTripleTopsBottoms, setShowTripleTopsBottoms] = useState(true)
	const [showRectangles, setShowRectangles] = useState(true)
	const [showHeadShoulders, setShowHeadShoulders] = useState(true)
	const [emaFast, setEmaFast] = useState(20)
	const [emaSlow, setEmaSlow] = useState(50)
	const [bbPeriod, setBbPeriod] = useState(20)
	const [bbK, setBbK] = useState(2)
	const [rsiPeriod, setRsiPeriod] = useState(14)
	const [macdFast, setMacdFast] = useState(12)
	const [macdSlow, setMacdSlow] = useState(26)
	const [macdSignal, setMacdSignal] = useState(9)

  // Zoom and pan state
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panX, setPanX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Copy image state and ref
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

	// URL sync
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const paramToBool = (val: string | null, def: boolean) => (val == null ? def : val === '1' || val === 'true')
	const paramToNum = (val: string | null, def: number) => (val == null ? def : Number(val))
	const buildUrl = (updates: Partial<Record<string, string | number | boolean>>) => {
		const params = new URLSearchParams(searchParams ? searchParams.toString() : '')
		Object.entries(updates).forEach(([k, v]) => {
			if (typeof v === 'boolean') params.set(k, v ? '1' : '0')
			else params.set(k, String(v))
		})
		return `${pathname}?${params.toString()}`
	}

	useEffect(() => {
		setShowEMA(paramToBool(searchParams.get('showEMA'), true))
		setShowBB(paramToBool(searchParams.get('showBB'), true))
		setShowSwing(paramToBool(searchParams.get('showSwing'), true))
		setShowRSI(paramToBool(searchParams.get('showRSI'), true))
		setShowBullBearFlags(paramToBool(searchParams.get('showBullBearFlags'), true))
		setShowTriangles(paramToBool(searchParams.get('showTriangles'), true))
		setShowChannels(paramToBool(searchParams.get('showChannels'), true))
		setShowDoubleTopsBottoms(paramToBool(searchParams.get('showDoubleTopsBottoms'), true))
		setShowTripleTopsBottoms(paramToBool(searchParams.get('showTripleTopsBottoms'), true))
		setShowRectangles(paramToBool(searchParams.get('showRectangles'), true))
		setShowHeadShoulders(paramToBool(searchParams.get('showHeadShoulders'), true))
		setEmaFast(paramToNum(searchParams.get('emaFast'), 20))
		setEmaSlow(paramToNum(searchParams.get('emaSlow'), 50))
		setBbPeriod(paramToNum(searchParams.get('bbPeriod'), 20))
		setBbK(paramToNum(searchParams.get('bbK'), 2))
		setRsiPeriod(paramToNum(searchParams.get('rsiPeriod'), 14))
		setMacdFast(paramToNum(searchParams.get('macdFast'), 12))
		setMacdSlow(paramToNum(searchParams.get('macdSlow'), 26))
		setMacdSignal(paramToNum(searchParams.get('macdSignal'), 9))
	}, [searchParams])

	useEffect(() => {
		let aborted = false
		const fetchData = async () => {
			try {
				setLoading(true)
				setError(null)
				const res = await fetch(`/api/ta/analyze?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}&limit=${limit}`, {cache: 'no-store'})
				const json = await res.json()
				if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`)
				if (!aborted) {
					setData(json?.ohlc || [])
					setChartPatterns(json?.chartPatterns || {})
				}
			} catch (e: any) {
				if (!aborted) setError(e?.message || 'Fetch error')
			} finally {
				if (!aborted) setLoading(false)
			}
		}
		fetchData()
		return () => {
			aborted = true
		}
	}, [symbol, interval, limit])

	const closes = useMemo(() => data.map((d) => d.close), [data])
	const smaMid = useMemo(() => sma(closes, bbPeriod), [closes, bbPeriod])
	const emaFastArr = useMemo(() => ema(closes, emaFast), [closes, emaFast])
	const emaSlowArr = useMemo(() => ema(closes, emaSlow), [closes, emaSlow])
	const bbStd = useMemo(() => stddev(closes, bbPeriod), [closes, bbPeriod])
	const bbUpper = useMemo(() => closes.map((_, i) => (smaMid[i] != null && bbStd[i] != null ? (smaMid[i] as number) + bbK * (bbStd[i] as number) : null)), [closes, smaMid, bbStd, bbK])
	const bbLower = useMemo(() => closes.map((_, i) => (smaMid[i] != null && bbStd[i] != null ? (smaMid[i] as number) - bbK * (bbStd[i] as number) : null)), [closes, smaMid, bbStd, bbK])
	const rsiArr = useMemo(() => rsi(closes, rsiPeriod), [closes, rsiPeriod])
	const {macdLine, signalLine, histogram} = useMemo(() => macd(closes, macdFast, macdSlow, macdSignal), [closes, macdFast, macdSlow, macdSignal])
	const swings = useMemo(() => findSwings(data, 3), [data])

	// Improve MACD visibility: dynamic scaling based on max absolute value
	const macdAbsMax = useMemo(() => {
		let m = 0
		for (let i = 0; i < macdLine.length; i++) {
			const ml = macdLine[i]
			const sl = signalLine[i]
			const hi = histogram[i]
			if (ml != null && Math.abs(ml as number) > m) m = Math.abs(ml as number)
			if (sl != null && Math.abs(sl as number) > m) m = Math.abs(sl as number)
			if (hi != null && Math.abs(hi as number) > m) m = Math.abs(hi as number)
		}
		return m || 1
	}, [macdLine, signalLine, histogram])

	// Chart dimensions (multi-panel)
	const width = 1000
	const priceH = 320
	const rsiH = 120
	const macdH = 120
	const pad = 24
	const height = priceH + pad + (showRSI ? rsiH + pad : 0) + macdH + pad
	const margin = {top: 10, right: 20, bottom: 20, left: 50}
	const innerW = width - margin.left - margin.right

	const {minLow, maxHigh} = useMemo(() => {
		let minLow = Infinity
		let maxHigh = -Infinity
		for (const d of data) {
			if (d.low < minLow) minLow = d.low
			if (d.high > maxHigh) maxHigh = d.high
		}
		if (!isFinite(minLow) || !isFinite(maxHigh)) {
			minLow = 0
			maxHigh = 1
		}
		return {minLow, maxHigh}
	}, [data])

	const yScalePrice = (price: number) => {
		const range = maxHigh - minLow || 1
		const p = (price - minLow) / range
		return margin.top + (1 - p) * priceH
	}
	const xScale = (i: number) => margin.left + (i / Math.max(1, data.length - 1)) * innerW
	const candleW = Math.max(1, innerW / Math.max(60, data.length))

	if (loading) {
		return <div className='text-sm text-gray-400'>Loading chart...</div>
	}
	if (error) {
		return <div className='text-sm text-red-400'>Chart load error: {error}</div>
	}
	if (!data.length) {
		return <div className='text-sm text-gray-400'>No data to render chart.</div>
	}

	return (
		<div className='mt-3 overflow-x-auto'>
			{/* Controls */}
			<div className='mb-2 flex flex-wrap items-center gap-3 text-xs'>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showEMA}
						onChange={(e) => {
							setShowEMA(e.target.checked)
							router.replace(buildUrl({showEMA: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>EMA</span>
				</label>
				<select
					value={emaFast}
					onChange={(e) => {
						const v = parseInt(e.target.value)
						setEmaFast(v)
						router.replace(buildUrl({emaFast: v}))
					}}
					className='px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'>
					{[9, 20, 50].map((p) => (
						<option key={p} value={p}>
							EMA {p}
						</option>
					))}
				</select>
				<select
					value={emaSlow}
					onChange={(e) => {
						const v = parseInt(e.target.value)
						setEmaSlow(v)
						router.replace(buildUrl({emaSlow: v}))
					}}
					className='px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'>
					{[20, 50, 100].map((p) => (
						<option key={p} value={p}>
							EMA {p}
						</option>
					))}
				</select>

				<label className='inline-flex items-center gap-1 ml-2'>
					<input
						type='checkbox'
						checked={showBB}
						onChange={(e) => {
							setShowBB(e.target.checked)
							router.replace(buildUrl({showBB: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>BB</span>
				</label>
				<span className='text-gray-400'>period</span>
				<input
					type='number'
					min={10}
					max={50}
					step={1}
					value={bbPeriod}
					onChange={(e) => {
						const v = parseInt(e.target.value || '20')
						setBbPeriod(v)
						router.replace(buildUrl({bbPeriod: v}))
					}}
					className='w-16 px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'
				/>
				<span className='text-gray-400'>k</span>
				<input
					type='number'
					min={1}
					max={3}
					step={0.5}
					value={bbK}
					onChange={(e) => {
						const v = parseFloat(e.target.value || '2')
						setBbK(v)
						router.replace(buildUrl({bbK: v}))
					}}
					className='w-16 px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'
				/>

				<label className='inline-flex items-center gap-1 ml-2'>
					<input
						type='checkbox'
						checked={showRSI}
						onChange={(e) => {
							setShowRSI(e.target.checked)
							router.replace(buildUrl({showRSI: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>RSI</span>
				</label>
				<input
					type='number'
					min={7}
					max={21}
					step={1}
					value={rsiPeriod}
					onChange={(e) => {
						const v = parseInt(e.target.value || '14')
						setRsiPeriod(v)
						router.replace(buildUrl({rsiPeriod: v}))
					}}
					className='w-16 px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'
				/>

				<span className='ml-2 text-gray-400'>MACD</span>
				<input
					type='number'
					min={6}
					max={18}
					step={1}
					value={macdFast}
					onChange={(e) => {
						const v = parseInt(e.target.value || '12')
						setMacdFast(v)
						router.replace(buildUrl({macdFast: v}))
					}}
					className='w-14 px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'
				/>
				<input
					type='number'
					min={20}
					max={35}
					step={1}
					value={macdSlow}
					onChange={(e) => {
						const v = parseInt(e.target.value || '26')
						setMacdSlow(v)
						router.replace(buildUrl({macdSlow: v}))
					}}
					className='w-14 px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'
				/>
				<input
					type='number'
					min={6}
					max={18}
					step={1}
					value={macdSignal}
					onChange={(e) => {
						const v = parseInt(e.target.value || '9')
						setMacdSignal(v)
						router.replace(buildUrl({macdSignal: v}))
					}}
					className='w-14 px-1 py-0.5 rounded bg-gray-900 text-gray-300 border border-gray-800'
				/>

				<label className='inline-flex items-center gap-1 ml-2'>
					<input
						type='checkbox'
						checked={showSwing}
						onChange={(e) => {
							setShowSwing(e.target.checked)
							router.replace(buildUrl({showSwing: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Swing</span>
				</label>
			</div>

			{/* Pattern toggles */}
			<div className='mb-2 flex flex-wrap items-center gap-3 text-xs'>
				<span className='text-gray-400'>Patterns:</span>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showBullBearFlags}
						onChange={(e) => {
							setShowBullBearFlags(e.target.checked)
							router.replace(buildUrl({showBullBearFlags: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Bull/Bear Flag</span>
				</label>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showTriangles}
						onChange={(e) => {
							setShowTriangles(e.target.checked)
							router.replace(buildUrl({showTriangles: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Triangle</span>
				</label>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showChannels}
						onChange={(e) => {
							setShowChannels(e.target.checked)
							router.replace(buildUrl({showChannels: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Channel</span>
				</label>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showDoubleTopsBottoms}
						onChange={(e) => {
							setShowDoubleTopsBottoms(e.target.checked)
							router.replace(buildUrl({showDoubleTopsBottoms: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Double Top/Bottom</span>
				</label>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showTripleTopsBottoms}
						onChange={(e) => {
							setShowTripleTopsBottoms(e.target.checked)
							router.replace(buildUrl({showTripleTopsBottoms: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Triple Top/Bottom</span>
				</label>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showRectangles}
						onChange={(e) => {
							setShowRectangles(e.target.checked)
							router.replace(buildUrl({showRectangles: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Rectangle</span>
				</label>
				<label className='inline-flex items-center gap-1'>
					<input
						type='checkbox'
						checked={showHeadShoulders}
						onChange={(e) => {
							setShowHeadShoulders(e.target.checked)
							router.replace(buildUrl({showHeadShoulders: e.target.checked}))
						}}
					/>{' '}
					<span className='text-gray-300'>Head & Shoulders</span>
				</label>
			</div>

			{/* Copy chart button on a new line */}

			{/* Copy chart button on a new line */}
			<div className='mb-2 flex items-center gap-3 text-xs'>
				<button
					type='button'
					onClick={async () => {
						setCopyStatus(null)
						const svgEl = svgRef.current
						if (!svgEl) {
							setCopyStatus('Chart not found to copy')
							return
						}
						try {
							// Serialize SVG
							const serializer = new XMLSerializer()
							const clone = svgEl.cloneNode(true) as SVGSVGElement
							if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
							const svgString = serializer.serializeToString(clone)
							const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString)

							// Convert to PNG via Canvas for broader clipboard support
							const img = new Image()
							img.onload = () => {
								const canvas = document.createElement('canvas')
								canvas.width = svgEl.width.baseVal.value
								canvas.height = svgEl.height.baseVal.value
								const ctx = canvas.getContext('2d')
								if (!ctx) {
									setCopyStatus('Canvas unavailable')
									return
								}
								ctx.drawImage(img, 0, 0)
								canvas.toBlob(async (blob) => {
									if (!blob) {
										setCopyStatus('PNG creation failed')
										return
									}
									try {
										if (navigator.clipboard && (navigator.clipboard as any).write) {
											await (navigator.clipboard as any).write([new (window as any).ClipboardItem({'image/png': blob})])
											setCopyStatus('Chart image copied to clipboard')
										} else {
											// Fallback: download
											const link = document.createElement('a')
											link.href = URL.createObjectURL(blob)
											link.download = `chart-${symbol}-${interval}.png`
											link.click()
											URL.revokeObjectURL(link.href)
											setCopyStatus('Browser does not support image copy. PNG downloaded')
										}
									} catch (err) {
										// Fallback: download on error
										const link = document.createElement('a')
										link.href = URL.createObjectURL(blob)
										link.download = `chart-${symbol}-${interval}.png`
										link.click()
										URL.revokeObjectURL(link.href)
										setCopyStatus('Unable to copy to clipboard. PNG downloaded')
									}
								}, 'image/png')
							}
							img.onerror = () => setCopyStatus('Unable to convert SVG to image')
							img.src = dataUrl
						} catch (e: any) {
							setCopyStatus(e?.message || 'Unknown copy error')
						}
					}}
					className='px-2 py-1 rounded bg-gray-800 text-gray-200 border border-gray-700 hover:bg-gray-700'
					title='Copy chart image'>
					Copy chart
				</button>
				{copyStatus && <span className='text-gray-400'>{copyStatus}</span>}
			</div>
			<svg
				ref={svgRef}
				width={width}
				height={height}
				className='min-w-[1000px] cursor-grab'
				onWheel={(e) => {
					e.preventDefault();
					const delta = e.deltaY > 0 ? 0.9 : 1.1;
					setZoomLevel(prev => Math.max(0.1, Math.min(5, prev * delta)));
				}}
				onMouseDown={(e) => {
					setIsDragging(true);
					setDragStart({ x: e.clientX - panX, y: e.clientY });
				}}
				onMouseMove={(e) => {
					if (isDragging) {
						setPanX(e.clientX - dragStart.x);
					}
				}}
				onMouseUp={() => setIsDragging(false)}
				onMouseLeave={() => setIsDragging(false)}
				style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
			>
				<g transform={`scale(${zoomLevel}) translate(${panX / zoomLevel}, 0)`}>
					{/* Background */}
					<rect x={0} y={0} width={width} height={height} fill='#0b0b0b' />

				{/* PRICE PANEL */}
				{/* Grid lines */}
				{Array.from({length: 4}).map((_, i) => {
					const y = margin.top + (i / 3) * priceH
					const price = maxHigh - (i / 3) * (maxHigh - minLow)
					return (
						<g key={`grid-${i}`}>
							<line x1={margin.left} y1={y} x2={width - margin.right} y2={y} stroke='#1f2937' strokeDasharray='4 4' />
							<text x={5} y={y + 4} fill='#9CA3AF' fontSize={10}>
								{price.toFixed(2)}
							</text>
						</g>
					)
				})}

				{/* Candlesticks */}
				{data.map((d, i) => {
					const x = xScale(i)
					const openY = yScalePrice(d.open)
					const closeY = yScalePrice(d.close)
					const highY = yScalePrice(d.high)
					const lowY = yScalePrice(d.low)
					const up = d.close >= d.open
					const color = up ? '#10B981' : '#EF4444' // green/red
					const bodyY = Math.min(openY, closeY)
					const bodyH = Math.max(1, Math.abs(openY - closeY))
					return (
						<g key={`candle-${i}`}>
							<line x1={x} y1={highY} x2={x} y2={lowY} stroke={color} strokeWidth={1} />
							<rect x={x - candleW / 2} y={bodyY} width={candleW} height={bodyH} fill={color} opacity={0.7} />
						</g>
					)
				})}

				{/* EMA overlays */}
				{showEMA && emaFastArr.map((v, i) => (v != null && i > 0 && emaFastArr[i - 1] != null ? <line key={`emaF-${i}`} x1={xScale(i - 1)} y1={yScalePrice(emaFastArr[i - 1] as number)} x2={xScale(i)} y2={yScalePrice(v as number)} stroke='#3B82F6' strokeWidth={1.5} /> : null))}
				{showEMA && emaSlowArr.map((v, i) => (v != null && i > 0 && emaSlowArr[i - 1] != null ? <line key={`emaS-${i}`} x1={xScale(i - 1)} y1={yScalePrice(emaSlowArr[i - 1] as number)} x2={xScale(i)} y2={yScalePrice(v as number)} stroke='#F59E0B' strokeWidth={1.5} /> : null))}

				{/* Bollinger Bands (20, 2) */}
				{showBB && bbUpper.map((v, i) => (v != null && i > 0 && bbUpper[i - 1] != null ? <line key={`bbu-${i}`} x1={xScale(i - 1)} y1={yScalePrice(bbUpper[i - 1] as number)} x2={xScale(i)} y2={yScalePrice(v as number)} stroke='#9CA3AF' strokeWidth={1} /> : null))}
				{showBB && bbLower.map((v, i) => (v != null && i > 0 && bbLower[i - 1] != null ? <line key={`bbl-${i}`} x1={xScale(i - 1)} y1={yScalePrice(bbLower[i - 1] as number)} x2={xScale(i)} y2={yScalePrice(v as number)} stroke='#9CA3AF' strokeWidth={1} /> : null))}

				{/* Swing markers */}
				{showSwing &&
					swings
						.filter((s) => s.isHigh)
						.slice(-20)
						.map((s) => <circle key={`sh-${s.index}`} cx={xScale(s.index)} cy={yScalePrice(s.high)} r={3} fill='#F472B6' />)}
				{showSwing &&
					swings
						.filter((s) => s.isLow)
						.slice(-20)
						.map((s) => <circle key={`sl-${s.index}`} cx={xScale(s.index)} cy={yScalePrice(s.low)} r={3} fill='#60A5FA' />)}

				{/* Chart Patterns */}
				{Object.values(chartPatterns)
					.flat()
					.map((pattern: any, idx: number) => {
						if (!pattern || pattern.start >= swings.length || pattern.end >= swings.length) return null
						let showThis = false
						if (pattern.type.includes('Bull Flag') || pattern.type.includes('Bear Flag')) showThis = showBullBearFlags
						else if (pattern.type.includes('Triangle')) showThis = showTriangles
						else if (pattern.type.includes('Channel')) showThis = showChannels
						else if (pattern.type.includes('Double')) showThis = showDoubleTopsBottoms
						else if (pattern.type.includes('Triple')) showThis = showTripleTopsBottoms
						else if (pattern.type.includes('Rectangle')) showThis = showRectangles
						else if (pattern.type.includes('Head')) showThis = showHeadShoulders
						if (!showThis) return null

						const startIdx = pattern.start
						const endIdx = pattern.end
						let color = '#FFFFFF' // default white
						if (pattern.type.includes('Bull')) color = '#10B981' // green
						else if (pattern.type.includes('Bear')) color = '#EF4444' // red
						else if (pattern.type.includes('Triangle')) color = '#F59E0B' // yellow
						else if (pattern.type.includes('Channel')) color = '#8B5CF6' // purple
						else if (pattern.type.includes('Top') || pattern.type.includes('Bottom')) color = '#EC4899' // pink
						else if (pattern.type.includes('Rectangle')) color = '#06B6D4' // cyan
						else if (pattern.type.includes('Head')) color = '#84CC16' // lime
						// Draw lines connecting relevant swings
						const relevantSwings = swings.slice(startIdx, endIdx + 1).filter((s) => s.isHigh || s.isLow)
						const points: [number, number][] = relevantSwings.map((s) => [xScale(s.index), yScalePrice(s.isHigh ? s.high : s.low)])
						return <g key={`pattern-${idx}`}>{points.map((p, i) => (i > 0 ? <line key={`p-${i}`} x1={points[i - 1][0]} y1={points[i - 1][1]} x2={p[0]} y2={p[1]} stroke={color} strokeWidth={2} opacity={0.7} /> : null))}</g>
					})}

				{/* Legend PRICE */}
				<g>
					{/* Move legend to left side */}
					<rect x={margin.left + 10} y={10} width={300} height={120} fill='#111827' stroke='#1F2937' />
					<circle cx={margin.left + 25} cy={25} r={4} fill='#3B82F6' />
					<text x={margin.left + 35} y={29} fill='#D1D5DB' fontSize={12}>
						EMA {emaFast}
					</text>
					<circle cx={margin.left + 85} cy={25} r={4} fill='#F59E0B' />
					<text x={margin.left + 95} y={29} fill='#D1D5DB' fontSize={12}>
						EMA {emaSlow}
					</text>
					<rect x={margin.left + 25} y={40} width={14} height={2} fill='#9CA3AF' />
					<text x={margin.left + 45} y={45} fill='#D1D5DB' fontSize={12}>
						BB({bbPeriod},{bbK})
					</text>
					{/* Patterns legend */}
					<text x={margin.left + 15} y={65} fill='#D1D5DB' fontSize={12} fontWeight='bold'>
						Patterns:
					</text>
					<line x1={margin.left + 25} y1={75} x2={margin.left + 45} y2={75} stroke='#10B981' strokeWidth={2} />
					<text x={margin.left + 50} y={79} fill='#D1D5DB' fontSize={10}>
						Bull/Bear Flag
					</text>
					<line x1={margin.left + 25} y1={90} x2={margin.left + 45} y2={90} stroke='#F59E0B' strokeWidth={2} />
					<text x={margin.left + 50} y={94} fill='#D1D5DB' fontSize={10}>
						Triangle
					</text>
					<line x1={margin.left + 25} y1={105} x2={margin.left + 45} y2={105} stroke='#8B5CF6' strokeWidth={2} />
					<text x={margin.left + 50} y={109} fill='#D1D5DB' fontSize={10}>
						Channel
					</text>
					<line x1={margin.left + 140} y1={75} x2={margin.left + 160} y2={75} stroke='#EC4899' strokeWidth={2} />
					<text x={margin.left + 165} y={79} fill='#D1D5DB' fontSize={10}>
						Double/Top Bottom
					</text>
					<line x1={margin.left + 140} y1={90} x2={margin.left + 160} y2={90} stroke='#06B6D4' strokeWidth={2} />
					<text x={margin.left + 165} y={94} fill='#D1D5DB' fontSize={10}>
						Rectangle
					</text>
					<line x1={margin.left + 140} y1={105} x2={margin.left + 160} y2={105} stroke='#84CC16' strokeWidth={2} />
					<text x={margin.left + 165} y={109} fill='#D1D5DB' fontSize={10}>
						Head & Shoulders
					</text>
				</g>

				{/* RSI PANEL */}
				<g transform={`translate(0, ${priceH + pad})`}>
					<rect x={margin.left} y={0} width={innerW} height={rsiH} fill='#0b0b0b' />
					{/* grid */}
					{[30, 50, 70].map((lvl, idx) => (
						<g key={`rsi-grid-${idx}`}>
							<line x1={margin.left} y1={rsiH - (lvl / 100) * rsiH} x2={width - margin.right} y2={rsiH - (lvl / 100) * rsiH} stroke='#1f2937' strokeDasharray={lvl === 50 ? '2 2' : '4 4'} />
							<text x={5} y={rsiH - (lvl / 100) * rsiH + 4} fill='#9CA3AF' fontSize={10}>
								{lvl}
							</text>
						</g>
					))}
					{/* line */}
					{rsiArr.map((v, i) => (v != null && i > 0 && rsiArr[i - 1] != null ? <line key={`rsi-${i}`} x1={xScale(i - 1)} y1={rsiH - ((rsiArr[i - 1] as number) / 100) * rsiH} x2={xScale(i)} y2={rsiH - ((v as number) / 100) * rsiH} stroke='#22D3EE' strokeWidth={1.5} /> : null))}
					<text x={width - margin.right - 120} y={12} fill='#D1D5DB' fontSize={12}>
						RSI({rsiPeriod})
					</text>
				</g>

				{/* MACD PANEL */}
				<g transform={`translate(0, ${priceH + pad + (showRSI ? rsiH + pad : 0)})`}>
					<rect x={margin.left} y={0} width={innerW} height={macdH} fill='#0b0b0b' />
					{/* zero line */}
					<line x1={margin.left} y1={macdH / 2} x2={width - margin.right} y2={macdH / 2} stroke='#374151' strokeWidth={1.5} />
					{/* lines */}
					{macdLine.map((v, i) => (v != null && i > 0 && macdLine[i - 1] != null ? <line key={`macd-${i}`} x1={xScale(i - 1)} y1={macdH / 2 - ((macdLine[i - 1] as number) / macdAbsMax) * (macdH / 2 - 10)} x2={xScale(i)} y2={macdH / 2 - ((v as number) / macdAbsMax) * (macdH / 2 - 10)} stroke='#10B981' strokeWidth={1.8} /> : null))}
					{signalLine.map((v, i) => (v != null && i > 0 && signalLine[i - 1] != null ? <line key={`signal-${i}`} x1={xScale(i - 1)} y1={macdH / 2 - ((signalLine[i - 1] as number) / macdAbsMax) * (macdH / 2 - 10)} x2={xScale(i)} y2={macdH / 2 - ((v as number) / macdAbsMax) * (macdH / 2 - 10)} stroke='#F59E0B' strokeWidth={1.8} /> : null))}
					{/* histogram */}
					{histogram.map((v, i) => {
						if (v == null) return null
						const up = (v as number) >= 0
						const h = Math.max(2, Math.abs(((v as number) / macdAbsMax) * (macdH / 2 - 10)))
						return <rect key={`hist-${i}`} x={xScale(i) - Math.max(2, candleW) / 2} y={macdH / 2 - (up ? h : 0)} width={Math.max(2, candleW)} height={h} fill={up ? '#10B981' : '#EF4444'} opacity={0.7} />
					})}

					{/* MACD legend for clarity */}
					<g>
						<rect x={margin.left + 10} y={8} width={160} height={24} fill='#111827' stroke='#1F2937' />
						<line x1={margin.left + 20} y1={20} x2={margin.left + 40} y2={20} stroke='#10B981' strokeWidth={2} />
						<text x={margin.left + 45} y={24} fill='#D1D5DB' fontSize={12}>
							MACD
						</text>
						<line x1={margin.left + 90} y1={20} x2={margin.left + 110} y2={20} stroke='#F59E0B' strokeWidth={2} />
						<text x={margin.left + 115} y={24} fill='#D1D5DB' fontSize={12}>
							Signal
						</text>
					</g>

					<text x={width - margin.right - 160} y={12} fill='#D1D5DB' fontSize={12}>
						MACD({macdFast},{macdSlow},{macdSignal})
					</text>
				</g>
				</g>
			</svg>
		</div>
	)
}
