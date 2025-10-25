// Orchestrates indicators and produces JSON + text summary
import {
  SMA, EMA, RSI, Bollinger, MACD, Stochastic, ATR,
  fibonacciLevels, detectCandlePatterns, detectSwings,
  marketStructure, detectLiquidity, supportResistance,
  volumeStats, rsiDivergence, riskProfile, contextFlags,
  detectBullBearFlag, detectTriangle, detectChannel,
  detectDoubleTopBottom, detectTripleTopBottom, detectRectangle, detectHeadShoulders
} from './indicators.js';

// Expect OHLC: [{time, open, high, low, close, volume}]
export function analyzeChart(ohlc, opts = {}) {
  const closes = ohlc.map(x => Number(x.close));
  const highs = ohlc.map(x => Number(x.high));
  const lows = ohlc.map(x => Number(x.low));

  // Trend via EMA200 and slope
  const ema200 = EMA(closes, 200);
  const ema50 = EMA(closes, 50);
  const trend = (ema200.slice(-1)[0] != null && closes.slice(-1)[0] > ema200.slice(-1)[0]) ? 'up' : 'down';

  const maSets = {
    SMA5: SMA(closes, 5), SMA10: SMA(closes, 10), SMA20: SMA(closes, 20),
    SMA50: SMA(closes, 50), SMA100: SMA(closes, 100), SMA200: SMA(closes, 200),
    EMA5: EMA(closes, 5), EMA10: EMA(closes, 10), EMA20: EMA(closes, 20),
    EMA50: ema50, EMA100: EMA(closes, 100), EMA200: ema200,
  };

  const rsi = RSI(closes, 14);
  const bb = Bollinger(closes, 20, 2);
  const macd = MACD(closes, 12, 26, 9);
  const stoch = Stochastic(ohlc, 14, 3);
  const atr = ATR(ohlc, 14);
  const fib = fibonacciLevels(closes, 200);

  const patterns = detectCandlePatterns(ohlc);
  const swings = detectSwings(ohlc, 3);
  const structure = marketStructure(ohlc, swings);
  const liq = detectLiquidity(ohlc, 0.1);
  const sr = supportResistance(swings, 0.3);
  const vol = volumeStats(ohlc, 20);
  const div = rsiDivergence(ohlc, rsi);
  const risk = riskProfile(ohlc);

  // Chart patterns
  const bullBearFlags = detectBullBearFlag(ohlc, swings);
  const triangles = detectTriangle(ohlc, swings);
  const channels = detectChannel(ohlc, swings);
  const doubleTopsBottoms = detectDoubleTopBottom(ohlc, swings);
  const tripleTopsBottoms = detectTripleTopBottom(ohlc, swings);
  const rectangles = detectRectangle(ohlc, swings);
  const headShoulders = detectHeadShoulders(ohlc, swings);

  const ctxFlags = contextFlags({ trend, rsi, bb, macd, stoch });

  const summaryText = buildSummary({ trend, rsi, bb, macd, stoch, atr, fib, patterns, structure, liq, sr, vol, div, risk, chartPatterns: { bullBearFlags, triangles, channels, doubleTopsBottoms, tripleTopsBottoms, rectangles, headShoulders } });

  return {
    meta: { bars: ohlc.length },
    maSets,
    rsi,
    bb,
    macd,
    stoch,
    atr,
    fib,
    patterns,
    swings,
    structure,
    liquidity: liq,
    supportResistance: sr,
    volume: vol,
    divergence: div,
    risk,
    chartPatterns: {
      bullBearFlags,
      triangles,
      channels,
      doubleTopsBottoms,
      tripleTopsBottoms,
      rectangles,
      headShoulders
    },
    trend,
    contextFlags: ctxFlags,
    summaryText,
  };
}

function fmtPct(x) { return (x * 100).toFixed(2) + '%'; }

function buildSummary({ trend, rsi, bb, macd, stoch, atr, fib, patterns, structure, liq, sr, vol, div, risk, chartPatterns }) {
  const rsiLast = rsi[rsi.length - 1];
  const bbLast = bb[bb.length - 1];
  const atrLast = atr[atr.length - 1];
  const macdHistLast = macd.hist[macd.hist.length - 1];
  const stochKLast = stoch.K[stoch.K.length - 1];

  const pattLast = patterns[patterns.length - 1] || [];
  const srText = `${sr.support.slice(-2).map(s => s.center.toFixed(2)).join(', ')} | ${sr.resistance.slice(-2).map(r => r.center.toFixed(2)).join(', ')}`;
  const divText = div.slice(-2).map(d => d.type).join(', ');

  const parts = [
    `Trend: ${trend}`,
    `RSI(14): ${rsiLast != null ? rsiLast.toFixed(2) : 'n/a'}`,
    `BB width: ${bbLast?.width != null ? fmtPct(bbLast.width) : 'n/a'}`,
    `MACD hist: ${macdHistLast != null ? macdHistLast.toFixed(4) : 'n/a'}`,
    `Stoch K: ${stochKLast != null ? stochKLast.toFixed(2) : 'n/a'}`,
    `ATR(14): ${atrLast != null ? atrLast.toFixed(2) : 'n/a'}`,
    `Fib range [${fib.low.toFixed(2)} - ${fib.high.toFixed(2)}]`,
    `Patterns: ${pattLast.join(', ') || 'none'}`,
    `Chart Patterns: ${Object.values(chartPatterns).flat().map(p => p.type).join(', ') || 'none'}`,
    `Structure: BOS=${structure.bos.length}, CHoCH=${structure.choch.length}`,
    `Liquidity sweeps: ${liq.sweeps.length}`,
    `S/R: ${srText}`,
    `Volume trend: ${vol.trend}, climax: ${vol.climax ? 'yes' : 'no'}`,
    `RSI divergence: ${divText || 'none'}`,
    `Risk: ADR=${risk.adr?.toFixed(2)}, SL~${risk.slSuggestion?.toFixed(2)}`,
  ];
  return parts.join(' | ');
}