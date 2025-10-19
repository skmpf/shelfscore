// Product detection and nutritional data types

export type NutriScoreGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface BoundingBox {
  x: number;      // X position as percentage (0-100)
  y: number;      // Y position as percentage (0-100)
  width: number;  // Width as percentage (0-100)
  height: number; // Height as percentage (0-100)
}

export interface DetectedProduct {
  name: string;
  position: BoundingBox;
  nutriScore?: NutriScoreGrade;
  brand?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  annotatedImage?: string; // Base64 or blob URL
  products?: DetectedProduct[];
  error?: string;
}
