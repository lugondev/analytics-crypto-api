'use client'

interface SimpleTechnicalSummaryProps {
  data: Record<string, unknown>
  symbol: string
}

export default function SimpleTechnicalSummary({ data, symbol }: SimpleTechnicalSummaryProps) {
  if (!data || typeof data !== 'object') return null

  const extractValue = (obj: unknown, path: string): string => {
    try {
      const keys = path.split('.')
      let current = obj as Record<string, unknown>
      
      for (const key of keys) {
        if (current && typeof current === 'object' && key in current) {
          current = current[key] as Record<string, unknown>
        } else {
          return 'N/A'
        }
      }
      
      if (typeof current === 'number') {
        return (current as number).toFixed(2)
      }
      
      return String(current || 'N/A')
    } catch {
      return 'N/A'
    }
  }

  const getLastValue = (arr: unknown): string => {
    if (Array.isArray(arr) && arr.length > 0) {
      const last = arr[arr.length - 1]
      if (typeof last === 'number') return last.toFixed(2)
      if (typeof last === 'object' && last && 'width' in last) {
        const width = (last as Record<string, unknown>).width
        if (typeof width === 'number') return (width * 100).toFixed(2) + '%'
      }
      return String(last)
    }
    return 'N/A'
  }

  const getTrendColor = (trend: string) => {
    return trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500'
  }

  const getRSISignal = (rsiStr: string) => {
    const rsi = parseFloat(rsiStr)
    if (isNaN(rsi)) return { text: 'N/A', color: 'text-gray-500' }
    if (rsi >= 70) return { text: 'Overbought', color: 'text-red-600' }
    if (rsi <= 30) return { text: 'Oversold', color: 'text-green-600' }
    if (rsi >= 60) return { text: 'Bullish', color: 'text-green-500' }
    if (rsi <= 40) return { text: 'Bearish', color: 'text-red-500' }
    return { text: 'Neutral', color: 'text-gray-500' }
  }

  const currentRSI = getLastValue(data.rsi)
  const currentBB = getLastValue(data.bb)
  const currentATR = getLastValue(data.atr)
  const currentMACDHist = getLastValue((data.macd as Record<string, unknown>)?.hist)
  const currentStochK = getLastValue((data.stoch as Record<string, unknown>)?.K)
  
  const trend = extractValue(data, 'trend')
  const rsiSignal = getRSISignal(currentRSI)
  const summaryText = extractValue(data, 'summaryText')

  // Extract patterns safely
  const getPatterns = (patterns: unknown): string => {
    if (Array.isArray(patterns) && patterns.length > 0) {
      const last = patterns[patterns.length - 1]
      if (Array.isArray(last)) {
        return last.join(', ') || 'None'
      }
    }
    return 'None'
  }

  const getChartPatterns = (chartPatterns: unknown): string => {
    if (typeof chartPatterns === 'object' && chartPatterns) {
      const patterns: string[] = []
      Object.values(chartPatterns as Record<string, unknown>).forEach(patternArray => {
        if (Array.isArray(patternArray)) {
          patternArray.forEach(pattern => {
            if (typeof pattern === 'object' && pattern && 'type' in pattern) {
              patterns.push(String(pattern.type))
            }
          })
        }
      })
      return patterns.length > 0 ? patterns.join(', ') : 'None'
    }
    return 'None'
  }

  const getSupportResistance = (sr: unknown, type: 'support' | 'resistance'): string => {
    if (typeof sr === 'object' && sr && type in sr) {
      const levels = (sr as Record<string, unknown>)[type]
      if (Array.isArray(levels)) {
        return levels.slice(-2).map(level => {
          if (typeof level === 'object' && level && 'center' in level) {
            const center = (level as Record<string, unknown>).center
            if (typeof center === 'number') return center.toFixed(2)
          }
          return 'N/A'
        }).join(', ')
      }
    }
    return 'N/A'
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mt-4">
      <h3 className="text-lg font-semibold mb-4">Technical Analysis Summary - {symbol}</h3>
      
      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded">
          <h4 className="font-medium mb-2">Market Trend</h4>
          <div className={`text-xl font-bold ${getTrendColor(trend)}`}>
            {trend.toUpperCase()}
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded">
          <h4 className="font-medium mb-2">RSI Signal</h4>
          <div className="text-lg font-bold">{currentRSI}</div>
          <div className={`text-sm ${rsiSignal.color}`}>{rsiSignal.text}</div>
        </div>

        <div className="bg-gray-50 p-4 rounded">
          <h4 className="font-medium mb-2">Volatility (ATR)</h4>
          <div className="text-lg font-bold">{currentATR}</div>
          <div className="text-xs text-gray-500">Average True Range</div>
        </div>
      </div>

      {/* Technical Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">RSI (14)</h4>
          <div className="text-lg font-bold">{currentRSI}</div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">MACD Histogram</h4>
          <div className="text-lg font-bold">{currentMACDHist}</div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Stochastic K</h4>
          <div className="text-lg font-bold">{currentStochK}</div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Bollinger Width</h4>
          <div className="text-lg font-bold">{currentBB}</div>
        </div>
      </div>

      {/* Support & Resistance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">Support Levels</h4>
          <div className="text-green-600 font-mono text-sm">
            {getSupportResistance(data.supportResistance, 'support')}
          </div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">Resistance Levels</h4>
          <div className="text-red-600 font-mono text-sm">
            {getSupportResistance(data.supportResistance, 'resistance')}
          </div>
        </div>
      </div>

      {/* Patterns */}
      <div className="mb-6">
        <h4 className="font-medium mb-2">Detected Patterns</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 p-3 rounded">
            <h5 className="text-sm font-medium mb-1">Candlestick Patterns</h5>
            <div className="text-sm">
              {getPatterns(data.patterns)}
            </div>
          </div>

          <div className="border border-gray-200 p-3 rounded">
            <h5 className="text-sm font-medium mb-1">Chart Formations</h5>
            <div className="text-sm">
              {getChartPatterns(data.chartPatterns)}
            </div>
          </div>
        </div>
      </div>

      {/* Market Structure Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Structure Breaks</h4>
          <div className="text-sm">
            BOS: {Array.isArray((data.structure as Record<string, unknown>)?.bos) 
              ? ((data.structure as Record<string, unknown>).bos as unknown[]).length 
              : 0}
          </div>
          <div className="text-sm">
            CHoCH: {Array.isArray((data.structure as Record<string, unknown>)?.choch) 
              ? ((data.structure as Record<string, unknown>).choch as unknown[]).length 
              : 0}
          </div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Volume Analysis</h4>
          <div className="text-sm">
            Trend: {extractValue(data, 'volume.trend')}
          </div>
          <div className="text-sm">
            Climax: {extractValue(data, 'volume.climax')}
          </div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium text-sm mb-1">Liquidity Sweeps</h4>
          <div className="text-lg font-bold">
            {Array.isArray((data.liquidity as Record<string, unknown>)?.sweeps) 
              ? ((data.liquidity as Record<string, unknown>).sweeps as unknown[]).length 
              : 0}
          </div>
        </div>
      </div>

      {/* Fibonacci & Risk */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">Fibonacci Range</h4>
          <div className="text-sm">
            {extractValue(data, 'fib.low')} - {extractValue(data, 'fib.high')}
          </div>
        </div>

        <div className="border border-gray-200 p-3 rounded">
          <h4 className="font-medium mb-2">Risk Metrics</h4>
          <div className="text-sm">
            ADR: {extractValue(data, 'risk.adr')}
          </div>
          <div className="text-sm">
            Stop Loss: {extractValue(data, 'risk.slSuggestion')}
          </div>
        </div>
      </div>

      {/* Raw Summary */}
      <details className="border border-gray-200 rounded p-2">
        <summary className="cursor-pointer font-medium text-sm">Raw Analysis Summary</summary>
        <div className="mt-2 text-xs font-mono text-gray-600 break-all">
          {summaryText}
        </div>
      </details>
    </div>
  )
}