'use client'

interface BollingerBand {
  upper: number
  middle: number
  lower: number
  width: number
}

interface ChartPattern {
  type: string
  confidence?: number
  startTime?: number
  endTime?: number
}

interface StructurePoint {
  type: string
  time: number
  price: number
}

interface LiquiditySweep {
  type: string
  time: number
  price: number
}

interface TechnicalData {
  trend: string
  rsi: number[]
  bb: BollingerBand[]
  macd: {
    hist: number[]
    macd: number[]
    signal: number[]
  }
  stoch: {
    K: number[]
    D: number[]
  }
  atr: number[]
  fib: {
    low: number
    high: number
  }
  patterns: string[][]
  chartPatterns: {
    bullBearFlags: ChartPattern[]
    triangles: ChartPattern[]
    channels: ChartPattern[]
    doubleTopsBottoms: ChartPattern[]
    tripleTopsBottoms: ChartPattern[]
    rectangles: ChartPattern[]
    headShoulders: ChartPattern[]
  }
  structure: {
    bos: StructurePoint[]
    choch: StructurePoint[]
  }
  liquidity: {
    sweeps: LiquiditySweep[]
  }
  supportResistance: {
    support: Array<{center: number}>
    resistance: Array<{center: number}>
  }
  volume: {
    trend: string
    climax: boolean
  }
  divergence: Array<{type: string}>
  risk: {
    adr?: number
    slSuggestion?: number
  }
  summaryText: string
}

interface TechnicalAnalysisSummaryProps {
  data: TechnicalData
  symbol: string
}

export default function TechnicalAnalysisSummary({ data, symbol }: TechnicalAnalysisSummaryProps) {
  if (!data) return null

  const getRSISignal = (rsi: number) => {
    if (rsi >= 70) return { text: 'Overbought', color: 'text-red-600' }
    if (rsi <= 30) return { text: 'Oversold', color: 'text-green-600' }
    if (rsi >= 60) return { text: 'Bullish', color: 'text-green-500' }
    if (rsi <= 40) return { text: 'Bearish', color: 'text-red-500' }
    return { text: 'Neutral', color: 'text-gray-500' }
  }

  const getTrendColor = (trend: string) => {
    return trend === 'up' ? 'text-green-600' : 'text-red-600'
  }

  const getMACDSignal = (hist: number) => {
    if (hist > 0) return { text: 'Bullish', color: 'text-green-600' }
    if (hist < 0) return { text: 'Bearish', color: 'text-red-600' }
    return { text: 'Neutral', color: 'text-gray-500' }
  }

  const currentRSI = data.rsi[data.rsi.length - 1]
  const currentBB = data.bb[data.bb.length - 1]
  const currentATR = data.atr[data.atr.length - 1]
  const currentMACDHist = data.macd.hist[data.macd.hist.length - 1]
  const currentStochK = data.stoch.K[data.stoch.K.length - 1]

  const rsiSignal = getRSISignal(currentRSI)
  const macdSignal = getMACDSignal(currentMACDHist)

  const allChartPatterns = [
    ...data.chartPatterns.bullBearFlags,
    ...data.chartPatterns.triangles,
    ...data.chartPatterns.channels,
    ...data.chartPatterns.doubleTopsBottoms,
    ...data.chartPatterns.tripleTopsBottoms,
    ...data.chartPatterns.rectangles,
    ...data.chartPatterns.headShoulders
  ]

  const recentPatterns = data.patterns[data.patterns.length - 1] || []
  const recentSupport = data.supportResistance.support.slice(-2)
  const recentResistance = data.supportResistance.resistance.slice(-2)
  const recentDivergence = data.divergence.slice(-2)

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mt-4">
      <h3 className="text-lg font-semibold mb-4">Technical Analysis Summary - {symbol}</h3>
      
      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded">
          <h4 className="font-medium mb-2">Market Trend</h4>
          <div className={`text-xl font-bold ${getTrendColor(data.trend)}`}>
            {data.trend.toUpperCase()}
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded">
          <h4 className="font-medium mb-2">Risk Level</h4>
          <div className="text-sm">
            <div>ATR: {currentATR?.toFixed(2) || 'N/A'}</div>
            {data.risk.adr && <div>ADR: {data.risk.adr.toFixed(2)}</div>}
            {data.risk.slSuggestion && <div>Stop Loss: {data.risk.slSuggestion.toFixed(2)}</div>}
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded">
          <h4 className="font-medium mb-2">Volume Analysis</h4>
          <div className="text-sm">
            <div>Trend: <span className={data.volume.trend === 'bullish' ? 'text-green-600' : 'text-red-600'}>
              {data.volume.trend}
            </span></div>
            <div>Climax: {data.volume.climax ? '⚠️ Yes' : '✅ No'}</div>
          </div>
        </div>
      </div>

      {/* Technical Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">RSI (14)</h4>
          <div className="text-lg font-bold">{currentRSI?.toFixed(1) || 'N/A'}</div>
          <div className={`text-xs ${rsiSignal.color}`}>{rsiSignal.text}</div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">MACD</h4>
          <div className="text-lg font-bold">{currentMACDHist?.toFixed(4) || 'N/A'}</div>
          <div className={`text-xs ${macdSignal.color}`}>{macdSignal.text}</div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Stochastic K</h4>
          <div className="text-lg font-bold">{currentStochK?.toFixed(1) || 'N/A'}</div>
          <div className="text-xs text-gray-500">
            {currentStochK > 80 ? 'Overbought' : currentStochK < 20 ? 'Oversold' : 'Normal'}
          </div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Bollinger Width</h4>
          <div className="text-lg font-bold">
            {currentBB?.width ? (currentBB.width * 100).toFixed(2) + '%' : 'N/A'}
          </div>
          <div className="text-xs text-gray-500">Volatility</div>
        </div>
      </div>

      {/* Support & Resistance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">Support Levels</h4>
          <div className="space-y-1">
            {recentSupport.map((level, idx) => (
              <div key={idx} className="text-green-600 font-mono text-sm">
                {level.center.toFixed(2)}
              </div>
            ))}
          </div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">Resistance Levels</h4>
          <div className="space-y-1">
            {recentResistance.map((level, idx) => (
              <div key={idx} className="text-red-600 font-mono text-sm">
                {level.center.toFixed(2)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Patterns */}
      <div className="mb-6">
        <h4 className="font-medium mb-2">Chart Patterns Detected</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 p-3 rounded">
            <h5 className="text-sm font-medium mb-1">Candlestick Patterns</h5>
            <div className="text-sm">
              {recentPatterns.length > 0 ? recentPatterns.join(', ') : 'None detected'}
            </div>
          </div>

          <div className="border border-gray-200 p-3 rounded">
            <h5 className="text-sm font-medium mb-1">Formation Patterns</h5>
            <div className="text-sm">
              {allChartPatterns.length > 0 
                ? allChartPatterns.map(p => p.type).join(', ')
                : 'None detected'
              }
            </div>
          </div>
        </div>
      </div>

      {/* Market Structure */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Break of Structure</h4>
          <div className="text-lg font-bold">{data.structure.bos.length}</div>
          <div className="text-xs text-gray-500">BOS signals</div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Change of Character</h4>
          <div className="text-lg font-bold">{data.structure.choch.length}</div>
          <div className="text-xs text-gray-500">CHoCH signals</div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Liquidity Sweeps</h4>
          <div className="text-lg font-bold">{data.liquidity.sweeps.length}</div>
          <div className="text-xs text-gray-500">Stop hunts</div>
        </div>
      </div>

      {/* Fibonacci & Divergence */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">Fibonacci Levels</h4>
          <div className="text-sm">
            Range: {data.fib.low.toFixed(2)} - {data.fib.high.toFixed(2)}
          </div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">RSI Divergence</h4>
          <div className="text-sm">
            {recentDivergence.length > 0 
              ? recentDivergence.map(d => d.type).join(', ')
              : 'None detected'
            }
          </div>
        </div>
      </div>

      {/* Raw Summary Toggle */}
      <details className="border border-gray-200 rounded p-2">
        <summary className="cursor-pointer font-medium text-sm">Raw Analysis Summary</summary>
        <div className="mt-2 text-xs font-mono text-gray-600 break-all">
          {data.summaryText}
        </div>
      </details>
    </div>
  )
}