// CoinMarketCap service for mobile-like API requests
import axios, { AxiosResponse } from 'axios';
import { APIError, CMCChartData, CMCGlobalMetricsData, CMCHistoricalData, CMCListingsData, CMCMarketPairsCountData, CMCMarketPairsData, CMCNewsData, CMCQuoteLatestDataArray, CMCQuotesData, CMCResponse, CMCTrending24hData, CMCTrendingData, CMCUnifiedTrendingData } from './types';

class CoinMarketCapService {
	private readonly baseUrl = 'https://api.coinmarketcap.com';

	// Generate random request ID (32 chars hex)
	private generateRequestId(): string {
		return Array.from({ length: 32 }, () =>
			Math.floor(Math.random() * 16).toString(16).toUpperCase()
		).join('');
	}

	// Generate random trace ID (32 chars hex)
	private generateTraceId(): string {
		return Array.from({ length: 32 }, () =>
			Math.floor(Math.random() * 16).toString(16).toUpperCase()
		).join('');
	}

	// Generate random IP address
	private generateRandomIp(): string {
		return Array.from({ length: 4 }, () =>
			Math.floor(Math.random() * 256).toString()
		).join('.');
	}

	// Get mobile-like headers
	private getMobileHeaders(): Record<string, string> {
		return {
			'accept': 'application/json',
			'accept-encoding': 'gzip',
			'accept-language': 'en-CA,en-US;q=0.9,en;q=0.8',
			'appversion': '5.1.0',
			'connection': 'keep-alive',
			'host': 'api.coinmarketcap.com',
			'languagecode': 'en',
			'platform': 'iOS',
			'releaseversion': '5.1.0',
			'user-agent': 'CoinMarketCap/61 CFNetwork/1312 Darwin/21.0.0',
			'x-cmc-ip': this.generateRandomIp(),
			'x-request-id': this.generateRequestId(),
			'x-trace-id': this.generateTraceId(),
		};
	}

	// Generic method to make API requests
	async makeRequest<T>(endpoint: string): Promise<CMCResponse<T>> {
		const fullUrl = `${this.baseUrl}${endpoint}`;
		console.log(`[CoinMarketCap Debug] Requesting: ${fullUrl}`);

		try {
			const response: AxiosResponse<CMCResponse<T>> = await axios.get(
				fullUrl,
				{
					headers: this.getMobileHeaders(),
					timeout: 30000, // 30 seconds timeout
				}
			);

			return response.data;
		} catch (error) {
			console.error(`CoinMarketCap API error for ${endpoint}:`, error);

			// If it's an axios error with response, throw the actual API error
			if (axios.isAxiosError(error) && error.response) {
				const apiError: APIError = new Error(`CoinMarketCap API error: ${error.response.status} - ${error.response.statusText}`);
				apiError.status = error.response.status;
				apiError.response = error.response.data;
				throw apiError;
			}

			// Otherwise throw the original error
			throw error;
		}
	}

	// Get global metrics (market data, dominance, etc.) - fallback to CoinGecko
	async getGlobalMetrics(): Promise<CMCResponse<CMCGlobalMetricsData>> {
		return this.makeRequest<CMCGlobalMetricsData>('/data-api/v3.1/m/global-metrics/quotes/latest/simple?convertId=2781&module=market_cap,fear_greed,btc_dominance,altcoin_session,cmc20');
	}

	// Get cryptocurrency listings
	async getCryptocurrencyListings(params: {
		start?: number;
		limit?: number;
		sortBy?: string;
		sortDir?: 'asc' | 'desc';
		cryptocurrencyType?: string;
		tagType?: string;
		audited?: boolean;
	} = {}): Promise<CMCResponse<CMCListingsData>> {
		const queryParams = new URLSearchParams();

		Object.entries(params).forEach(([key, value]) => {
			if (value !== undefined) {
				queryParams.append(key, value.toString());
			}
		});

		const endpoint = `/data-api/v3/cryptocurrency/listing${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
		return this.makeRequest(endpoint);
	}

	// Get trending cryptocurrencies
	async getTrending(params: {
		interval?: string;
		pageNum?: number;
		pageSize?: number;
	} = {}): Promise<CMCResponse<CMCTrendingData>> {
		const queryParams = new URLSearchParams();

		if (params.interval) queryParams.append('interval', params.interval);
		if (params.pageNum) queryParams.append('pageNum', params.pageNum.toString());
		if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());

		const endpoint = `/data-api/v3/unified-trending/listing${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
		return this.makeRequest(endpoint);
	}

	// Get cryptocurrency quotes
	async getCryptocurrencyQuotes(ids: string[] | number[]): Promise<CMCResponse<CMCQuotesData>> {
		const idParam = ids.join(',');
		console.log(`[CoinMarketCap Debug] getCryptocurrencyQuotes called with ids:`, ids, `idParam: ${idParam}`);
		return this.makeRequest(`/data-api/v3/cryptocurrency/quote/latest?id=${idParam}`);
	}

	// Get historical cryptocurrency data
	async getHistorical(params: {
		id: number;
		convertId?: number;
		interval?: string;
		timeStart?: number;
		timeEnd?: number;
	}): Promise<CMCResponse<CMCHistoricalData>> {
		const queryParams = new URLSearchParams();
		queryParams.append('id', params.id.toString());

		if (params.convertId) {
			queryParams.append('convertId', params.convertId.toString());
		}

		if (params.interval) {
			queryParams.append('interval', params.interval);
		}

		if (params.timeStart) {
			queryParams.append('timeStart', params.timeStart.toString());
		}

		if (params.timeEnd) {
			queryParams.append('timeEnd', params.timeEnd.toString());
		}

		return this.makeRequest(`/data-api/v3.3/cryptocurrency/historical?${queryParams.toString()}`);
	}

	// Get cryptocurrency chart data
	async getChart(params: {
		id: number;
		convertId?: string;
		interval?: string;
	}): Promise<CMCResponse<CMCChartData>> {
		const queryParams = new URLSearchParams();
		queryParams.append('id', params.id.toString());

		if (params.convertId) {
			queryParams.append('convertId', params.convertId);
		}

		if (params.interval) {
			queryParams.append('interval', params.interval);
		}

		// Use the correct endpoint from the curl command
		return this.makeRequest(`/data-api/v3.3/cryptocurrency/historical?${queryParams.toString()}`);
	}

	// Get market pairs count for a cryptocurrency
	async getMarketPairsCount(params: {
		id: number;
	}): Promise<CMCResponse<CMCMarketPairsCountData>> {
		const queryParams = new URLSearchParams();
		queryParams.append('id', params.id.toString());

		return this.makeRequest(`/data-api/v3/cryptocurrency/market-pairs/latest/count?${queryParams.toString()}`);
	}

	// Get latest cryptocurrency quotes
	async getQuoteLatest(params: {
		id: string;
		convertId?: string;
	}): Promise<CMCResponse<CMCQuoteLatestDataArray>> {
		const queryParams = new URLSearchParams();
		queryParams.append('id', params.id);

		if (params.convertId) {
			queryParams.append('convertId', params.convertId);
		}

		return this.makeRequest(`/data-api/v3/cryptocurrency/quote/latest?${queryParams.toString()}`);
	}

	// Get market pairs for a cryptocurrency
	async getMarketPairs(params: {
		id: number;
		centerType?: string;
		category?: string;
		start?: number;
		limit?: number;
		convertIds?: string;
	}): Promise<CMCResponse<CMCMarketPairsData>> {
		const queryParams = new URLSearchParams();
		queryParams.append('id', params.id.toString());

		if (params.centerType) {
			queryParams.append('centerType', params.centerType);
		}

		if (params.category) {
			queryParams.append('category', params.category);
		}

		if (params.start !== undefined) {
			queryParams.append('start', params.start.toString());
		}

		if (params.limit !== undefined) {
			queryParams.append('limit', params.limit.toString());
		}

		if (params.convertIds) {
			queryParams.append('convertIds', params.convertIds);
		}

		return this.makeRequest(`/data-api/v3/cryptocurrency/market-pairs/latest?${queryParams.toString()}`);
	}

	// Get news for a cryptocurrency
	async getNewsByCrypto(params: {
		crypto: number;
		page?: number;
		size?: number;
		language?: string;
	}): Promise<CMCResponse<CMCNewsData>> {
		const queryParams = new URLSearchParams();
		queryParams.append('crypto', params.crypto.toString());

		if (params.page !== undefined) {
			queryParams.append('page', params.page.toString());
		}

		if (params.size !== undefined) {
			queryParams.append('size', params.size.toString());
		}

		if (params.language) {
			queryParams.append('language', params.language);
		}

		return this.makeRequest(`/content/v3/news/m/query-by-crypto?${queryParams.toString()}`);
	}

	// Get trending cryptocurrencies by 24h
	async getTrending24h(params: {
		convertIds?: string;
		start?: number;
		limit?: number;
		sortType?: string;
		sortBy?: string;
		rankRange?: string;
		aux?: string;
	}): Promise<CMCResponse<CMCTrending24hData>> {
		const queryParams = new URLSearchParams();

		if (params.convertIds) {
			queryParams.append('convertIds', params.convertIds);
		}

		if (params.start !== undefined) {
			queryParams.append('start', params.start.toString());
		}

		if (params.limit !== undefined) {
			queryParams.append('limit', params.limit.toString());
		}

		if (params.sortType) {
			queryParams.append('sortType', params.sortType);
		}

		if (params.sortBy) {
			queryParams.append('sortBy', params.sortBy);
		}

		if (params.rankRange) {
			queryParams.append('rankRange', params.rankRange);
		}

		if (params.aux) {
			queryParams.append('aux', params.aux);
		}

		return this.makeRequest(`/data-api/v3/cryptocurrency/listing?${queryParams.toString()}`);
	}

	// Get unified trending (all types)
	async getUnifiedTrending(params: {
		interval?: string;
		pageNum?: number;
		pageSize?: number;
	}): Promise<CMCResponse<CMCUnifiedTrendingData>> {
		const queryParams = new URLSearchParams();

		if (params.interval) {
			queryParams.append('interval', params.interval);
		}

		if (params.pageNum !== undefined) {
			queryParams.append('pageNum', params.pageNum.toString());
		}

		if (params.pageSize !== undefined) {
			queryParams.append('pageSize', params.pageSize.toString());
		}

		return this.makeRequest(`/data-api/v3/unified-trending/listing?${queryParams.toString()}`);
	}
}

export const coinMarketCapService = new CoinMarketCapService();