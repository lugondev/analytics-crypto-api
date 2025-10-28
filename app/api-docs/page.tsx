'use client'

import dynamic from 'next/dynamic'
import {useEffect} from 'react'

// Dynamically import SwaggerUI to avoid SSR issues
const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
	ssr: false,
	loading: () => (
		<div className='flex items-center justify-center py-20'>
			<div className='text-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4'></div>
				<p className='text-gray-600'>Loading API Documentation...</p>
			</div>
		</div>
	),
})

export default function ApiDocsPage() {
	// Load Swagger UI CSS dynamically to avoid import issues
	useEffect(() => {
		// Wait a bit to ensure DOM is ready
		const timer = setTimeout(() => {
			const link = document.createElement('link')
			link.rel = 'stylesheet'
			link.href = 'https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui.css'
			link.crossOrigin = 'anonymous'
			link.onload = () => {
				// Add custom styles after main CSS loads
				const style = document.createElement('style')
				style.id = 'swagger-custom-styles'
				style.textContent = `
          /* Reset any conflicting Tailwind styles */
          .swagger-ui * {
            box-sizing: border-box;
          }
          
          .swagger-ui {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
            line-height: 1.5 !important;
          }
          
          .swagger-ui .topbar {
            display: none !important;
          }
          
          .swagger-ui .info {
            margin: 20px 0 !important;
          }
          
          .swagger-ui .info .title {
            font-size: 2.5rem !important;
            color: #1f2937 !important;
            line-height: 1.2 !important;
          }
          
          .swagger-ui .scheme-container {
            background: #f8fafc !important;
            padding: 20px !important;
            border-radius: 8px !important;
            margin-bottom: 20px !important;
          }
          
          .swagger-ui .opblock.opblock-get {
            border-color: #10b981 !important;
            background: rgba(16, 185, 129, 0.1) !important;
          }
          
          .swagger-ui .opblock.opblock-post {
            border-color: #3b82f6 !important;
            background: rgba(59, 130, 246, 0.1) !important;
          }
          
          .swagger-ui .opblock.opblock-put {
            border-color: #f59e0b !important;
            background: rgba(245, 158, 11, 0.1) !important;
          }
          
          .swagger-ui .opblock.opblock-delete {
            border-color: #ef4444 !important;
            background: rgba(239, 68, 68, 0.1) !important;
          }
          
          .swagger-ui .btn.authorize {
            background-color: #3b82f6 !important;
            border-color: #3b82f6 !important;
          }
          
          .swagger-ui .btn.authorize:hover {
            background-color: #2563eb !important;
            border-color: #2563eb !important;
          }
          
          /* Fix URL display issues */
          .swagger-ui .opblock-summary-path {
            font-family: monospace !important;
            font-size: 14px !important;
            word-break: break-all !important;
            white-space: pre !important;
            max-width: 100% !important;
            overflow-x: auto !important;
            display: block !important;
            padding-bottom: 2px !important;
          }
          
          .swagger-ui .opblock-summary-path__deprecated {
            text-decoration: line-through !important;
          }
          
          /* Fix parameter and response display */
          .swagger-ui .parameters-col_description p,
          .swagger-ui .parameters-col_description div {
            margin: 0 !important;
            line-height: 1.4 !important;
          }
          
          /* Ensure proper text display */
          .swagger-ui .renderedMarkdown p {
            margin: 0 0 10px 0 !important;
            line-height: 1.4 !important;
          }
        `
				document.head.appendChild(style)
			}
			document.head.appendChild(link)
		}, 100)

		return () => {
			clearTimeout(timer)
			const existingLink = document.querySelector('link[href*="swagger-ui"]')
			const existingStyle = document.getElementById('swagger-custom-styles')
			if (existingLink) document.head.removeChild(existingLink)
			if (existingStyle) document.head.removeChild(existingStyle)
		}
	}, [])

	return (
		<div className='min-h-screen bg-gray-50'>
			<div className='max-w-7xl mx-auto'>
				<div className='py-8 px-4 sm:px-6 lg:px-8'>
					<div className='mb-8 text-center'>
						<h1 className='text-4xl font-bold text-gray-900 mb-4'>Analytics Crypto API Documentation</h1>
						<p className='text-lg text-gray-600 max-w-3xl mx-auto'>Comprehensive OpenAPI 3.0 specification with interactive testing capabilities. Explore and test all available endpoints below.</p>
					</div>

					<div className='bg-white rounded-lg shadow-sm overflow-hidden border'>
						<div className='p-4'>
							<SwaggerUI url='/api/docs' docExpansion='list' defaultModelsExpandDepth={1} defaultModelExpandDepth={1} tryItOutEnabled={true} filter={true} layout='BaseLayout' deepLinking={true} displayOperationId={false} defaultModelRendering='example' showExtensions={true} showCommonExtensions={true} persistAuthorization={true} displayRequestDuration={true} supportedSubmitMethods={['get', 'post', 'put', 'delete', 'patch']} />
						</div>
					</div>

					<div className='mt-8 text-center text-sm text-gray-500'>
						<div className='border-t border-gray-200 pt-6'>
							<p className='mb-4'>
								Need help? Check out our{' '}
								<a href='/coinmarketcap' className='text-blue-600 hover:text-blue-800 underline'>
									live demo
								</a>{' '}
								or visit the{' '}
								<a href='https://github.com/lugondev/analytics-crypto-api' className='text-blue-600 hover:text-blue-800 underline' target='_blank' rel='noopener noreferrer'>
									GitHub repository
								</a>
								.
							</p>
							<div className='flex justify-center space-x-6 text-xs text-gray-400'>
								<span>Built with Next.js 15</span>
								<span>•</span>
								<span>OpenAPI 3.0</span>
								<span>•</span>
								<span>Swagger UI</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
