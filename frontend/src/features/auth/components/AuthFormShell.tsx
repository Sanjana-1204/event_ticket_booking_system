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
      <label htmlFor={id} className="block text-sm font-medium text-terminal-text">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`mt-1.5 block w-full rounded-md border bg-terminal-elevated px-3 py-2 text-sm text-terminal-text placeholder:text-terminal-muted focus:outline-none focus:ring-2 ${
          error
            ? 'border-terminal-red focus:border-terminal-red focus:ring-terminal-red/25'
            : 'border-terminal-border focus:border-terminal-blue focus:ring-terminal-blue/25'
        } ${className}`}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="mt-1 text-xs text-terminal-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-xs text-terminal-red" role="alert">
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
    <section className="mx-auto max-w-md rounded-lg border border-terminal-border bg-terminal-surface p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-terminal-text">{title}</h1>
      <p className="mt-1 text-sm text-terminal-muted">{subtitle}</p>

      {formError ? (
        <div
          role="alert"
          className="mt-4 rounded-md border border-terminal-red/40 bg-terminal-red/10 px-3 py-2 text-sm text-terminal-red"
        >
          {formError}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="mt-4 rounded-md border border-terminal-green/40 bg-terminal-green/10 px-3 py-2 text-sm text-terminal-green"
        >
          {successMessage}
        </div>
      ) : null}

      <form noValidate onSubmit={onSubmit} className="mt-5 space-y-4">
        {children}

        <button
          type="submit"
          disabled={isSubmitting || Boolean(successMessage)}
          className="w-full rounded-md bg-terminal-blue px-4 py-2 text-sm font-semibold text-terminal-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-terminal-muted">
        {footerPrompt}{' '}
        <Link to={footerLinkTo} className="font-medium text-terminal-blue hover:underline">
          {footerLinkLabel}
        </Link>
      </p>
    </section>
  );
}
