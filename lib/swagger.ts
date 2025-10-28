import swaggerJSDoc from 'swagger-jsdoc';

const swaggerDefinition = {
	openapi: '3.0.0',
	info: {
		title: 'Analytics Crypto API',
		version: '1.0.0',
		description: 'A comprehensive cryptocurrency analytics API with CoinMarketCap integration, Binance data, and technical analysis',
		contact: {
			name: 'API Support',
			email: 'support@example.com',
		},
		license: {
			name: 'MIT',
			url: 'https://opensource.org/licenses/MIT',
		},
	},
	servers: [
		{
			url: process.env.NODE_ENV === 'production'
				? 'https://your-domain.com'
				: 'http://localhost:3000',
			description: process.env.NODE_ENV === 'production'
				? 'Production server'
				: 'Development server',
		},
	],
	tags: [
		{
			name: 'CoinMarketCap',
			description: 'CoinMarketCap mobile API integration',
		},
		{
			name: 'Binance',
			description: 'Binance market data APIs',
		},
		{
			name: 'Technical Analysis',
			description: 'Technical analysis and indicators',
		},
		{
			name: 'Market Data',
			description: 'General market data endpoints',
		},
	],
	components: {
		schemas: {
			// CoinMarketCap Schemas
			CMCResponse: {
				type: 'object',
				properties: {
					data: {
						type: 'object',
						description: 'Response data (varies by endpoint)',
					},
					status: {
						$ref: '#/components/schemas/CMCStatus',
					},
				},
			},
			CMCStatus: {
				type: 'object',
				properties: {
					timestamp: {
						type: 'string',
						format: 'date-time',
						example: '2025-10-26T16:23:07.923Z',
					},
					error_code: {
						type: 'string',
						example: '0',
					},
					error_message: {
						type: 'string',
						example: 'SUCCESS',
					},
					elapsed: {
						type: 'string',
						example: '2',
					},
					credit_count: {
						type: 'integer',
						example: 0,
					},
				},
			},
			CMCConfigsData: {
				type: 'object',
				properties: {
					metric: {
						type: 'object',
						properties: {
							marketCap: {
								type: 'number',
								example: 3835603296672.47,
								description: 'Total cryptocurrency market cap in USD',
							},
							marketCapChangePercent: {
								type: 'number',
								example: 2.19,
								description: '24h market cap change percentage',
							},
						},
					},
					fearGreed: {
						type: 'object',
						properties: {
							score: {
								type: 'integer',
								example: 36,
								description: 'Fear & Greed index score (0-100)',
							},
							name: {
								type: 'string',
								example: 'Fear',
								enum: ['Extreme Fear', 'Fear', 'Neutral', 'Greed', 'Extreme Greed'],
							},
						},
					},
					dominance: {
						type: 'object',
						properties: {
							btcDominance: {
								type: 'number',
								example: 59.01,
								description: 'Bitcoin market dominance percentage',
							},
						},
					},
					altcoinIndex: {
						type: 'integer',
						example: 26,
						description: 'Altcoin season index',
					},
					cmc20: {
						type: 'object',
						properties: {
							value: {
								type: 'number',
								example: 243.70,
								description: 'CMC20 index current value',
							},
							percent: {
								type: 'number',
								example: 2.14,
								description: '24h change percentage',
							},
							highValue: {
								type: 'number',
								example: 245.06,
								description: '24h high value',
							},
							lowValue: {
								type: 'number',
								example: 238.56,
								description: '24h low value',
							},
						},
					},
				},
			},
			CMCCryptocurrency: {
				type: 'object',
				properties: {
					id: {
						type: 'integer',
						example: 1,
						description: 'Cryptocurrency ID',
					},
					name: {
						type: 'string',
						example: 'Bitcoin',
						description: 'Cryptocurrency name',
					},
					symbol: {
						type: 'string',
						example: 'BTC',
						description: 'Cryptocurrency symbol',
					},
					slug: {
						type: 'string',
						example: 'bitcoin',
						description: 'URL slug',
					},
					rank: {
						type: 'integer',
						example: 1,
						description: 'Market cap rank',
					},
					circulatingSupply: {
						type: 'number',
						example: 19500000,
						description: 'Circulating supply',
					},
					totalSupply: {
						type: 'number',
						nullable: true,
						example: 21000000,
						description: 'Total supply',
					},
					maxSupply: {
						type: 'number',
						nullable: true,
						example: 21000000,
						description: 'Maximum supply',
					},
					quotes: {
						type: 'object',
						additionalProperties: {
							type: 'object',
							properties: {
								price: {
									type: 'number',
									example: 67000,
									description: 'Current price',
								},
								volume24h: {
									type: 'number',
									example: 25000000000,
									description: '24h trading volume',
								},
								percentChange24h: {
									type: 'number',
									example: 2.5,
									description: '24h price change percentage',
								},
								marketCap: {
									type: 'number',
									example: 1300000000000,
									description: 'Market capitalization',
								},
								marketCapDominance: {
									type: 'number',
									example: 59.01,
									description: 'Market cap dominance percentage',
								},
							},
						},
					},
				},
			},
			CMCHistoricalQuote: {
				type: 'object',
				properties: {
					name: {
						type: 'string',
						example: '2781',
						description: 'Currency ID or name',
					},
					open: {
						type: 'number',
						example: 121833.5584484821,
						description: 'Opening price',
					},
					high: {
						type: 'number',
						example: 121941.3158258919,
						description: 'Highest price',
					},
					low: {
						type: 'number',
						example: 121591.9421533076,
						description: 'Lowest price',
					},
					close: {
						type: 'number',
						example: 121731.6705091910,
						description: 'Closing price',
					},
					volume: {
						type: 'number',
						example: 71409112209.3500000000,
						description: 'Trading volume',
					},
					marketCap: {
						type: 'number',
						example: 2426430766600.0800000000,
						description: 'Market capitalization',
					},
					circulatingSupply: {
						type: 'number',
						example: 19932262,
						description: 'Circulating supply',
					},
					timestamp: {
						type: 'string',
						format: 'date-time',
						example: '2025-10-10T01:59:59.999Z',
						description: 'Timestamp of the data point',
					},
				},
			},
			CMCHistoricalDataPoint: {
				type: 'object',
				properties: {
					timeOpen: {
						type: 'string',
						format: 'date-time',
						example: '2025-10-10T01:00:00.000Z',
						description: 'Opening time of the interval',
					},
					timeClose: {
						type: 'string',
						format: 'date-time',
						example: '2025-10-10T01:59:59.999Z',
						description: 'Closing time of the interval',
					},
					timeHigh: {
						type: 'string',
						format: 'date-time',
						example: '2025-10-10T01:07:00.000Z',
						description: 'Time of highest price',
					},
					timeLow: {
						type: 'string',
						format: 'date-time',
						example: '2025-10-10T01:43:00.000Z',
						description: 'Time of lowest price',
					},
					quote: {
						$ref: '#/components/schemas/CMCHistoricalQuote',
					},
				},
			},
			CMCHistoricalData: {
				type: 'object',
				properties: {
					id: {
						type: 'integer',
						example: 1,
						description: 'Cryptocurrency ID',
					},
					name: {
						type: 'string',
						example: 'Bitcoin',
						description: 'Cryptocurrency name',
					},
					symbol: {
						type: 'string',
						example: 'BTC',
						description: 'Cryptocurrency symbol',
					},
					timeEnd: {
						type: 'string',
						example: '1760057999',
						description: 'End time timestamp',
					},
					quotes: {
						type: 'array',
						items: {
							$ref: '#/components/schemas/CMCHistoricalDataPoint',
						},
						description: 'Array of historical data points',
					},
				},
			},
			CMCChartData: {
				type: 'object',
				properties: {
					points: {
						type: 'object',
						description: 'Chart data points with timestamps as keys',
						additionalProperties: {
							type: 'array',
							items: {
								type: 'number',
							},
							minItems: 2,
							maxItems: 2,
							description: '[price, volume] pair for the timestamp',
							example: [67000, 25000000000],
						},
					},
				},
			},
			CMCMarketPairsCountData: {
				type: 'object',
				properties: {
					count: {
						type: 'integer',
						example: 1250,
						description: 'Total number of market pairs available',
					},
				},
			},
			CMCQuoteLatestData: {
				type: 'object',
				description: 'Object with cryptocurrency IDs as keys',
				additionalProperties: {
					type: 'object',
					properties: {
						id: {
							type: 'integer',
							example: 1,
							description: 'Cryptocurrency ID',
						},
						name: {
							type: 'string',
							example: 'Bitcoin',
							description: 'Cryptocurrency name',
						},
						symbol: {
							type: 'string',
							example: 'BTC',
							description: 'Cryptocurrency symbol',
						},
						slug: {
							type: 'string',
							example: 'bitcoin',
							description: 'URL slug',
						},
						is_active: {
							type: 'integer',
							example: 1,
							description: 'Active status',
						},
						is_fiat: {
							type: 'integer',
							example: 0,
							description: 'Fiat currency flag',
						},
						circulating_supply: {
							type: 'number',
							example: 19500000,
							description: 'Circulating supply',
						},
						total_supply: {
							type: 'number',
							example: 21000000,
							description: 'Total supply',
						},
						max_supply: {
							type: 'number',
							example: 21000000,
							description: 'Maximum supply',
						},
						date_added: {
							type: 'string',
							format: 'date-time',
							example: '2013-04-28T00:00:00.000Z',
							description: 'Date added to CoinMarketCap',
						},
						num_market_pairs: {
							type: 'integer',
							example: 12000,
							description: 'Number of market pairs',
						},
						cmc_rank: {
							type: 'integer',
							example: 1,
							description: 'CMC rank',
						},
						last_updated: {
							type: 'string',
							format: 'date-time',
							example: '2025-10-27T10:00:00.000Z',
							description: 'Last updated timestamp',
						},
						tags: {
							type: 'array',
							items: {
								type: 'string',
							},
							example: ['mineable', 'pow', 'sha-256'],
							description: 'Cryptocurrency tags',
						},
						platform: {
							type: 'object',
							nullable: true,
							description: 'Platform information if applicable',
						},
						quote: {
							type: 'object',
							description: 'Quote data in different currencies',
							additionalProperties: {
								type: 'object',
								properties: {
									price: {
										type: 'number',
										example: 67000,
										description: 'Current price',
									},
									volume_24h: {
										type: 'number',
										example: 25000000000,
										description: '24h trading volume',
									},
									volume_change_24h: {
										type: 'number',
										example: 5.5,
										description: '24h volume change percentage',
									},
									percent_change_1h: {
										type: 'number',
										example: 0.5,
										description: '1h price change percentage',
									},
									percent_change_24h: {
										type: 'number',
										example: 2.5,
										description: '24h price change percentage',
									},
									percent_change_7d: {
										type: 'number',
										example: -1.2,
										description: '7d price change percentage',
									},
									percent_change_30d: {
										type: 'number',
										example: 15.8,
										description: '30d price change percentage',
									},
									percent_change_60d: {
										type: 'number',
										example: 25.3,
										description: '60d price change percentage',
									},
									percent_change_90d: {
										type: 'number',
										example: 35.7,
										description: '90d price change percentage',
									},
									market_cap: {
										type: 'number',
										example: 1300000000000,
										description: 'Market capitalization',
									},
									market_cap_dominance: {
										type: 'number',
										example: 59.01,
										description: 'Market cap dominance percentage',
									},
									fully_diluted_market_cap: {
										type: 'number',
										example: 1400000000000,
										description: 'Fully diluted market cap',
									},
									last_updated: {
										type: 'string',
										format: 'date-time',
										example: '2025-10-27T10:00:00.000Z',
										description: 'Last updated timestamp',
									},
								},
							},
						},
					},
				},
			},
			CMCMarketPair: {
				type: 'object',
				properties: {
					baseSymbol: {
						type: 'string',
						example: 'BTC',
						description: 'Base currency symbol',
					},
					baseId: {
						type: 'integer',
						example: 1,
						description: 'Base currency ID',
					},
					quoteSymbol: {
						type: 'string',
						example: 'USDT',
						description: 'Quote currency symbol',
					},
					quoteId: {
						type: 'integer',
						example: 825,
						description: 'Quote currency ID',
					},
					priceQuote: {
						type: 'number',
						example: 67000,
						description: 'Price in quote currency',
					},
					priceBase: {
						type: 'number',
						example: 1,
						description: 'Price in base currency',
					},
					exchangeId: {
						type: 'integer',
						example: 270,
						description: 'Exchange ID',
					},
					exchangeName: {
						type: 'string',
						example: 'Binance',
						description: 'Exchange name',
					},
					exchangeSlug: {
						type: 'string',
						example: 'binance',
						description: 'Exchange slug',
					},
					volumeUsd24h: {
						type: 'number',
						example: 2500000000,
						description: '24h volume in USD',
					},
					percentExchangeVolume: {
						type: 'number',
						example: 15.5,
						description: 'Percentage of exchange volume',
					},
					tradesCount24h: {
						type: 'integer',
						example: 150000,
						description: 'Number of trades in 24h',
					},
					updated: {
						type: 'integer',
						example: 1698600000,
						description: 'Last updated timestamp',
					},
				},
			},
			CMCMarketPairsData: {
				type: 'object',
				properties: {
					marketPairs: {
						type: 'array',
						items: {
							$ref: '#/components/schemas/CMCMarketPair',
						},
						description: 'Array of market pairs',
					},
				},
			},
			CMCNewsItem: {
				type: 'object',
				properties: {
					title: {
						type: 'string',
						example: 'Bitcoin ETF Approval Expected Soon',
						description: 'News article title',
					},
					description: {
						type: 'string',
						example: 'Major financial institutions are preparing for Bitcoin ETF approval...',
						description: 'News article description',
					},
					url: {
						type: 'string',
						example: 'https://example.com/bitcoin-etf-news',
						description: 'News article URL',
					},
					source: {
						type: 'string',
						example: 'CoinDesk',
						description: 'News source',
					},
					date: {
						type: 'string',
						example: '2025-10-27T10:00:00.000Z',
						description: 'Publication date',
					},
					tags: {
						type: 'array',
						items: {
							type: 'string',
						},
						example: ['bitcoin', 'etf', 'regulation'],
						description: 'Article tags',
					},
					relatedCoins: {
						type: 'array',
						items: {
							type: 'integer',
						},
						example: [1],
						description: 'Related cryptocurrency IDs',
					},
				},
			},
			CMCNewsData: {
				type: 'object',
				properties: {
					total: {
						type: 'integer',
						example: 1250,
						description: 'Total number of news articles',
					},
					data: {
						type: 'array',
						items: {
							$ref: '#/components/schemas/CMCNewsItem',
						},
						description: 'Array of news articles',
					},
				},
			},
			CMCTrending24hData: {
				type: 'object',
				properties: {
					cryptoCurrencyList: {
						type: 'array',
						items: {
							$ref: '#/components/schemas/CMCCryptocurrency',
						},
						description: 'List of trending cryptocurrencies',
					},
					totalCount: {
						type: 'string',
						example: '100',
						description: 'Total count of results',
					},
				},
			},
			CMCUnifiedTrendingItem: {
				type: 'object',
				properties: {
					id: {
						type: 'integer',
						example: 1,
						description: 'Item ID',
					},
					name: {
						type: 'string',
						example: 'Bitcoin',
						description: 'Item name',
					},
					symbol: {
						type: 'string',
						example: 'BTC',
						description: 'Item symbol',
					},
					slug: {
						type: 'string',
						example: 'bitcoin',
						description: 'URL slug',
					},
					rank: {
						type: 'integer',
						example: 1,
						description: 'Current rank',
					},
					is_active: {
						type: 'integer',
						example: 1,
						description: 'Active status',
					},
					first_historical_data: {
						type: 'string',
						format: 'date-time',
						example: '2013-04-28T00:00:00.000Z',
						description: 'First historical data date',
					},
					last_historical_data: {
						type: 'string',
						format: 'date-time',
						example: '2025-10-27T10:00:00.000Z',
						description: 'Last historical data date',
					},
					platform: {
						type: 'object',
						nullable: true,
						description: 'Platform information if applicable',
					},
				},
			},
			CMCUnifiedTrendingData: {
				type: 'object',
				properties: {
					cryptoTopSearchRanks: {
						type: 'array',
						items: {
							$ref: '#/components/schemas/CMCUnifiedTrendingItem',
						},
						description: 'Top searched cryptocurrencies',
					},
					nftTopSearchRanks: {
						type: 'array',
						items: {
							type: 'object',
							description: 'NFT trending data',
						},
						description: 'Top searched NFTs',
					},
					exchangeTopSearchRanks: {
						type: 'array',
						items: {
							type: 'object',
							description: 'Exchange trending data',
						},
						description: 'Top searched exchanges',
					},
					totalCount: {
						type: 'integer',
						example: 100,
						description: 'Total count of trending items',
					},
				},
			},
			// Error Schema
			ApiError: {
				type: 'object',
				properties: {
					error: {
						type: 'string',
						example: 'Internal server error',
					},
					message: {
						type: 'string',
						example: 'Failed to fetch data from external API',
					},
				},
			},
		},
		responses: {
			BadRequest: {
				description: 'Bad Request',
				content: {
					'application/json': {
						schema: {
							$ref: '#/components/schemas/ApiError',
						},
					},
				},
			},
			InternalServerError: {
				description: 'Internal Server Error',
				content: {
					'application/json': {
						schema: {
							$ref: '#/components/schemas/ApiError',
						},
					},
				},
			},
		},
	},
};

const options = {
	definition: swaggerDefinition,
	apis: ['./app/api/**/*.ts'], // Path to the API files
};

export const swaggerSpec = swaggerJSDoc(options);