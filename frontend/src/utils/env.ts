/**
 * Reads and validates frontend environment variables exposed by Vite.
 */
export function getFrontendEnv(): { apiBaseUrl: string } {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

  try {
    new URL(apiBaseUrl);
  } catch {
    throw new Error(`Invalid VITE_API_BASE_URL: "${apiBaseUrl}"`);
  }

  return { apiBaseUrl };
}
