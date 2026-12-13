import { apiPost } from '../../../shared/services/apiClient';
import type { AuthUserResponse, LoginPayload, RegisterPayload } from '../types/auth.types';

/**
 * Auth API endpoints (`/api/auth/*`).
 * Authentication tokens are managed via HTTP-only `token` cookies.
 */
export const authApi = {
  register(payload: RegisterPayload): Promise<AuthUserResponse> {
    return apiPost<AuthUserResponse, RegisterPayload>('/auth/register', payload);
  },

  login(payload: LoginPayload): Promise<AuthUserResponse> {
    return apiPost<AuthUserResponse, LoginPayload>('/auth/login', payload);
  },
};
