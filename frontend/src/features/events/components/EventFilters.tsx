import type { FormEvent } from 'react';
import { hasActiveFilters, type EventFilterValues } from '../utils/eventUtils';

interface EventFiltersProps {
  filters: EventFilterValues;
  validationError: string;
  isLoading: boolean;
  isSearchActive: boolean;
  onFilterChange: (field: keyof EventFilterValues, value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}

const inputClassName =
  'mt-1 block w-full rounded-md border border-terminal-border bg-terminal-elevated px-3 py-1.5 text-sm text-terminal-text placeholder:text-terminal-muted focus:border-terminal-blue focus:outline-none focus:ring-2 focus:ring-terminal-blue/25';

/**
 * Search and filter bar for `/events` mapped to `GET /api/events/search`.
 */
export function EventFilters({
  filters,
  validationError,
  isLoading,
  isSearchActive,
  onFilterChange,
  onSubmit,
  onClear,
}: EventFiltersProps) {
  const canClear = isSearchActive || hasActiveFilters(filters);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      noValidate
      onSubmit={handleFormSubmit}
      className="rounded-lg border border-terminal-border bg-terminal-surface p-4"
      aria-label="Search and filter events"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="block text-xs font-medium text-terminal-muted">
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            placeholder="Search by name..."
            value={filters.name}
            onChange={(e) => onFilterChange('name', e.target.value)}
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className="block text-xs font-medium text-terminal-muted">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            placeholder="Search by venue..."
            value={filters.venue}
            onChange={(e) => onFilterChange('venue', e.target.value)}
            className={inputClassName}
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-medium text-terminal-muted"
          >
            Category
          </label>
          <input
            id="filter-category"
            type="text"
            placeholder="e.g. Music, Tech..."
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-xs font-medium text-terminal-muted"
            >
              Min Price (₹)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => onFilterChange('minPrice', e.target.value)}
              className={inputClassName}
            />
          </div>

          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-xs font-medium text-terminal-muted"
            >
              Max Price (₹)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Any"
              value={filters.maxPrice}
              onChange={(e) => onFilterChange('maxPrice', e.target.value)}
              className={inputClassName}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-start-date"
            className="block text-xs font-medium text-terminal-muted"
          >
            From Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => onFilterChange('startDate', e.target.value)}
            className={inputClassName}
          />
        </div>

        <div>
          <label
            htmlFor="filter-end-date"
            className="block text-xs font-medium text-terminal-muted"
          >
            To Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => onFilterChange('endDate', e.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-terminal-blue px-4 py-1.5 text-sm font-semibold text-terminal-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Searching...' : 'Apply Filters'}
          </button>

          {canClear ? (
            <button
              type="button"
              disabled={isLoading}
              onClick={onClear}
              className="rounded-md border border-terminal-border bg-terminal-elevated px-4 py-1.5 text-sm font-medium text-terminal-text transition-colors hover:bg-terminal-bg disabled:cursor-not-allowed disabled:opacity-60"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {validationError ? (
        <p role="alert" className="mt-3 text-xs font-medium text-terminal-red">
          {validationError}
        </p>
      ) : null}
    </form>
  );
}
