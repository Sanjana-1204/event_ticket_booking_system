import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { getFrontendEnv } from '../utils/env';
import { normalizeApiError } from './apiError';

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Registers an optional callback invoked whenever an API response returns HTTP 401.
 */
export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

function createApiClient(): AxiosInstance {
  const { apiBaseUrl } = getFrontendEnv();

  const client = axios.create({
    baseURL: apiBaseUrl,
    // Required so the browser sends and stores the backend's HTTP-only `token` cookie.
    withCredentials: true,
    timeout: 15000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      const apiError = normalizeApiError(error);

      if (apiError.isUnauthorized && unauthorizedHandler) {
        unauthorizedHandler();
      }

      return Promise.reject(apiError);
    },
  );

  return client;
}

/**
 * Shared Axios instance preconfigured with the backend base URL, cookie credentials,
 * and normalized error handling.
 */
export const apiClient = createApiClient();

/**
 * Performs a typed HTTP request and unwraps `response.data`.
 */
export async function apiRequest<TResponse>(config: AxiosRequestConfig): Promise<TResponse> {
  const response = await apiClient.request<TResponse>(config);
  return response.data;
}

export function apiGet<TResponse>(url: string, config?: AxiosRequestConfig): Promise<TResponse> {
  return apiRequest<TResponse>({ ...config, method: 'GET', url });
}

export function apiPost<TResponse, TBody = unknown>(
  url: string,
  data?: TBody,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  return apiRequest<TResponse>({ ...config, method: 'POST', url, data });
}

export function apiPut<TResponse, TBody = unknown>(
  url: string,
  data?: TBody,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  return apiRequest<TResponse>({ ...config, method: 'PUT', url, data });
}

export function apiDelete<TResponse>(url: string, config?: AxiosRequestConfig): Promise<TResponse> {
  return apiRequest<TResponse>({ ...config, method: 'DELETE', url });
}
