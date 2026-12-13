import axios from 'axios';

/**
 * Field-level validation error returned by the backend Zod error handler.
 */
export interface ApiValidationError {
  field: string;
  message: string;
}

/**
 * Error response body shape produced by `backend/src/middleware/errorHandler.ts`.
 */
export interface ApiErrorResponseBody {
  message?: string;
  errors?: ApiValidationError[];
}

/**
 * Normalized API error thrown by the centralized HTTP client.
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly errors?: ApiValidationError[];
  public readonly isNetworkError: boolean;

  constructor(options: {
    status: number;
    message: string;
    errors?: ApiValidationError[];
    isNetworkError?: boolean;
    cause?: unknown;
  }) {
    super(options.message, { cause: options.cause });
    this.name = 'ApiError';
    this.status = options.status;
    this.errors = options.errors;
    this.isNetworkError = options.isNetworkError ?? false;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }
}

/**
 * Type guard for `ApiError`.
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

function isErrorResponseBody(data: unknown): data is ApiErrorResponseBody {
  return typeof data === 'object' && data !== null;
}

/**
 * Converts Axios, network, or unexpected errors into a consistent `ApiError`.
 */
export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;

    if (!error.response) {
      const message =
        error.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : 'Unable to reach the server. Please check your connection.';

      return new ApiError({
        status: 0,
        message,
        isNetworkError: true,
        cause: error,
      });
    }

    const body = isErrorResponseBody(data) ? data : undefined;
    const message =
      typeof body?.message === 'string' && body.message.trim().length > 0
        ? body.message
        : `Request failed with status ${status}`;

    const errors = Array.isArray(body?.errors) ? body.errors : undefined;

    return new ApiError({
      status,
      message,
      errors,
      isNetworkError: false,
      cause: error,
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      status: 0,
      message: error.message || 'An unexpected error occurred',
      cause: error,
    });
  }

  return new ApiError({
    status: 0,
    message: 'An unexpected error occurred',
    cause: error,
  });
}
