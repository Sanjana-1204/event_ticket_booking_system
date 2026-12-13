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
  'mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200';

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
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs"
      aria-label="Search and filter events"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="block text-xs font-medium text-slate-700">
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
          <label htmlFor="filter-venue" className="block text-xs font-medium text-slate-700">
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
          <label htmlFor="filter-category" className="block text-xs font-medium text-slate-700">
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
            <label htmlFor="filter-min-price" className="block text-xs font-medium text-slate-700">
              Min Price ($)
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
            <label htmlFor="filter-max-price" className="block text-xs font-medium text-slate-700">
              Max Price ($)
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
          <label htmlFor="filter-start-date" className="block text-xs font-medium text-slate-700">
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
          <label htmlFor="filter-end-date" className="block text-xs font-medium text-slate-700">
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
            className="rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Searching...' : 'Apply Filters'}
          </button>

          {canClear ? (
            <button
              type="button"
              disabled={isLoading}
              onClick={onClear}
              className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {validationError ? (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600">
          {validationError}
        </p>
      ) : null}
    </form>
  );
}
