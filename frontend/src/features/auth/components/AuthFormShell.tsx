import type { FormEvent, InputHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

/**
 * Accessible labeled input field for authentication forms.
 */
export function AuthField({ id, label, error, hint, className = '', ...props }: AuthFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
        } ${className}`}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface AuthFormShellProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  submittingLabel: string;
  isSubmitting: boolean;
  formError?: string;
  successMessage?: string;
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkTo: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}

/**
 * Shared card layout, feedback banners, and submit controls for login and registration pages.
 */
export function AuthFormShell({
  title,
  subtitle,
  submitLabel,
  submittingLabel,
  isSubmitting,
  formError,
  successMessage,
  footerPrompt,
  footerLinkLabel,
  footerLinkTo,
  onSubmit,
  children,
}: AuthFormShellProps) {
  return (
    <section className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>

      {formError ? (
        <div
          role="alert"
          className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {formError}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          {successMessage}
        </div>
      ) : null}

      <form noValidate onSubmit={onSubmit} className="mt-5 space-y-4">
        {children}

        <button
          type="submit"
          disabled={isSubmitting || Boolean(successMessage)}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        {footerPrompt}{' '}
        <Link to={footerLinkTo} className="font-medium text-slate-900 hover:underline">
          {footerLinkLabel}
        </Link>
      </p>
    </section>
  );
}
