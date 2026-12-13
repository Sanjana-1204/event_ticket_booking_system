import { useEffect, useState, type FormEvent } from 'react';
import { isApiError } from '../../../shared/services/apiError';
import { eventsApi } from '../../events/services/eventsApi';
import type { EventItem } from '../../events/types/event.types';
import { validateAddSeatsInput } from '../utils/adminEventValidation';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onUpdated: (updatedEvent: EventItem) => void;
}

/**
 * Modal for adding capacity to an upcoming event via `POST /api/events/:id/add-seats`.
 */
export function AddSeatsModal({ event, onClose, onUpdated }: AddSeatsModalProps) {
  const [seatsInput, setSeatsInput] = useState('10');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSeatsInput('10');
    setError('');
    setIsSubmitting(false);
  }, [event.id]);

  useEffect(() => {
    function handleKeyDown(keyboardEvent: KeyboardEvent): void {
      if (keyboardEvent.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onClose]);

  const parsedPreview = Number(seatsInput);
  const validPreviewCount =
    seatsInput.trim() !== '' && Number.isInteger(parsedPreview) && parsedPreview > 0
      ? parsedPreview
      : 0;

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>): Promise<void> {
    formEvent.preventDefault();
    const validation = validateAddSeatsInput(seatsInput, event);

    if (validation.error || validation.seats === undefined) {
      setError(validation.error ?? 'Invalid seat count');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const response = await eventsApi.addSeats(event.id, { seats: validation.seats });
      onUpdated(response.event);
    } catch (err) {
      if (isApiError(err)) {
        setError(err.errors?.[0]?.message ?? err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to add seats');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={() => {
        if (!isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-seats-title"
        className="w-full max-w-md rounded-lg border border-terminal-border bg-terminal-surface p-6 shadow-2xl"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-seats-title" className="text-lg font-semibold text-terminal-text">
              Add Seats
            </h2>
            <p className="mt-1 text-sm text-terminal-muted">
              {event.name} ({event.eventCode})
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-md border border-terminal-border bg-terminal-elevated px-2.5 py-1 text-sm font-medium text-terminal-text hover:bg-terminal-bg disabled:opacity-50"
          >
            Close
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-terminal-border bg-terminal-bg p-3 text-sm">
          <div>
            <dt className="text-xs text-terminal-muted">Current Total Seats</dt>
            <dd className="font-semibold text-terminal-text">
              {event.totalSeats}
              {validPreviewCount > 0 ? (
                <span className="text-terminal-green">
                  {' '}
                  → {event.totalSeats + validPreviewCount}
                </span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-terminal-muted">Current Available</dt>
            <dd className="font-semibold text-terminal-text">
              {event.seatsAvailable}
              {validPreviewCount > 0 ? (
                <span className="text-terminal-green">
                  {' '}
                  → {event.seatsAvailable + validPreviewCount}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-md border border-terminal-red/40 bg-terminal-red/10 px-3 py-2 text-sm text-terminal-red"
          >
            {error}
          </div>
        ) : null}

        <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="add-seats-input"
              className="block text-sm font-medium text-terminal-text"
            >
              Additional Seats
            </label>
            <input
              id="add-seats-input"
              type="number"
              min="1"
              step="1"
              value={seatsInput}
              onChange={(e) => {
                setSeatsInput(e.target.value);
                if (error) {
                  setError('');
                }
              }}
              className="mt-1 block w-full rounded-md border border-terminal-border bg-terminal-elevated px-3 py-1.5 text-sm text-terminal-text focus:border-terminal-blue focus:outline-none focus:ring-2 focus:ring-terminal-blue/25"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-md border border-terminal-border bg-terminal-elevated px-4 py-2 text-sm font-medium text-terminal-text hover:bg-terminal-bg disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-terminal-purple px-4 py-2 text-sm font-semibold text-terminal-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
