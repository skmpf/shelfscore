// Nutri-Score color mappings based on PRD specifications

import { NutriScoreGrade } from '@/lib/types/product';

export const NUTRISCORE_COLORS: Record<NutriScoreGrade, string> = {
  A: '#038141', // Green
  B: '#85BB2F', // Light Green
  C: '#FECB02', // Yellow
  D: '#EE8100', // Orange
  E: '#E63E11', // Red
};

export const NUTRISCORE_LABELS: Record<NutriScoreGrade, string> = {
  A: 'Excellent nutritional quality',
  B: 'Good nutritional quality',
  C: 'Average nutritional quality',
  D: 'Poor nutritional quality',
  E: 'Bad nutritional quality',
};
