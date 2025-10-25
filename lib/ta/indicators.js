// Lightweight TA indicators and pattern/structure helpers
// Input OHLC format: [{ time, open, high, low, close, volume }]

export function SMA(values, period) {
  const out = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += Number(values[i]);
    if (i >= period) sum -= Number(values[i - period]);
    out.push(i >= period - 1 ? sum / period : null);
  }
  return out;
}

export function EMA(values, period) {
  const k = 2 / (period + 1);
  const out = [];
  let ema = null;
  for (let i = 0; i < values.length; i++) {
    const v = Number(values[i]);
    if (ema == null) ema = v;
    else ema = v * k + ema * (1 - k);
    out.push(i >= period - 1 ? ema : null);
  }
  return out;
}

export function RSI(closes, period = 14) {
  let gains = 0, losses = 0;
  const out = [];
  for (let i = 1; i < closes.length; i++) {
    const ch = Number(closes[i]) - Number(closes[i - 1]);
    const g = Math.max(ch, 0), l = Math.max(-ch, 0);
    if (i <= period) { gains += g; losses += l; out.push(null); }
    else if (i === period + 1) {
      gains += g; losses += l;
      const avgG = gains / period, avgL = losses / period;
      const rs = avgL === 0 ? 100 : avgG / avgL;
      out.push(100 - 100 / (1 + rs));
    } else {
      // Wilder's smoothing
      const prev = out[out.length - 1];
      const avgG = ((prev != null ? (prev >= 50 ? (prev / (100 - prev)) : (prev / (100 - prev))) : gains / period) * period - (Number(closes[i - 1]) - Number(closes[i - period - 1]) > 0 ? Number(closes[i - 1]) - Number(closes[i - period - 1]) : 0) + g) / period;
      const avgL = ((prev != null ? (prev < 50 ? ((100 - prev) / prev) : ((100 - prev) / prev)) : losses / period) * period - (Number(closes[i - period - 1]) - Number(closes[i - 1]) > 0 ? Number(closes[i - period - 1]) - Number(closes[i - 1]) : 0) + l) / period;
      const rs = avgL === 0 ? 100 : avgG / avgL;
      out.push(100 - 100 / (1 + rs));
    }
  }
  // pad first element
  out.unshift(null);
  return out;
}

export function Bollinger(closes, period = 20, mult = 2) {
  const sma = SMA(closes, period);
  const out = [];
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) { out.push({ upper: null, middle: null, lower: null, width: null }); continue; }
    const mean = sma[i];
    let variance = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const d = Number(closes[j]) - mean; variance += d * d;
    }
    const std = Math.sqrt(variance / period);
    const upper = mean + mult * std;
    const lower = mean - mult * std;
    const width = (upper - lower) / mean;
    out.push({ upper, middle: mean, lower, width });
  }
  return out;
}

export function MACD(closes, fast = 12, slow = 26, signal = 9) {
  const emaFast = EMA(closes, fast);
  const emaSlow = EMA(closes, slow);
  const macdLine = closes.map((_, i) => (emaFast[i] != null && emaSlow[i] != null) ? (emaFast[i] - emaSlow[i]) : null);
  const signalLine = EMA(macdLine.map(v => v == null ? 0 : v), signal).map((v, i) => macdLine[i] == null ? null : v);
  const hist = macdLine.map((v, i) => (v == null || signalLine[i] == null) ? null : (v - signalLine[i]));
  return { macdLine, signalLine, hist };
}

export function Stochastic(ohlc, kPeriod = 14, dPeriod = 3) {
  const K = [];
  for (let i = 0; i < ohlc.length; i++) {
    const from = Math.max(0, i - kPeriod + 1);
    const slice = ohlc.slice(from, i + 1);
    const high = Math.max(...slice.map(x => Number(x.high)));
    const low = Math.min(...slice.map(x => Number(x.low)));
    const close = Number(ohlc[i].close);
    const k = (high === low) ? 50 : ((close - low) / (high - low)) * 100;
    K.push(i >= kPeriod - 1 ? k : null);
  }
  const D = SMA(K.map(v => v == null ? 0 : v), dPeriod).map((v, i) => K[i] == null ? null : v);
  return { K, D };
}

export function ATR(ohlc, period = 14) {
  const TR = [];
  for (let i = 0; i < ohlc.length; i++) {
    const h = Number(ohlc[i].high), l = Number(ohlc[i].low), cPrev = i > 0 ? Number(ohlc[i - 1].close) : h;
    const tr = Math.max(h - l, Math.abs(h - cPrev), Math.abs(l - cPrev));
    TR.push(tr);
  }
  return SMA(TR, period);
}

export function fibonacciLevels(closes, lookback = 100) {
  const len = closes.length;
  const from = Math.max(0, len - lookback);
  const slice = closes.slice(from);
  const high = Math.max(...slice.map(Number));
  const low = Math.min(...slice.map(Number));
  const range = high - low || 1;
  const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].map(r => ({ level: r, price: low + r * range }));
  return { high, low, levels };
}

// Candle patterns (basic subset)
export function detectCandlePatterns(ohlc) {
  const out = ohlc.map((bar, i) => {
    if (i === 0) return [];
    const o = Number(bar.open), h = Number(bar.high), l = Number(bar.low), c = Number(bar.close);
    const prev = ohlc[i - 1];
    const body = Math.abs(c - o), range = h - l, upperW = h - Math.max(c, o), lowerW = Math.min(c, o) - l;
    const smallBody = body <= range * 0.25;
    const longLower = lowerW >= range * 0.6;
    const longUpper = upperW >= range * 0.6;
    const bullishEngulf = c > o && Number(prev.close) < Number(prev.open) && c >= Number(prev.open) && o <= Number(prev.close);
    const bearishEngulf = c < o && Number(prev.close) > Number(prev.open) && o >= Number(prev.close) && c <= Number(prev.open);
    const doji = body <= range * 0.1;
    const hammer = c > o && longLower && smallBody;
    const shootingStar = c < o && longUpper && smallBody;
    const pinbarBull = longLower && upperW <= range * 0.2;
    const pinbarBear = longUpper && lowerW <= range * 0.2;
    const tags = [];
    if (bullishEngulf) tags.push('Bullish Engulfing');
    if (bearishEngulf) tags.push('Bearish Engulfing');
    if (doji) tags.push('Doji');
    if (hammer) tags.push('Hammer');
    if (shootingStar) tags.push('Shooting Star');
    if (pinbarBull) tags.push('Pinbar Bull');
    if (pinbarBear) tags.push('Pinbar Bear');
    return tags;
  });
  return out;
}

// Swings & Market Structure
export function detectSwings(ohlc, lookback = 3) {
  const swings = ohlc.map((bar, i) => {
    const h = Number(bar.high), l = Number(bar.low);
    const prevs = ohlc.slice(Math.max(0, i - lookback), i);
    const nexts = ohlc.slice(i + 1, Math.min(ohlc.length, i + 1 + lookback));
    const isHigh = prevs.every(p => h >= Number(p.high)) && nexts.every(n => h >= Number(n.high));
    const isLow = prevs.every(p => l <= Number(p.low)) && nexts.every(n => l <= Number(n.low));
    return { index: i, isHigh, isLow, high: h, low: l };
  });
  return swings;
}

export function marketStructure(ohlc, swings) {
  const points = swings.filter(s => s.isHigh || s.isLow);
  const labels = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1], cur = points[i];
    if (prev.isHigh && cur.isHigh) labels.push(cur.high >= prev.high ? 'HH' : 'LH');
    if (prev.isLow && cur.isLow) labels.push(cur.low <= prev.low ? 'LL' : 'HL');
  }
  // BOS / CHoCH simplistic detection
  const bos = [];
  for (let i = 1; i < ohlc.length; i++) {
    const c = Number(ohlc[i].close), cPrev = Number(ohlc[i - 1].close);
    const hh = Math.max(...points.filter(p => p.isHigh && p.index < i).map(p => p.high));
    const ll = Math.min(...points.filter(p => p.isLow && p.index < i).map(p => p.low));
    if (cPrev <= hh && c > hh) bos.push({ index: i, type: 'BOS-up', level: hh });
    if (cPrev >= ll && c < ll) bos.push({ index: i, type: 'BOS-down', level: ll });
  }
  const choch = bos.length ? bos.slice(1).filter((b, i) => b.type !== bos[i].type) : [];
  return { points, labels, bos, choch };
}

// Liquidity zones
export function detectLiquidity(ohlc, tolerance = 0.1) {
  const eqHighs = [], eqLows = [];
  for (let i = 1; i < ohlc.length; i++) {
    const h = Number(ohlc[i].high), hPrev = Number(ohlc[i - 1].high);
    const l = Number(ohlc[i].low), lPrev = Number(ohlc[i - 1].low);
    if (Math.abs(h - hPrev) / ((h + hPrev) / 2) <= tolerance) eqHighs.push({ i1: i - 1, i2: i, level: (h + hPrev) / 2 });
    if (Math.abs(l - lPrev) / ((l + lPrev) / 2) <= tolerance) eqLows.push({ i1: i - 1, i2: i, level: (l + lPrev) / 2 });
  }
  // potential sweep: break above eqHigh then close back below; similar for lows
  const sweeps = [];
  for (const z of eqHighs) {
    for (let i = z.i2 + 1; i < ohlc.length; i++) {
      const h = Number(ohlc[i].high), c = Number(ohlc[i].close);
      if (h > z.level && c < z.level) { sweeps.push({ index: i, type: 'sweep-high', level: z.level }); break; }
    }
  }
  for (const z of eqLows) {
    for (let i = z.i2 + 1; i < ohlc.length; i++) {
      const l = Number(ohlc[i].low), c = Number(ohlc[i].close);
      if (l < z.level && c > z.level) { sweeps.push({ index: i, type: 'sweep-low', level: z.level }); break; }
    }
  }
  return { eqHighs, eqLows, sweeps };
}

// Support/Resistance using swing clustering
export function supportResistance(swings, tolerance = 0.3) {
  const highs = swings.filter(s => s.isHigh).map(s => s.high);
  const lows = swings.filter(s => s.isLow).map(s => s.low);
  function cluster(levels) {
    const out = [];
    for (const lv of levels.sort((a, b) => a - b)) {
      const last = out[out.length - 1];
      if (!last || Math.abs(lv - last.center) / ((lv + last.center) / 2) > tolerance) out.push({ center: lv, count: 1 });
      else { last.center = (last.center * last.count + lv) / (last.count + 1); last.count++; }
    }
    return out;
  }
  return { resistance: cluster(highs), support: cluster(lows) };
}

// Volume tools
export function volumeStats(ohlc, period = 20) {
  const vol = ohlc.map(x => Number(x.volume ?? 0));
  const volMA = SMA(vol, period);
  const last = vol[vol.length - 1], ma = volMA[volMA.length - 1];
  const climax = (ma != null && last > 2 * ma);
  // trend via slope of MA last N
  const N = 5;
  const recent = volMA.slice(-N).filter(v => v != null);
  const trend = recent.length >= 2 ? (recent[recent.length - 1] - recent[0] > 0 ? 'up' : 'down') : 'flat';
  return { volMA, climax, trend };
}

export function rsiDivergence(ohlc, rsi) {
  const out = [];
  for (let i = 1; i < ohlc.length; i++) {
    const priceHH = Number(ohlc[i].high) > Math.max(...ohlc.slice(0, i).map(b => Number(b.high)));
    const rsiLowerHigh = rsi[i] != null && rsi[i] < Math.max(...rsi.slice(0, i).filter(x => x != null));
    if (priceHH && rsiLowerHigh) out.push({ index: i, type: 'bearish-divergence' });
    const priceLL = Number(ohlc[i].low) < Math.min(...ohlc.slice(0, i).map(b => Number(b.low)));
    const rsiHigherLow = rsi[i] != null && rsi[i] > Math.min(...rsi.slice(0, i).filter(x => x != null));
    if (priceLL && rsiHigherLow) out.push({ index: i, type: 'bullish-divergence' });
  }
  return out;
}

// Risk profile
export function riskProfile(ohlc) {
  const closes = ohlc.map(x => Number(x.close));
  const adr = ohlc.slice(-14).reduce((s, b) => s + (Number(b.high) - Number(b.low)), 0) / Math.min(14, ohlc.length);
  const atr14 = ATR(ohlc, 14).slice(-1)[0];
  const slSuggestion = atr14 != null ? atr14 * 1.5 : null;
  return { adr, atr14, slSuggestion };
}

export function contextFlags({ trend, rsi, bb, macd, stoch }) {
  const flags = [];
  const rsiLast = rsi[rsi.length - 1];
  const bbLast = bb[bb.length - 1];
  const histLast = macd.hist[macd.hist.length - 1];
  if (trend === 'up' && rsiLast != null && rsiLast < 50) flags.push('Uptrend nhưng momentum yếu');
  if (bbLast?.width != null && bbLast.width < 0.05) flags.push('Volatile squeeze');
  if (histLast != null && Math.abs(histLast) > 0.5) flags.push('MACD momentum mạnh');
  if (stoch.K.slice(-1)[0] > 80) flags.push('Stoch quá mua');
  if (stoch.K.slice(-1)[0] < 20) flags.push('Stoch quá bán');
  return flags;
}