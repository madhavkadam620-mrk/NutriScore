import { api, setMemoryAccessToken } from './api.service';
import { User, UserRole } from '../types/auth.types';

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  role?: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ProfileUpdatePayload {
  full_name?: string;
  health_profile?: {
    dietary_flags?: string[];
    allergens?: string[];
    chronic_conditions?: string[];
  };
  preferences?: {
    theme?: string;
    measurement_system?: string;
    email_notifications?: boolean;
  };
}

let pendingRefresh: Promise<AuthResponse> | null = null;
export const authService = {
  async register(payload: RegisterPayload) {
    const res = await api.post('/auth/register', payload);
    return res.data;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', payload);
    setMemoryAccessToken(res.data.access_token);
    return res.data;
  },

  async refresh(): Promise<AuthResponse> {
    if (!pendingRefresh) pendingRefresh = api.post<AuthResponse>('/auth/refresh').then(res => {
      setMemoryAccessToken(res.data.access_token); return res.data;
    }).finally(() => { pendingRefresh = null; });
    return pendingRefresh;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      setMemoryAccessToken(null);
    }
  },

  async verifyEmail(token: string) {
    const res = await api.post('/auth/verify-email', { token });
    return res.data;
  },

  async forgotPassword(email: string) {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(token: string, new_password: string) {
    const res = await api.post('/auth/reset-password', { token, new_password });
    return res.data;
  },

  async getProfile(): Promise<User> {
    const res = await api.get<User>('/users/me');
    return res.data;
  },

  async updateProfile(payload: ProfileUpdatePayload): Promise<User> {
    const res = await api.patch<User>('/users/me', payload);
    return res.data;
  },

  async changePassword(current_password: string, new_password: string) {
    const res = await api.post('/users/me/change-password', {
      current_password,
      new_password,
    });
    return res.data;
  },
};
