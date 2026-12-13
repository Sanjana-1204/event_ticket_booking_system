import { useEffect, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { eventsApi } from '../../events/services/eventsApi';
import type { EventItem } from '../../events/types/event.types';
import {
  extractEventApiErrors,
  getInitialCreateFormValues,
  getInitialEditFormValues,
  getUnavailableSeatsCount,
  validateCreateEventForm,
  validateUpdateEventForm,
  type AdminEventFieldErrors,
  type AdminEventFieldName,
  type AdminEventFormValues,
} from '../utils/adminEventValidation';

interface AdminEventFormModalProps {
  mode: 'create' | 'edit';
  event?: EventItem;
  onClose: () => void;
  onSaved: (savedEvent: EventItem, mode: 'create' | 'edit') => void;
}

interface EventFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

function EventFormField({ id, label, error, hint, className = '', ...props }: EventFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={`mt-1 block w-full rounded-md border px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
          error
            ? 'border-red-500 bg-white focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-200'
        } ${className}`}
        {...props}
      />
      {hint && !error ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      {error ? (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Modal form for creating (`POST /api/events`) or editing (`PUT /api/events/:id`) an event.
 */
export function AdminEventFormModal({ mode, event, onClose, onSaved }: AdminEventFormModalProps) {
  const isEdit = mode === 'edit' && Boolean(event);
  const unavailableSeats = isEdit && event ? getUnavailableSeatsCount(event) : 0;

  const [values, setValues] = useState<AdminEventFormValues>(() =>
    isEdit && event ? getInitialEditFormValues(event) : getInitialCreateFormValues(),
  );
  const [fieldErrors, setFieldErrors] = useState<AdminEventFieldErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setValues(isEdit && event ? getInitialEditFormValues(event) : getInitialCreateFormValues());
    setFieldErrors({});
    setFormError('');
    setIsSubmitting(false);
  }, [isEdit, event]);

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

  function updateField(field: AdminEventFieldName, nextValue: string): void {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError('');
    }
  }

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>): Promise<void> {
    formEvent.preventDefault();
    setFormError('');

    if (isEdit && event) {
      const validation = validateUpdateEventForm(values, event);
      if (validation.formError || !validation.payload) {
        setFieldErrors(validation.fieldErrors);
        setFormError(validation.formError ?? '');
        return;
      }

      setFieldErrors({});
      setIsSubmitting(true);

      try {
        const response = await eventsApi.update(event.id, validation.payload);
        onSaved(response.event, 'edit');
      } catch (error) {
        const mapped = extractEventApiErrors(error);
        setFieldErrors(mapped.fieldErrors);
        setFormError(mapped.formError);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const validation = validateCreateEventForm(values);
    if (!validation.payload) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await eventsApi.create(validation.payload);
      onSaved(response.event, 'create');
    } catch (error) {
      const mapped = extractEventApiErrors(error);
      setFieldErrors(mapped.fieldErrors);
      setFormError(mapped.formError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={() => {
        if (!isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-event-form-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-6 shadow-lg"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="admin-event-form-title"
              className="text-xl font-semibold tracking-tight text-slate-900"
            >
              {isEdit ? 'Edit Event' : 'Create Event'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isEdit
                ? 'Update event details. If confirmed bookings exist, the server enforces locked fields.'
                : 'Event code will be generated automatically by the backend.'}
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            Close
          </button>
        </div>

        {unavailableSeats > 0 ? (
          <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {unavailableSeats} {unavailableSeats === 1 ? 'seat is' : 'seats are'} currently
            unavailable. If confirmed bookings exist, venue, date/time, ticket price, and direct
            available-seat edits are blocked by the backend—update Total Seats instead.
          </div>
        ) : null}

        {formError ? (
          <div
            role="alert"
            className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {formError}
          </div>
        ) : null}

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isEdit ? (
            <EventFormField
              id="admin-event-code"
              label="Event Code"
              type="text"
              value={values.eventCode}
              error={fieldErrors.eventCode}
              onChange={(e) => updateField('eventCode', e.target.value)}
            />
          ) : null}

          <EventFormField
            id="admin-event-name"
            label="Event Name"
            type="text"
            placeholder="Summer Jazz Night"
            value={values.name}
            error={fieldErrors.name}
            onChange={(e) => updateField('name', e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <EventFormField
              id="admin-event-venue"
              label="Venue"
              type="text"
              placeholder="Blue Note Hall"
              value={values.venue}
              error={fieldErrors.venue}
              onChange={(e) => updateField('venue', e.target.value)}
            />

            <EventFormField
              id="admin-event-category"
              label="Category"
              type="text"
              placeholder="Music"
              value={values.category}
              error={fieldErrors.category}
              onChange={(e) => updateField('category', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <EventFormField
              id="admin-event-date"
              label="Event Date & Time"
              type="datetime-local"
              value={values.eventDate}
              error={fieldErrors.eventDate}
              onChange={(e) => updateField('eventDate', e.target.value)}
            />

            <EventFormField
              id="admin-event-price"
              label="Ticket Price ($)"
              type="number"
              min="0"
              step="0.01"
              placeholder="49.99"
              value={values.ticketPrice}
              error={fieldErrors.ticketPrice}
              onChange={(e) => updateField('ticketPrice', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <EventFormField
              id="admin-event-total-seats"
              label="Total Seats"
              type="number"
              min="1"
              step="1"
              placeholder="100"
              hint={
                isEdit
                  ? 'Updating Total Seats recalculates Seats Available on the server.'
                  : undefined
              }
              value={values.totalSeats}
              error={fieldErrors.totalSeats}
              onChange={(e) => updateField('totalSeats', e.target.value)}
            />

            <EventFormField
              id="admin-event-seats-available"
              label={isEdit ? 'Seats Available' : 'Seats Available (Optional)'}
              type="number"
              min="0"
              step="1"
              placeholder={isEdit ? '' : 'Defaults to total seats'}
              hint={
                isEdit
                  ? 'Editable when no confirmed bookings exist.'
                  : 'Leave blank to match Total Seats.'
              }
              value={values.seatsAvailable}
              error={fieldErrors.seatsAvailable}
              onChange={(e) => updateField('seatsAvailable', e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? isEdit
                  ? 'Saving...'
                  : 'Creating...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
