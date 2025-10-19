import { z } from "zod";

// Product detection and nutritional data types

export const NutriScoreGradeSchema = z.enum(["A", "B", "C", "D", "E"]);
export type NutriScoreGrade = z.infer<typeof NutriScoreGradeSchema>;

export const BoundingBoxSchema = z.object({
  x: z.number().min(0), // X position (can be pixel or percentage)
  y: z.number().min(0), // Y position (can be pixel or percentage)
  width: z.number().min(0), // Width (can be pixel or percentage)
  height: z.number().min(0), // Height (can be pixel or percentage)
});

export type BoundingBox = z.infer<typeof BoundingBoxSchema>;

export const DetectedProductSchema = z.object({
  name: z.string().min(1),
  position: BoundingBoxSchema,
  nutriScore: NutriScoreGradeSchema.optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  confidence: z.number().min(0).max(1),
});

export type DetectedProduct = z.infer<typeof DetectedProductSchema>;

// AI Response Schema for validation
export const AIResponseSchema = z.object({
  products: z.array(DetectedProductSchema),
});

export type AIResponse = z.infer<typeof AIResponseSchema>;

export const AnalyzeResponseSchema = z.object({
  success: z.boolean(),
  annotatedImage: z.string().optional(), // Base64 or blob URL
  products: z.array(DetectedProductSchema).optional(),
  error: z.string().optional(),
});

export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;
