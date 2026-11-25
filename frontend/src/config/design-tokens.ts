export const DESIGN_TOKENS = {
  colors: {
    primary: {
      deep: '#14532d',
      base: '#16a34a',
      accent: '#dcfce7',
      hover: '#15803d',
    },
    surface: {
      canvas: '#fbfbf9',
      card: '#ffffff',
      subtle: '#f4f5f1',
      border: '#e5e7eb',
    },
    text: {
      primary: '#0f172a',
      secondary: '#475569',
      muted: '#64748b',
    },
    nutriscore: {
      A: { bg: '#15803d', text: '#ffffff', label: 'Very High Nutritional Quality' },
      B: { bg: '#65a30d', text: '#ffffff', label: 'Good Nutritional Quality' },
      C: { bg: '#eab308', text: '#ffffff', label: 'Moderate Nutritional Quality' },
      D: { bg: '#ea580c', text: '#ffffff', label: 'Poor Nutritional Quality' },
      E: { bg: '#dc2626', text: '#ffffff', label: 'Unfavorable Nutritional Quality' },
    },
    status: {
      success: '#16a34a',
      warning: '#f59e0b',
      error: '#dc2626',
      info: '#0284c7',
    },
  },
  typography: {
    fontFamily: 'Inter, -apple-system, sans-serif',
  },
  elevation: {
    soft: 'shadow-soft',
    card: 'shadow-card',
    elevated: 'shadow-elevated',
  },
} as const;

export type NutriScoreGrade = 'A' | 'B' | 'C' | 'D' | 'E';
