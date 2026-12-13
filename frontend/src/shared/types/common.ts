/**
 * Prisma Decimal fields serialize as numeric strings (or numbers after service conversion) in JSON.
 */
export type DecimalValue = string | number;

/**
 * Standard message payload returned by simple mutation endpoints such as event deletion.
 */
export interface MessageResponse {
  message: string;
}

/**
 * Response payload from `GET /api/health`.
 */
export interface HealthResponse {
  status: 'ok';
}
