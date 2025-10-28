
export interface CMCResponse<T> {
	data: T;
	status: {
		timestamp: string;
		error_code: string;
		error_message: string;
		elapsed: string;
		credit_count: number;
	};
}

export interface APIError extends Error {
	status?: number;
	response?: unknown;
}

export interface CMCHistoricalQuote {
	name: string;
	open: number;
	high: number;
	low: number;
	close: number;
	volume: number;
	marketCap: number;
	circulatingSupply: number;
	timestamp: string;
}

export interface CMCHistoricalDataPoint {
	timeOpen: string;
	timeClose: string;
	timeHigh: string;
	timeLow: string;
	quote: CMCHistoricalQuote;
}

export interface CMCHistoricalData {
	id: number;
	name: string;
	symbol: string;
	timeEnd: string;
	quotes: CMCHistoricalDataPoint[];
}

export interface CMCChartData {
	points: Record<string, [number, number]>; // timestamp -> [price, volume]
}

export interface CMCMarketPairsCountData {
	count: number;
}

export interface CMCQuoteLatestData {
	[key: string]: {
		id: number;
		name: string;
		symbol: string;
		slug: string;
		is_active: number;
		is_fiat: number;
		circulating_supply: number;
		total_supply: number;
		max_supply: number;
		date_added: string;
		num_market_pairs: number;
		cmc_rank: number;
		last_updated: string;
		tags: string[];
		platform: Record<string, unknown> | null;
		quote: Record<string, {
			price: number;
			volume_24h: number;
			volume_change_24h: number;
			percent_change_1h: number;
			percent_change_24h: number;
			percent_change_7d: number;
			percent_change_30d: number;
			percent_change_60d: number;
			percent_change_90d: number;
			market_cap: number;
			market_cap_dominance: number;
			fully_diluted_market_cap: number;
			last_updated: string;
		}>;
	};
}

export interface CMCQuoteItem {
	id: number;
	name: string;
	symbol: string;
	slug: string;
	lastUpdatedTime: string;
	quotes: Array<{
		name: string;
		price: number;
		percentChange1h: number;
		percentChange24h: number;
		percentChange7d: number;
		percentChange30d: number;
		percentChange60d: number;
		percentChange90d: number;
		percentChangeYtd: number;
		marketCap: number;
		volume24h: number;
		lastUpdatedTime: string;
		fullyDilutedMarketCap: number;
		marketCapByTotalSupply: number;
	}>;
	dateAdded: string;
	totalSupply: number;
	circulatingSupply: number;
	marketCapPercentChange: number;
	percentChange1y: number;
	percentChange3y: number;
	percentChangeAll: number;
	rank?: number;
	maxSupply?: number;
	selfReportedCirculatingSupply: number;
}

export type CMCQuoteLatestDataArray = CMCQuoteItem[];

export interface CMCMarketPair {
	baseSymbol: string;
	baseId: number;
	quoteSymbol: string;
	quoteId: number;
	priceQuote: number;
	priceBase: number;
	exchangeId: number;
	exchangeName: string;
	exchangeSlug: string;
	volumeUsd24h: number;
	percentExchangeVolume: number;
	tradesCount24h: number;
	updated: number;
}

export interface CMCMarketPairsData {
	id: number;
	name: string;
	symbol: string;
	numMarketPairs: number;
	marketPairs: CMCMarketPair[];
	sort: string;
	direction: string;
	sponsoredExchange: Array<{
		eventId: number;
		customName: string;
		customLogo: string;
		subInfos: Array<{
			url: string;
			showMsg: string;
			supportCountries: string[];
			excludeCountries: string[];
			customOptions: string;
		}>;
		customOptions: string;
	}>;
}

export interface CMCNewsItem {
	title: string;
	description: string;
	url: string;
	source: string;
	date: string;
	tags: string[];
	relatedCoins: number[];
}

export interface CMCNewsData {
	tldr: {
		cryptoName: string;
		content: string;
		timestamp: string;
		language: string;
	};
	news: Array<{
		cover: string;
		assets: Array<{
			name: string;
			coinId: number;
		}>;
		meta: {
			title: string;
			sourceName: string;
			language: string;
			type: string;
			sourceUrl: string;
			id: string;
			timestamp: string;
		};
		type: string;
	}>;
}

export interface CMCTrending24hData {
	cryptoCurrencyList: CMCCryptocurrency[];
	totalCount: string;
}

export interface CMCUnifiedTrendingItem {
	id: number;
	name: string;
	symbol: string;
	slug: string;
	rank: number;
	is_active: number;
	first_historical_data: string;
	last_historical_data: string;
	platform: Record<string, unknown> | null;
}

export interface CMCUnifiedTrendingData {
	list: Array<{
		type: string;
		cryptoId: number;
		slug: string;
		tokenSymbol: string;
		tokenName: string;
		priceUsd: string;
		volume24h: string;
		pricePercentageChange24h: string;
		pricePercentageChange1h: string;
		pricePercentageChange7d: string;
		pricePercentageChange30d: string;
		marketCap: string;
		selfReportedMarketCap: string;
		age: string;
		lastUpdate: string;
		listingRank: number;
	}>;
	totalCount: string;
}

export interface CMCCryptocurrency {
	id: number;
	name: string;
	symbol: string;
	slug: string;
	rank: number;
	displayTV: number;
	manualSetTV: number;
	tvCoinSymbol: string | null;
	totalSupply: number | null;
	maxSupply: number | null;
	marketPairCount: number;
	circulatingSupply: number;
	selfReportedCirculatingSupply: number | null;
	selfReportedMarketCap: number | null;
	tvl: number | null;
	lastUpdated: string;
	dateAdded: string;
	quotes: Record<string, {
		price: number;
		volume24h: number;
		volumeChange24h: number;
		percentChange1h: number;
		percentChange24h: number;
		percentChange7d: number;
		percentChange30d: number;
		percentChange60d: number;
		percentChange90d: number;
		marketCap: number;
		marketCapDominance: number;
		fullyDilutedMarketCap: number;
		tvl: number | null;
		lastUpdated: string;
	}>;
}

export interface CMCListingsData {
	cryptoCurrencyList: CMCCryptocurrency[];
	totalCount: number;
}

export interface CMCTrendingData {
	list: Array<{
		type: string;
		cryptoId: number;
		slug: string;
		tokenSymbol: string;
		tokenName: string;
		priceUsd: string;
		volume24h: string;
		pricePercentageChange24h: string;
		pricePercentageChange1h: string;
		pricePercentageChange7d: string;
		pricePercentageChange30d: string;
		marketCap: string;
		selfReportedMarketCap: string;
		age: string;
		lastUpdate: string;
		listingRank: number;
	}>;
	totalCount: string;
}

export interface CMCQuotesData {
	[key: string]: CMCCryptocurrency;
}

export interface CMCGlobalMetricsData {
	btcDominance: number;
	ethDominance: number;
	activeCryptoCurrencies: number;
	totalCryptoCurrencies: number;
	activeMarketPairs: number;
	activeExchanges: number;
	totalExchanges: number;
	ethDominanceYesterday: number;
	btcDominanceYesterday: number;
	ethDominance24hPercentageChange: number;
	btcDominance24hPercentageChange: number;
	defiVolume24h: number;
	defiVolume24hReported: number;
	defiMarketCap: number;
	defi24hPercentageChange: number;
	stablecoinVolume24h: number;
	stablecoinVolume24hReported: number;
	stablecoinMarketCap: number;
	stablecoin24hPercentageChange: number;
	derivativesVolume24h: number;
	derivativesVolume24hReported: number;
	derivatives24hPercentageChange: number;
	quotes: Array<{
		cryptoId: number;
		last_updated: string;
		totalMarketCap: number;
		totalVolume24H: number;
		totalVolume24HReported: number;
		altcoinVolume24H: number;
		altcoinVolume24HReported: number;
		altcoinMarketCap: number;
		defiVolume24H: number;
		defiVolume24HReported: number;
		defi24HPercentageChange: number;
		defiMarketCap: number;
		stablecoinVolume24H: number;
		stablecoinVolume24HReported: number;
		stablecoin24HPercentageChange: number;
		stablecoinMarketCap: number;
		derivativesVolume24H: number;
		derivativesVolume24HReported: number;
		derivatives24HPercentageChange: number;
		totalMarketCapYesterday: number;
		totalVolume24HYesterday: number;
		totalMarketCapYesterdayPercentageChange: number;
		totalVolume24HYesterdayPercentageChange: number;
	}>;
	etherscanGas: {
		lastBlock: string;
		slowPrice: string;
		slowPriceDecimal: number;
		slowConfirmationTime: string;
		standardPrice: string;
		standardPriceDecimal: number;
		standardConfirmationTime: string;
		fastPrice: string;
		fastPriceDecimal: number;
		fastConfirmationTime: string;
	};
	totalCryptoDexCurrencies: number;
	past24hIncrementalCryptoNumber: number;
	past7dIncrementalCryptoNumber: number;
	past30dIncrementalCryptoNumber: number;
	todayChangePercent: number;
	trackedYearlyNumber: {
		maxIncrementalNumber: number;
		minIncrementalNumber: number;
		maxIncrementalDate: number;
		minIncrementalDate: number;
	};
}