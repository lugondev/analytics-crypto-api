import Image from "next/image";
import { headers } from 'next/headers';
import { unstable_noStore as noStore } from 'next/cache';
import SelectorControls from './components/SelectorControls';
import ChartPanel from './components/ChartPanel';
import JsonPreviewToggle from './components/JsonPreviewToggle';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getBaseUrl() {
  const hdrs = await headers();
  const host = hdrs.get('host') || 'localhost:3000';
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  return `${protocol}://${host}`;
}

async function fetchTop10(baseUrl: string) {
  const resp = await fetch(`${baseUrl}/api/top-marketcap`, { cache: 'no-store' });
  if (!resp.ok) return [];
  return resp.json();
}

async function fetchFundingLatest(baseUrl: string, symbol = 'BTCUSDT') {
  const resp = await fetch(`${baseUrl}/api/binance/funding-rate?symbol=${symbol}&limit=1`, { cache: 'no-store' });
  if (!resp.ok) return null;
  const arr = await resp.json();
  return Array.isArray(arr) && arr.length ? arr[0] : null;
}

async function fetchVolumeWindow(baseUrl: string, window: string, symbol = 'BTCUSDT') {
  const resp = await fetch(`${baseUrl}/api/binance/volume?symbol=${symbol}&window=${window}`, { cache: 'no-store' });
  if (!resp.ok) return null;
  return resp.json();
}

async function fetchBuySellWindow(baseUrl: string, window: string, symbol = 'BTCUSDT') {
  const resp = await fetch(`${baseUrl}/api/binance/buy-sell?symbol=${symbol}&window=${window}`, { cache: 'no-store' });
  if (!resp.ok) return null;
  return resp.json();
}

async function fetchOrderbook(baseUrl: string, symbol = 'BTCUSDT', limit = 50) {
  const resp = await fetch(`${baseUrl}/api/binance/orderbook?symbol=${symbol}&limit=${limit}`, { cache: 'no-store' });
  if (!resp.ok) return null;
  return resp.json();
}

function buildSparklinePath(prices: number[], width = 160, height = 40) {
  if (!Array.isArray(prices) || prices.length < 2) return '';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const stepX = width / (prices.length - 1);
  const cmds = prices.map((p, i) => {
    const x = i * stepX;
    const y = height - ((p - min) / range) * height;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return cmds.join(' ');
}

async function fetchTA(baseUrl: string, symbol = 'BTCUSDT', interval = '1h', limit = 300) {
  const resp = await fetch(`${baseUrl}/api/ta/analyze?symbol=${symbol}&interval=${interval}&limit=${limit}`, { cache: 'no-store' });
  if (!resp.ok) return null;
  return resp.json();
}

export default async function Home(props: { searchParams?: Promise<{ symbol?: string; interval?: string; limit?: string; taLimit?: string; showJson?: string }> }) {
  noStore();
  const baseUrl = await getBaseUrl();
  const sp = props.searchParams ? await props.searchParams : undefined;
  const symbol = sp?.symbol || 'BTCUSDT';
  const interval = sp?.interval || '1h';
  const taLimit = Number(sp?.limit ?? sp?.taLimit ?? '300');
  const showJson = sp?.showJson === '1' || sp?.showJson === 'true';
  const [top10, funding, vol1h, vol24h, vol1w, buySell24h, orderbook, ta] = await Promise.all([
    fetchTop10(baseUrl),
    fetchFundingLatest(baseUrl, symbol),
    fetchVolumeWindow(baseUrl, '1h', symbol),
    fetchVolumeWindow(baseUrl, '24h', symbol),
    fetchVolumeWindow(baseUrl, '1w', symbol),
    fetchBuySellWindow(baseUrl, '24h', symbol),
    fetchOrderbook(baseUrl, symbol, 50),
    fetchTA(baseUrl, symbol, interval, taLimit),
  ]);

  // Compute liquidity metrics from orderbook
  let bestBid = 0, bestAsk = 0, bidsBase = 0, asksBase = 0, spread = 0;
  if (orderbook?.bids?.length && orderbook?.asks?.length) {
    bestBid = Number(orderbook.bids[0][0]);
    bestAsk = Number(orderbook.asks[0][0]);
    bidsBase = orderbook.bids.reduce((sum: number, b: any) => sum + Number(b[1]), 0);
    asksBase = orderbook.asks.reduce((sum: number, a: any) => sum + Number(a[1]), 0);
    spread = bestAsk && bestBid ? ((bestAsk - bestBid) / ((bestAsk + bestBid) / 2)) * 100 : 0;
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Investment Decision Support Dashboard</h1>
          <p className="text-sm text-gray-400">Aggregated from Binance/CoinGecko. Default symbol: BTCUSDT.</p>
          <SelectorControls symbol={symbol} interval={interval} taLimit={taLimit} />
          <p className="text-xs text-gray-500 mt-1">Server params → symbol: {symbol}, interval: {interval}, taLimit: {taLimit}</p>
          <JsonPreviewToggle />

          {showJson && (
            <div className="mt-3">
              <h3 className="text-lg font-semibold">JSON Data Preview</h3>
              <p className="text-xs text-gray-500 mb-2">For quick debugging, content may be truncated.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/50">
                  <h4 className="font-semibold mb-1 text-sm">Funding</h4>
                  <pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify(funding, null, 2)?.slice(0, 2000)}</pre>
                </div>
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/50">
                  <h4 className="font-semibold mb-1 text-sm">Volume (1h, 24h, 1w)</h4>
                  <pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify({ vol1h, vol24h, vol1w }, null, 2)?.slice(0, 2000)}</pre>
                </div>
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/50">
                  <h4 className="font-semibold mb-1 text-sm">Taker Buy/Sell (24h)</h4>
                  <pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify(buySell24h, null, 2)?.slice(0, 2000)}</pre>
                </div>
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/50">
                  <h4 className="font-semibold mb-1 text-sm">Orderbook (Top 50)</h4>
                  <pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify(orderbook, null, 2)?.slice(0, 2000)}</pre>
                </div>
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/50">
                  <h4 className="font-semibold mb-1 text-sm">TA Analysis</h4>
                  <pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify(ta, null, 2)?.slice(0, 2000)}</pre>
                </div>
                <div className="border border-gray-800 rounded-lg p-3 bg-gray-900/50">
                  <h4 className="font-semibold mb-1 text-sm">Top10 (first 3)</h4>
                  <pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify(top10?.slice?.(0, 3), null, 2)?.slice(0, 2000)}</pre>
                </div>
              </div>
            </div>
          )}
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50 md:col-span-2 lg:col-span-3">
            <h2 className="font-semibold mb-2">Price Chart ({symbol}, {interval})</h2>
            <ChartPanel symbol={symbol} interval={interval} limit={taLimit} />
          </div>
          <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
            <h2 className="font-semibold mb-2">TA Analysis ({symbol}, {interval})</h2>
            {ta ? (
              <div className="text-sm space-y-2">
                 <p className="whitespace-pre-line text-gray-200">{ta.summaryText}</p>
                 {Array.isArray(ta.contextFlags) && ta.contextFlags.length > 0 && (
                   <div>
                     <p className="text-gray-400">Context Flags:</p>
                     <ul className="list-disc ml-5 text-gray-300">
                       {ta.contextFlags.map((f: string, idx: number) => (<li key={idx}>{f}</li>))}
                     </ul>
                   </div>
                 )}
                 {ta?.risk && (
                   <p className="text-gray-300">Risk: ADR {ta.risk.adr?.toFixed?.(2)}, ATR(14) {ta.risk.atr14?.toFixed?.(2)}, SL≈ {ta.risk.stopLossSuggestion?.toFixed?.(2)}</p>
                 )}

               </div>
             ) : (
               <p className="text-gray-400">No TA data.</p>
             )}
          </div>

          <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
            <h2 className="font-semibold mb-2">Funding Rate (Binance Futures)</h2>
            {funding ? (
              <div className="text-sm">
                <div>Symbol: {funding.symbol}</div>
                <div>Funding Rate: <span className={Number(funding.fundingRate) >= 0 ? 'text-green-400' : 'text-red-400'}>{(Number(funding.fundingRate) * 100).toFixed(4)}%</span></div>
                <div className="text-gray-400">Time: {new Date(Number(funding.fundingTime)).toLocaleString()}</div>
              </div>
            ) : (
              <div className="text-red-400 text-sm">Failed to fetch data.</div>
            )}
          </div>

          <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
            <h2 className="font-semibold mb-2">Volume (Spot)</h2>
            <div className="text-sm space-y-1">
              <div>1h: {vol1h ? Number(vol1h.volume_base_asset).toLocaleString('en-US') : '-'} (base) {vol1h ? <span className="text-gray-500">— {vol1h.symbol}, {vol1h.interval}</span> : null}</div>
              <div>24h: {vol24h ? Number(vol24h.volume_base_asset).toLocaleString('en-US') : '-'} (base) {vol24h ? <span className="text-gray-500">— {vol24h.symbol}, {vol24h.interval}</span> : null}</div>
              <div>1w: {vol1w ? Number(vol1w.volume_base_asset).toLocaleString('en-US') : '-'} (base) {vol1w ? <span className="text-gray-500">— {vol1w.symbol}, {vol1w.interval}</span> : null}</div>
            </div>
          </div>

          <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
            <h2 className="font-semibold mb-2">Taker Buy/Sell (24h)</h2>
            {buySell24h ? (
              <div className="text-sm space-y-1">
                <div>Buy: {Number(buySell24h.takerBuyBaseAsset).toLocaleString('en-US')} (base) — {(Number(buySell24h.buyRatio) * 100).toFixed(2)}%</div>
                <div>Sell: {Number(buySell24h.takerSellBaseAsset).toLocaleString('en-US')} (base) — {(Number(buySell24h.sellRatio) * 100).toFixed(2)}%</div>
                <div className="text-gray-400">Total: {Number(buySell24h.volumeBaseAssetTotal).toLocaleString('en-US')} (base) <span className="text-gray-500">— {buySell24h.symbol}, {buySell24h.interval}</span></div>
              </div>
            ) : (
              <div className="text-red-400 text-sm">Failed to fetch data.</div>
            )}
          </div>

          <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
            <h2 className="font-semibold mb-2">Orderbook Liquidity (Top 50)</h2>
            {orderbook ? (
              <div className="text-sm space-y-1">
                <div className="text-gray-500">Symbol: {symbol}</div>
                <div>Best Bid: {bestBid || '-'}</div>
                <div>Best Ask: {bestAsk || '-'}</div>
                <div>Spread: {spread ? spread.toFixed(4) + '%' : '-'}</div>
                <div>Bids Depth: {bidsBase ? bidsBase.toLocaleString('en-US') : '-'} (base)</div>
                <div>Asks Depth: {asksBase ? asksBase.toLocaleString('en-US') : '-'} (base)</div>
              </div>
            ) : (
              <div className="text-red-400 text-sm">Failed to fetch data.</div>
            )}
          </div>

          <div className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
            <h2 className="font-semibold mb-2">On-chain / Off-chain Tracking</h2>
            <div className="text-sm text-yellow-300">Need to integrate exchange wallet data and whale trackers (Arkham/Nansen/Glassnode). Will add /api/onchain/* and /api/exchange/reserves.</div>
          </div>
        </section>

        <div>
          <h2 className="text-xl font-bold mb-3">Top 10 Coins by Market Cap (current)</h2>
          <p className="text-sm text-gray-400 mb-4">Source: CoinGecko – real-time data (server-side).</p>

          {top10?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {top10.map((c: any, idx: number) => (
                <div key={c.id} className="border border-gray-800 rounded-lg p-4 bg-gray-900/50">
                  <div className="flex items-center gap-3">
                    <Image src={c.image} alt={c.name} width={32} height={32} />
                    <div>
                      <div className="font-semibold">#{idx + 1} {c.name} ({c.symbol?.toUpperCase()})</div>
                      <div className="text-sm text-gray-400">Market Cap: ${Intl.NumberFormat('en-US').format(c.market_cap)}</div>
                    </div>
                  </div>
                  <div className="mt-3 text-sm">Price: ${c.current_price}</div>
                  <div className={`${c.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'} text-sm`}>
                    24h: {c.price_change_percentage_24h?.toFixed(2)}%
                  </div>
                  {Array.isArray(c.sparkline_in_7d?.price) ? (
                    <div className="mt-2">
                      <svg width="160" height="40" viewBox="0 0 160 40">
                        <path d={buildSparklinePath(c.sparkline_in_7d.price, 160, 40)} stroke={c.price_change_percentage_24h >= 0 ? '#34d399' : '#f87171'} fill="none" strokeWidth="1.5" />
                      </svg>
                      <div className="text-xs text-gray-400">7d sparkline</div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-red-400 text-sm">Failed to fetch top 10 data.</div>
          )}
        </div>
      </div>
    </main>
  );
}
