'use client'

interface TechnicalAnalysisDisplayProps {
  data: Record<string, unknown>
  symbol: string
}

export default function TechnicalAnalysisDisplay({ data, symbol }: TechnicalAnalysisDisplayProps) {
  if (!data) return null

  // Safely extract data with fallbacks
  const trend = (data.trend as string) || 'unknown'
  const summaryText = (data.summaryText as string) || ''
  
  // Parse summary text to extract key metrics
  const extractMetric = (text: string, pattern: RegExp): string => {
    const match = text.match(pattern)
    return match ? match[1] : 'N/A'
  }

  const rsiValue = extractMetric(summaryText, /RSI\(14\):\s*([\d.]+)/)
  const bbWidth = extractMetric(summaryText, /BB width:\s*([\d.]+%)/)
  const macdHist = extractMetric(summaryText, /MACD hist:\s*([-\d.]+)/)
  const stochK = extractMetric(summaryText, /Stoch K:\s*([\d.]+)/)
  const atrValue = extractMetric(summaryText, /ATR\(14\):\s*([\d.]+)/)
  const fibRange = extractMetric(summaryText, /Fib range \[([\d.-]+)\]/)
  
  // Extract pattern information and filter unique ones
  const extractPatterns = (text: string): string[] => {
    const patternsMatch = text.match(/Chart Patterns:\s*([^|]+)/)
    if (!patternsMatch || patternsMatch[1].trim() === 'none') return []
    
    const patterns = patternsMatch[1].split(',').map(p => p.trim())
    // Remove duplicates and limit to significant patterns
    const uniquePatterns = [...new Set(patterns)]
    return uniquePatterns.slice(0, 5) // Limit to top 5 unique patterns
  }

  const chartPatterns = extractPatterns(summaryText)
  
  // Extract other metrics
  const extractStructure = (text: string): { bos: number, choch: number } => {
    const bosMatch = text.match(/BOS=(\d+)/)
    const chochMatch = text.match(/CHoCH=(\d+)/)
    return {
      bos: bosMatch ? parseInt(bosMatch[1]) : 0,
      choch: chochMatch ? parseInt(chochMatch[1]) : 0
    }
  }

  const structure = extractStructure(summaryText)
  const liquiditySweeps = extractMetric(summaryText, /Liquidity sweeps:\s*(\d+)/)
  const volumeTrend = extractMetric(summaryText, /Volume trend:\s*(\w+)/)
  const volumeClimax = summaryText.includes('climax: yes')

  // Signal interpretation
  const getTrendSignal = (trend: string) => {
    const color = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500'
    return { text: trend.toUpperCase(), color }
  }

  const getRSISignal = (rsi: string) => {
    const value = parseFloat(rsi)
    if (isNaN(value)) return { text: 'N/A', color: 'text-gray-500' }
    
    if (value >= 70) return { text: 'Overbought', color: 'text-red-600' }
    if (value <= 30) return { text: 'Oversold', color: 'text-green-600' }
    if (value >= 60) return { text: 'Bullish', color: 'text-green-500' }
    if (value <= 40) return { text: 'Bearish', color: 'text-red-500' }
    return { text: 'Neutral', color: 'text-gray-500' }
  }

  const getMACDSignal = (macd: string) => {
    const value = parseFloat(macd)
    if (isNaN(value)) return { text: 'N/A', color: 'text-gray-500' }
    
    if (value > 0) return { text: 'Bullish', color: 'text-green-600' }
    if (value < 0) return { text: 'Bearish', color: 'text-red-600' }
    return { text: 'Neutral', color: 'text-gray-500' }
  }

  const trendSignal = getTrendSignal(trend)
  const rsiSignal = getRSISignal(rsiValue)
  const macdSignal = getMACDSignal(macdHist)

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mt-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        Technical Analysis Summary - {symbol}
      </h3>
      
      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-sm text-gray-600 mb-1">Market Trend</h4>
          <div className={`text-xl font-bold ${trendSignal.color}`}>
            {trendSignal.text}
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-sm text-gray-600 mb-1">Volatility (ATR)</h4>
          <div className="text-xl font-bold text-blue-600">
            {atrValue}
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-sm text-gray-600 mb-1">Volume Trend</h4>
          <div className={`text-lg font-bold ${volumeTrend === 'bullish' ? 'text-green-600' : 'text-red-600'}`}>
            {volumeTrend}
          </div>
          {volumeClimax && <div className="text-xs text-orange-600">⚠️ Climax</div>}
        </div>
      </div>

      {/* Key Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-3 border border-gray-200 rounded">
          <div className="text-xs text-gray-500 mb-1">RSI(14)</div>
          <div className="font-bold text-lg">{rsiValue}</div>
          <div className={`text-xs ${rsiSignal.color}`}>{rsiSignal.text}</div>
        </div>

        <div className="text-center p-3 border border-gray-200 rounded">
          <div className="text-xs text-gray-500 mb-1">MACD</div>
          <div className="font-bold text-lg">{macdHist}</div>
          <div className={`text-xs ${macdSignal.color}`}>{macdSignal.text}</div>
        </div>

        <div className="text-center p-3 border border-gray-200 rounded">
          <div className="text-xs text-gray-500 mb-1">Stoch K</div>
          <div className="font-bold text-lg">{stochK}</div>
          <div className="text-xs text-gray-500">
            {parseFloat(stochK) > 80 ? 'Overbought' : parseFloat(stochK) < 20 ? 'Oversold' : 'Normal'}
          </div>
        </div>

        <div className="text-center p-3 border border-gray-200 rounded">
          <div className="text-xs text-gray-500 mb-1">BB Width</div>
          <div className="font-bold text-lg">{bbWidth}</div>
          <div className="text-xs text-gray-500">Volatility</div>
        </div>
      </div>

      {/* Chart Patterns */}
      {chartPatterns.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium mb-2 text-gray-700">Chart Patterns Detected</h4>
          <div className="flex flex-wrap gap-2">
            {chartPatterns.map((pattern, idx) => (
              <span 
                key={idx} 
                className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
              >
                {pattern}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Market Structure */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="text-center p-3 border border-gray-200 rounded">
          <div className="text-xs text-gray-500 mb-1">Break of Structure</div>
          <div className="font-bold text-lg text-orange-600">{structure.bos}</div>
        </div>

        <div className="text-center p-3 border border-gray-200 rounded">
          <div className="text-xs text-gray-500 mb-1">Change of Character</div>
          <div className="font-bold text-lg text-purple-600">{structure.choch}</div>
        </div>

        <div className="text-center p-3 border border-gray-200 rounded">
          <div className="text-xs text-gray-500 mb-1">Liquidity Sweeps</div>
          <div className="font-bold text-lg text-yellow-600">{liquiditySweeps}</div>
        </div>
      </div>

      {/* Fibonacci Range */}
      {fibRange !== 'N/A' && (
        <div className="mb-4 p-3 bg-gray-50 rounded">
          <h4 className="font-medium text-sm text-gray-600 mb-1">Fibonacci Range</h4>
          <div className="text-sm font-mono text-gray-700">{fibRange}</div>
        </div>
      )}

      {/* Raw Summary (Collapsible) */}
      <details className="border-t pt-4">
        <summary className="cursor-pointer text-sm font-medium text-gray-600 hover:text-gray-800">
          Raw Technical Analysis
        </summary>
        <div className="mt-2 p-3 bg-gray-50 rounded text-xs font-mono text-gray-600 break-words">
          {summaryText}
        </div>
      </details>
    </div>
  )
}