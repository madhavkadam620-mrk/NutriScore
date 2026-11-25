export type UserRole = 'consumer' | 'researcher' | 'user' | 'admin';

export interface HealthProfile {
  dietary_flags?: string[];
  allergens?: string[];
  chronic_conditions?: string[];
}

export interface UserPreferences {
  theme?: 'light' | 'dark';
  measurement_system?: 'metric' | 'imperial';
  email_notifications?: boolean;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  health_profile?: HealthProfile;
  preferences?: UserPreferences;
  is_verified?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  last_login?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: UserRole | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}
