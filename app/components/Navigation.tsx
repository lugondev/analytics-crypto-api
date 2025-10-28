'use client'

import Link from 'next/link'
import {usePathname} from 'next/navigation'

const navigation = [
	{name: 'Dashboard', href: '/'},
	{name: 'API Overview', href: '/api-index'},
	{name: 'CoinMarketCap Demo', href: '/coinmarketcap'},
	{name: 'API Documentation', href: '/api-docs'},
]

export default function Navigation() {
	const pathname = usePathname()

	return (
		<nav className='bg-white shadow-sm border-b'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				<div className='flex justify-between h-16'>
					<div className='flex'>
						<div className='flex-shrink-0 flex items-center'>
							<Link href='/' className='text-xl font-bold text-gray-900'>
								Analytics Crypto API
							</Link>
						</div>
						<div className='hidden sm:ml-6 sm:flex sm:space-x-8'>
							{navigation.map((item) => {
								const isActive = pathname === item.href
								return (
									<Link key={item.name} href={item.href} className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive ? 'border-blue-500 text-gray-900' : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'}`}>
										{item.name}
									</Link>
								)
							})}
						</div>
					</div>

					{/* Mobile menu button */}
					<div className='sm:hidden flex items-center'>
						<details className='relative'>
							<summary className='list-none cursor-pointer'>
								<div className='flex items-center justify-center w-8 h-8 text-gray-500'>
									<svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
										<path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M4 6h16M4 12h16M4 18h16' />
									</svg>
								</div>
							</summary>
							<div className='absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50'>
								<div className='py-1'>
									{navigation.map((item) => (
										<Link key={item.name} href={item.href} className='block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'>
											{item.name}
										</Link>
									))}
								</div>
							</div>
						</details>
					</div>
				</div>
			</div>
		</nav>
	)
}
