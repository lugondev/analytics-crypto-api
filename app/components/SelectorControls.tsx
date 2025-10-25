"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  symbol: string;
  interval: string;
  taLimit?: number;
};

const SYMBOLS = [
  "BTCUSDT",
  "ETHUSDT",
  "SOLUSDT",
  "BNBUSDT",
  "ADAUSDT",
  "XRPUSDT",
  "DOGEUSDT",
  "AVAXUSDT",
  "TONUSDT",
  "TRXUSDT",
  "LINKUSDT",
  "MATICUSDT",
  "DOTUSDT",
  "LTCUSDT",
];
const INTERVALS = ["15m", "1h", "4h", "1d"];

export default function SelectorControls({ symbol, interval, taLimit = 300 }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Derive current values from URL (fallback to props)
  const currentSymbol = (searchParams?.get("symbol") || symbol);
  const currentInterval = (searchParams?.get("interval") || interval);
  const currentLimit = Number(searchParams?.get("limit") ?? taLimit);

  const [localLimit, setLocalLimit] = useState(currentLimit);
  useEffect(() => {
    setLocalLimit(currentLimit);
  }, [currentLimit]);

  const buildUrl = (nextSymbol: string, nextInterval: string, nextLimit?: number) => {
    const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
    params.set("symbol", nextSymbol);
    params.set("interval", nextInterval);
    if (typeof nextLimit === 'number') {
      params.set("limit", String(nextLimit));
    } else {
      if (!params.get("limit")) params.set("limit", String(taLimit));
    }
    return `${pathname}?${params.toString()}`;
  };

  const navigate = (url: string) => {
    router.push(url, { scroll: false });
    router.refresh();
  };

  const onSymbolChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    navigate(buildUrl(next, currentInterval, localLimit));
  };

  const onIntervalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    navigate(buildUrl(currentSymbol, next, localLimit));
  };

  const commitLimit = (next: number) => {
    navigate(buildUrl(currentSymbol, currentInterval, next));
  };

  const onLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = parseInt(e.target.value || "0", 10);
    const clamp = Math.max(100, Math.min(raw, 1000));
    setLocalLimit(clamp);
  };
  const onLimitBlur = () => {
    if (typeof localLimit === 'number') commitLimit(localLimit);
  };
  const onLimitKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && typeof localLimit === 'number') commitLimit(localLimit);
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
      <label className="text-gray-400" htmlFor="symbol-select">Symbol:</label>
      <select
        id="symbol-select"
        value={currentSymbol}
        onChange={onSymbolChange}
        className="px-2 py-1 rounded border bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800"
      >
        {SYMBOLS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <label className="ml-2 text-gray-400" htmlFor="interval-select">Interval:</label>
      <select
        id="interval-select"
        value={currentInterval}
        onChange={onIntervalChange}
        className="px-2 py-1 rounded border bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800"
      >
        {INTERVALS.map((iv) => (
          <option key={iv} value={iv}>{iv}</option>
        ))}
      </select>

      <label className="ml-2 text-gray-400" htmlFor="ta-limit">TA Limit:</label>
      <input
        id="ta-limit"
        type="number"
        value={localLimit}
        onChange={onLimitChange}
        onBlur={onLimitBlur}
        onKeyDown={onLimitKeyDown}
        min={100}
        max={1000}
        step={50}
        className="px-2 py-1 w-24 rounded border bg-gray-900 text-gray-300 border-gray-800 hover:bg-gray-800"
      />
      <span className="text-gray-500">bars</span>
    </div>
  );
}