import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthField, AuthFormShell } from '../components/AuthFormShell';
import { useAuth } from '../hooks/useAuth';
import {
  extractAuthApiErrors,
  validateLoginFields,
  type AuthFieldErrors,
  type AuthFieldName,
} from '../utils/authFormValidation';

/**
 * User sign-in page connected to `POST /api/auth/login`.
 */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const redirectTimerRef = useRef<number | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  function clearFieldError(field: AuthFieldName): void {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError('');
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError('');
    setSuccessMessage('');

    const validationErrors = validateLoginFields({ email, password });
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const signedInUser = await login({
        email: email.trim().toLowerCase(),
        password,
      });

      setSuccessMessage(`Welcome back, ${signedInUser.name}. Redirecting to events...`);
      redirectTimerRef.current = window.setTimeout(() => {
        navigate('/events', { replace: true });
      }, 600);
    } catch (error) {
      const mapped = extractAuthApiErrors(error);
      setFieldErrors(mapped.fieldErrors);
      setFormError(mapped.formError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthFormShell
      title="Login"
      subtitle="Sign in with your account email and password."
      submitLabel="Sign in"
      submittingLabel="Signing in..."
      isSubmitting={isSubmitting}
      formError={formError}
      successMessage={successMessage}
      footerPrompt="Don't have an account?"
      footerLinkLabel="Register"
      footerLinkTo="/register"
      onSubmit={handleSubmit}
    >
      <AuthField
        id="login-email"
        name="email"
        type="email"
        autoComplete="email"
        label="Email"
        placeholder="you@example.com"
        value={email}
        error={fieldErrors.email}
        onChange={(e) => {
          setEmail(e.target.value);
          clearFieldError('email');
        }}
      />

      <AuthField
        id="login-password"
        name="password"
        type="password"
        autoComplete="current-password"
        label="Password"
        placeholder="Enter your password"
        value={password}
        error={fieldErrors.password}
        onChange={(e) => {
          setPassword(e.target.value);
          clearFieldError('password');
        }}
      />
    </AuthFormShell>
  );
}
