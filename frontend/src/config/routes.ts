export const ROUTES = {
  // Public routes
  HOME: '/',
  ABOUT: '/about',
  FEATURES: '/features',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',

  // Authenticated app routes
  DASHBOARD: '/dashboard',
  SCANNER: '/scanner',
  ANALYSIS: '/analysis/:barcode',
  ANALYSIS_BASE: '/analysis',
  INGREDIENTS: '/ingredients',
  COMPARISON: '/comparison',
  ALTERNATIVES: '/alternatives',
  ASSISTANT: '/assistant',
  HISTORY: '/history',
  SAVED: '/saved',
  INSIGHTS: '/insights',
  PROFILE: '/profile',
  SETTINGS: '/settings',

  // Admin routes
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_ML_MONITOR: '/admin/ml-monitor',
} as const;
