import CoinMarketCapGlobalMetrics from '../components/CoinMarketCapGlobalMetrics'

export default function CoinMarketCapPage() {
	return (
		<div className='min-h-screen bg-gray-100'>
			<div className='container mx-auto'>
				<div className='py-8'>
					<div className='mb-8'>
						<h1 className='text-3xl font-bold text-gray-900 mb-2'>CoinMarketCap API Integration</h1>
						<p className='text-gray-600'>Live global market metrics from CoinMarketCap using mobile-like headers</p>
					</div>

					<CoinMarketCapGlobalMetrics />
				</div>
			</div>
		</div>
	)
}
