import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { config } from '../../../config/environments';
import { logger } from '../../../utils/logger';

/**
 * Base API client wrapping Axios.
 * All API clients extend this class to get:
 *  - Automatic base URL
 *  - Request/response logging
 *  - Auth token injection
 *  - Consistent error handling
 */
export class BaseApiClient {
  protected readonly http: AxiosInstance;
  private authToken?: string;

  constructor(baseURL?: string) {
    this.http = axios.create({
      baseURL: baseURL ?? config.apiBaseUrl,
      timeout: config.timeouts.api,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    });

    this.attachRequestInterceptor();
    this.attachResponseInterceptor();
  }

  setAuthToken(token: string): void {
    this.authToken = token;
  }

  clearAuthToken(): void {
    this.authToken = undefined;
  }

  private attachRequestInterceptor(): void {
    this.http.interceptors.request.use((req: InternalAxiosRequestConfig) => {
      if (this.authToken) {
        req.headers = req.headers ?? {};
        req.headers['Authorization'] = `Bearer ${this.authToken}`;
      }
      logger.debug(`[API] → ${req.method?.toUpperCase()} ${req.baseURL}${req.url}`);
      return req;
    });
  }

  private attachResponseInterceptor(): void {
    this.http.interceptors.response.use(
      (res: AxiosResponse) => {
        logger.debug(`[API] ← ${res.status} ${res.config.url} (${res.headers['x-response-time'] || '?'}ms)`);
        return res;
      },
      (err) => {
        const status = err.response?.status;
        const url = err.config?.url;
        logger.error(`[API] ✗ ${status} ${url}: ${err.message}`);
        return Promise.reject(err);
      }
    );
  }

  protected async get<T>(path: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.http.get<T>(path, config);
  }

  protected async post<T>(path: string, body?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.http.post<T>(path, body, config);
  }

  protected async put<T>(path: string, body?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.http.put<T>(path, body, config);
  }

  protected async patch<T>(path: string, body?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.http.patch<T>(path, body, config);
  }

  protected async delete<T>(path: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.http.delete<T>(path, config);
  }
}
