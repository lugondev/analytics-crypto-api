import Link from 'next/link'

const apiEndpoints = [
	{
		category: 'CoinMarketCap',
		description: 'Mobile-like API integration with CoinMarketCap',
		endpoints: [
			{
				method: 'GET',
				path: '/api/coinmarketcap/configs',
				description: 'Get global market configuration data including market cap, fear & greed index, and BTC dominance',
			},
			{
				method: 'GET',
				path: '/api/coinmarketcap/listings',
				description: 'Get paginated cryptocurrency listings with market data',
			},
			{
				method: 'GET',
				path: '/api/coinmarketcap/trending',
				description: 'Get currently trending cryptocurrencies',
			},
			{
				method: 'GET',
				path: '/api/coinmarketcap/quotes',
				description: 'Get detailed quotes for specific cryptocurrencies by ID or symbol',
			},
		],
	},
	{
		category: 'Binance',
		description: 'Real-time market data from Binance exchange',
		endpoints: [
			{
				method: 'GET',
				path: '/api/binance/funding-rate',
				description: 'Get futures funding rate data for trading pairs',
			},
			{
				method: 'GET',
				path: '/api/binance/klines',
				description: 'Get candlestick/kline data for technical analysis',
			},
			{
				method: 'GET',
				path: '/api/binance/orderbook',
				description: 'Get order book depth data',
			},
			{
				method: 'GET',
				path: '/api/binance/volume',
				description: 'Get trading volume statistics',
			},
			{
				method: 'GET',
				path: '/api/binance/buy-sell',
				description: 'Get buy/sell ratio and pressure data',
			},
		],
	},
	{
		category: 'Market Data',
		description: 'General cryptocurrency market information',
		endpoints: [
			{
				method: 'GET',
				path: '/api/top-marketcap',
				description: 'Get top 10 cryptocurrencies by market capitalization',
			},
		],
	},
	{
		category: 'Technical Analysis',
		description: 'Technical indicators and chart analysis',
		endpoints: [
			{
				method: 'POST',
				path: '/api/ta/analyze',
				description: 'Analyze cryptocurrency charts with technical indicators',
			},
		],
	},
]

export default function ApiIndexPage() {
	return (
		<div className='min-h-screen bg-gray-50'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
				{/* Header */}
				<div className='text-center mb-12'>
					<h1 className='text-4xl font-bold text-gray-900 mb-4'>Analytics Crypto API</h1>
					<p className='text-xl text-gray-600 mb-8 max-w-3xl mx-auto'>A comprehensive cryptocurrency analytics API providing real-time market data, technical analysis, and insights from multiple sources including CoinMarketCap and Binance.</p>

					<div className='flex flex-col sm:flex-row gap-4 justify-center'>
						<Link href='/api-docs' className='inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors'>
							<svg className='w-5 h-5 mr-2' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
								<path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' />
							</svg>
							Interactive API Documentation
						</Link>

						<Link href='/coinmarketcap' className='inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors'>
							<svg className='w-5 h-5 mr-2' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
								<path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 10V3L4 14h7v7l9-11h-7z' />
							</svg>
							Live Demo
						</Link>
					</div>
				</div>

				{/* Features */}
				<div className='grid md:grid-cols-3 gap-8 mb-12'>
					<div className='bg-white rounded-lg shadow-sm p-6'>
						<div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4'>
							<svg className='w-6 h-6 text-blue-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
								<path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
							</svg>
						</div>
						<h3 className='text-lg font-semibold text-gray-900 mb-2'>Real-time Data</h3>
						<p className='text-gray-600'>Access live cryptocurrency prices, market caps, trading volumes, and technical indicators.</p>
					</div>

					<div className='bg-white rounded-lg shadow-sm p-6'>
						<div className='w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4'>
							<svg className='w-6 h-6 text-green-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
								<path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' />
							</svg>
						</div>
						<h3 className='text-lg font-semibold text-gray-900 mb-2'>Mobile-like Headers</h3>
						<p className='text-gray-600'>Authentic mobile app headers for better API access and reduced rate limiting.</p>
					</div>

					<div className='bg-white rounded-lg shadow-sm p-6'>
						<div className='w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4'>
							<svg className='w-6 h-6 text-purple-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
								<path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' />
							</svg>
						</div>
						<h3 className='text-lg font-semibold text-gray-900 mb-2'>TypeScript Support</h3>
						<p className='text-gray-600'>Full type safety with comprehensive TypeScript interfaces and strict error handling.</p>
					</div>
				</div>

				{/* API Endpoints */}
				<div className='space-y-8'>
					<h2 className='text-2xl font-bold text-gray-900 text-center mb-8'>Available API Endpoints</h2>

					{apiEndpoints.map((category, categoryIndex) => (
						<div key={categoryIndex} className='bg-white rounded-lg shadow-sm overflow-hidden'>
							<div className='px-6 py-4 bg-gray-50 border-b'>
								<h3 className='text-xl font-semibold text-gray-900'>{category.category}</h3>
								<p className='text-gray-600 mt-1'>{category.description}</p>
							</div>

							<div className='divide-y divide-gray-200'>
								{category.endpoints.map((endpoint, endpointIndex) => (
									<div key={endpointIndex} className='px-6 py-4 hover:bg-gray-50 transition-colors'>
										<div className='flex flex-col sm:flex-row sm:items-center sm:justify-between'>
											<div className='flex-1'>
												<div className='flex items-center mb-2'>
													<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mr-3 ${endpoint.method === 'GET' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>{endpoint.method}</span>
													<code className='text-sm font-mono text-gray-900'>{endpoint.path}</code>
												</div>
												<p className='text-gray-600 text-sm'>{endpoint.description}</p>
											</div>

											<div className='mt-3 sm:mt-0 sm:ml-4'>
												<Link href={endpoint.path} target='_blank' rel='noopener noreferrer' className='inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors'>
													<svg className='w-4 h-4 mr-1.5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
														<path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14' />
													</svg>
													Test
												</Link>
											</div>
										</div>
									</div>
								))}
							</div>
						</div>
					))}
				</div>

				{/* Footer */}
				<div className='mt-16 text-center'>
					<div className='border-t border-gray-300 pt-8'>
						<p className='text-gray-500 text-sm'>Built with Next.js 15, React 19, and TypeScript. Integrated with CoinMarketCap mobile API and Binance market data.</p>
						<div className='mt-4 flex justify-center space-x-6 text-sm text-gray-500'>
							<a href='/api/docs' className='hover:text-gray-700'>
								OpenAPI Spec
							</a>
							<span>•</span>
							<a href='https://github.com/lugondev/analytics-crypto-api' className='hover:text-gray-700'>
								GitHub
							</a>
							<span>•</span>
							<a href='/coinmarketcap' className='hover:text-gray-700'>
								Live Demo
							</a>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
