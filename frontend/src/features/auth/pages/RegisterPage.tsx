import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthField, AuthFormShell } from '../components/AuthFormShell';
import { useAuth } from '../hooks/useAuth';
import {
  extractAuthApiErrors,
  validateRegisterFields,
  type AuthFieldErrors,
  type AuthFieldName,
} from '../utils/authFormValidation';

/**
 * User registration page connected to `POST /api/auth/register`.
 */
export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const redirectTimerRef = useRef<number | null>(null);

  const [name, setName] = useState('');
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

    const validationErrors = validateRegisterFields({ name, email, password });
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const createdUser = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      setSuccessMessage(`Account created for ${createdUser.name}. Redirecting to events...`);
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
      title="Register"
      subtitle="Create a new account to browse and book event tickets."
      submitLabel="Create account"
      submittingLabel="Creating account..."
      isSubmitting={isSubmitting}
      formError={formError}
      successMessage={successMessage}
      footerPrompt="Already have an account?"
      footerLinkLabel="Login"
      footerLinkTo="/login"
      onSubmit={handleSubmit}
    >
      <AuthField
        id="register-name"
        name="name"
        type="text"
        autoComplete="name"
        label="Full Name"
        placeholder="Jane Doe"
        value={name}
        error={fieldErrors.name}
        onChange={(e) => {
          setName(e.target.value);
          clearFieldError('name');
        }}
      />

      <AuthField
        id="register-email"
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
        id="register-password"
        name="password"
        type="password"
        autoComplete="new-password"
        label="Password"
        placeholder="At least 8 characters"
        hint="Must be at least 8 characters long."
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
