import type { DecimalValue } from '../types/common';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/**
 * Formats a numeric or decimal-string ticket price into a currency display string.
 */
export function formatCurrency(value: DecimalValue): string {
  const numeric = typeof value === 'number' ? value : Number(value);

  if (!Number.isFinite(numeric)) {
    return String(value);
  }

  return currencyFormatter.format(numeric);
}

/**
 * Formats an ISO timestamp string into a localized date and time display string.
 */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  return dateTimeFormatter.format(date);
}
