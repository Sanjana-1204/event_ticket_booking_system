import { isApiError } from '../../../shared/services/apiError';

export type AuthFieldName = 'name' | 'email' | 'password';
export type AuthFieldErrors = Partial<Record<AuthFieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email is required';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Email must be a valid email address';
  }
  return undefined;
}

export function validateLoginFields(values: { email: string; password: string }): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const emailError = validateEmail(values.email);

  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = 'Password is required';
  }

  return errors;
}

export function validateRegisterFields(values: {
  name: string;
  email: string;
  password: string;
}): AuthFieldErrors {
  const errors: AuthFieldErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Name cannot be empty';
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long';
  }

  return errors;
}

/**
 * Extracts field-level validation errors and a fallback form-level message from an API error.
 */
export function extractAuthApiErrors(error: unknown): {
  formError: string;
  fieldErrors: AuthFieldErrors;
} {
  if (!isApiError(error)) {
    return {
      formError: error instanceof Error ? error.message : 'An unexpected error occurred',
      fieldErrors: {},
    };
  }

  const fieldErrors: AuthFieldErrors = {};

  if (error.errors) {
    for (const issue of error.errors) {
      if (issue.field === 'name' || issue.field === 'email' || issue.field === 'password') {
        fieldErrors[issue.field] = issue.message;
      }
    }
  }

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  return {
    formError: hasFieldErrors ? '' : error.message,
    fieldErrors,
  };
}
