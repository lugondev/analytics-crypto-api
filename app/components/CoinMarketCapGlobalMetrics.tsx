'use client'

import {useState, useEffect} from 'react'
import {CMCResponse, CMCGlobalMetricsData} from '../../lib/services/types'

interface GlobalMetricsData {
	metrics?: CMCResponse<CMCGlobalMetricsData>
	loading: boolean
	error?: string
}

export default function CoinMarketCapGlobalMetrics() {
	const [globalData, setGlobalData] = useState<GlobalMetricsData>({
		loading: true,
	})

	useEffect(() => {
		fetchGlobalMetrics()
	}, [])

	const fetchGlobalMetrics = async () => {
		try {
			setGlobalData((prev) => ({...prev, loading: true, error: undefined}))

			const response = await fetch('/api/coinmarketcap/global-metrics')
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`)
			}

			const metrics = await response.json()

			setGlobalData({
				metrics,
				loading: false,
			})
		} catch (error) {
			console.error('Error fetching global metrics:', error)
			setGlobalData({
				loading: false,
				error: error instanceof Error ? error.message : 'Unknown error',
			})
		}
	}

	const formatNumber = (num: number, decimals = 2): string => {
		if (num >= 1e12) return `$${(num / 1e12).toFixed(decimals)}T`
		if (num >= 1e9) return `$${(num / 1e9).toFixed(decimals)}B`
		if (num >= 1e6) return `$${(num / 1e6).toFixed(decimals)}M`
		if (num >= 1e3) return `$${(num / 1e3).toFixed(decimals)}K`
		return `$${num.toFixed(decimals)}`
	}

	const formatPercent = (num: number): string => {
		return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`
	}

	const formatInteger = (num: number): string => {
		return new Intl.NumberFormat('en-US').format(num)
	}

	if (globalData.loading) {
		return (
			<div className='flex items-center justify-center p-8'>
				<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
				<span className='ml-2'>Loading global metrics...</span>
			</div>
		)
	}

	if (globalData.error) {
		return (
			<div className='p-4 bg-red-50 border border-red-200 rounded-lg'>
				<h3 className='text-red-800 font-semibold'>Error</h3>
				<p className='text-red-600'>{globalData.error}</p>
				<button onClick={fetchGlobalMetrics} className='mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700'>
					Retry
				</button>
			</div>
		)
	}

	const {metrics} = globalData
	if (!metrics?.data || !metrics.data.quotes || metrics.data.quotes.length === 0) {
		return <div>No data available</div>
	}

	const quote = metrics.data.quotes[0] // Use the first (main) quote

	return (
		<div className='p-6 space-y-6'>
			<div className='flex justify-between items-center'>
				<h2 className='text-2xl font-bold text-gray-900'>CoinMarketCap Global Market Metrics</h2>
				<button onClick={fetchGlobalMetrics} className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'>
					Refresh
				</button>
			</div>

			{/* Market Overview */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
				<div className='bg-white p-4 rounded-lg shadow border'>
					<h3 className='text-sm font-medium text-gray-500'>Total Market Cap</h3>
					<p className='text-2xl font-bold text-gray-900'>{formatNumber(quote.totalMarketCap, 2)}</p>
					<p className={`text-sm ${quote.totalMarketCapYesterdayPercentageChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(quote.totalMarketCapYesterdayPercentageChange)}</p>
				</div>

				<div className='bg-white p-4 rounded-lg shadow border'>
					<h3 className='text-sm font-medium text-gray-500'>24h Volume</h3>
					<p className='text-2xl font-bold text-gray-900'>{formatNumber(quote.totalVolume24H, 2)}</p>
					<p className={`text-sm ${quote.totalVolume24HYesterdayPercentageChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(quote.totalVolume24HYesterdayPercentageChange)}</p>
				</div>

				<div className='bg-white p-4 rounded-lg shadow border'>
					<h3 className='text-sm font-medium text-gray-500'>BTC Dominance</h3>
					<p className='text-2xl font-bold text-gray-900'>{metrics.data.btcDominance.toFixed(2)}%</p>
					<p className={`text-sm ${metrics.data.btcDominance24hPercentageChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(metrics.data.btcDominance24hPercentageChange)}</p>
				</div>

				<div className='bg-white p-4 rounded-lg shadow border'>
					<h3 className='text-sm font-medium text-gray-500'>ETH Dominance</h3>
					<p className='text-2xl font-bold text-gray-900'>{metrics.data.ethDominance.toFixed(2)}%</p>
					<p className={`text-sm ${metrics.data.ethDominance24hPercentageChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(metrics.data.ethDominance24hPercentageChange)}</p>
				</div>
			</div>

			{/* Altcoin Market */}
			<div className='bg-white p-6 rounded-lg shadow border'>
				<h3 className='text-lg font-semibold text-gray-900 mb-4'>Altcoin Market</h3>
				<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
					<div>
						<p className='text-sm text-gray-500'>Altcoin Market Cap</p>
						<p className='text-xl font-bold text-gray-900'>{formatNumber(quote.altcoinMarketCap, 2)}</p>
					</div>
					<div>
						<p className='text-sm text-gray-500'>Altcoin Volume (24h)</p>
						<p className='text-xl font-bold text-gray-900'>{formatNumber(quote.altcoinVolume24H, 2)}</p>
					</div>
					<div>
						<p className='text-sm text-gray-500'>Active Cryptocurrencies</p>
						<p className='text-xl font-bold text-gray-900'>{formatInteger(metrics.data.activeCryptoCurrencies)}</p>
					</div>
				</div>
			</div>

			{/* DeFi & Stablecoin Metrics */}
			<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
				<div className='bg-white p-6 rounded-lg shadow border'>
					<h3 className='text-lg font-semibold text-gray-900 mb-4'>DeFi Market</h3>
					<div className='space-y-3'>
						<div className='flex justify-between'>
							<span className='text-sm text-gray-500'>Market Cap:</span>
							<span className='font-medium'>{formatNumber(metrics.data.defiMarketCap, 2)}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-sm text-gray-500'>24h Volume:</span>
							<span className='font-medium'>{formatNumber(metrics.data.defiVolume24h, 2)}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-sm text-gray-500'>24h Change:</span>
							<span className={`font-medium ${metrics.data.defi24hPercentageChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(metrics.data.defi24hPercentageChange)}</span>
						</div>
					</div>
				</div>

				<div className='bg-white p-6 rounded-lg shadow border'>
					<h3 className='text-lg font-semibold text-gray-900 mb-4'>Stablecoin Market</h3>
					<div className='space-y-3'>
						<div className='flex justify-between'>
							<span className='text-sm text-gray-500'>Market Cap:</span>
							<span className='font-medium'>{formatNumber(metrics.data.stablecoinMarketCap, 2)}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-sm text-gray-500'>24h Volume:</span>
							<span className='font-medium'>{formatNumber(metrics.data.stablecoinVolume24h, 2)}</span>
						</div>
						<div className='flex justify-between'>
							<span className='text-sm text-gray-500'>24h Change:</span>
							<span className={`font-medium ${metrics.data.stablecoin24hPercentageChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatPercent(metrics.data.stablecoin24hPercentageChange)}</span>
						</div>
					</div>
				</div>
			</div>

			{/* Exchange & Market Stats */}
			<div className='bg-white p-6 rounded-lg shadow border'>
				<h3 className='text-lg font-semibold text-gray-900 mb-4'>Market Statistics</h3>
				<div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
					<div>
						<p className='text-sm text-gray-500'>Active Exchanges</p>
						<p className='text-lg font-bold text-gray-900'>{formatInteger(metrics.data.activeExchanges)}</p>
					</div>
					<div>
						<p className='text-sm text-gray-500'>Market Pairs</p>
						<p className='text-lg font-bold text-gray-900'>{formatInteger(metrics.data.activeMarketPairs)}</p>
					</div>
					<div>
						<p className='text-sm text-gray-500'>Total Cryptocurrencies</p>
						<p className='text-lg font-bold text-gray-900'>{formatInteger(metrics.data.totalCryptoCurrencies)}</p>
					</div>
					<div>
						<p className='text-sm text-gray-500'>Derivatives Volume (24h)</p>
						<p className='text-lg font-bold text-gray-900'>{formatNumber(metrics.data.derivativesVolume24h, 1)}</p>
					</div>
				</div>
			</div>

			{/* API Status */}
			<div className='bg-gray-50 p-4 rounded-lg'>
				<h4 className='font-medium text-gray-700 mb-2'>API Status</h4>
				<div className='grid grid-cols-2 md:grid-cols-4 gap-4 text-sm'>
					<div>
						<span className='text-gray-500'>Status: </span>
						<span className='font-medium'>{metrics.status.error_message}</span>
					</div>
					<div>
						<span className='text-gray-500'>Response Time: </span>
						<span className='font-medium'>{metrics.status.elapsed}ms</span>
					</div>
					<div>
						<span className='text-gray-500'>Credits: </span>
						<span className='font-medium'>{metrics.status.credit_count}</span>
					</div>
					<div>
						<span className='text-gray-500'>Timestamp: </span>
						<span className='font-medium'>{new Date(metrics.status.timestamp).toLocaleTimeString()}</span>
					</div>
				</div>
			</div>
		</div>
	)
}
