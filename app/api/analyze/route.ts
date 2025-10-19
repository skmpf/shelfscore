import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import {
  AnalyzeResponse,
  DetectedProduct,
  AIResponseSchema,
  AnalyzeResponseSchema,
} from "@/lib/types/product";
import { enrichProductsWithNutriScores } from "@/lib/api/openfoodfacts";
import { model } from "@/lib/ai/provider";

function normalizeCoordinate(value: number): number {
  if (value <= 100) {
    return Math.max(0, Math.min(100, value));
  }
  const normalizedValue = value / 10;
  return Math.max(0, Math.min(100, normalizedValue));
}

function deduplicateProducts(products: DetectedProduct[]): DetectedProduct[] {
  const productGroups = new Map<string, DetectedProduct[]>();

  for (const product of products) {
    const key = `${product.name.toLowerCase().trim()}|${
      product.brand?.toLowerCase().trim() || ""
    }`;

    if (!productGroups.has(key)) {
      productGroups.set(key, []);
    }
    productGroups.get(key)!.push(product);
  }

  const deduplicated: DetectedProduct[] = [];

  for (const [, group] of productGroups) {
    if (group.length === 1) {
      deduplicated.push(group[0]);
    } else {
      const bestProduct = selectBestPositionedProduct(group);
      deduplicated.push(bestProduct);
    }
  }

  return deduplicated;
}

function selectBestPositionedProduct(
  products: DetectedProduct[]
): DetectedProduct {
  if (products.length === 1) {
    return products[0];
  }

  let bestProduct = products[0];
  let bestScore = calculatePositionScore(products[0]);

  for (let i = 1; i < products.length; i++) {
    const score = calculatePositionScore(products[i]);
    if (score > bestScore) {
      bestScore = score;
      bestProduct = products[i];
    }
  }

  return bestProduct;
}

function calculatePositionScore(product: DetectedProduct): number {
  const { position, confidence } = product;
  let score = 0;

  // Confidence is the most important factor (40% of score)
  score += confidence * 200;

  const area = position.width * position.height;
  const idealArea = 25;
  const sizeScore = Math.max(0, 100 - Math.abs(area - idealArea) * 2);
  score += sizeScore * 0.3;

  const verticalScore = Math.max(0, 100 - position.y * 1.5);
  score += verticalScore * 0.2;

  const edgeMargin = 5;
  let edgeScore = 100;
  if (position.x < edgeMargin) edgeScore -= (edgeMargin - position.x) * 10;
  if (position.y < edgeMargin) edgeScore -= (edgeMargin - position.y) * 10;
  if (position.x + position.width > 100 - edgeMargin)
    edgeScore -= (position.x + position.width - (100 - edgeMargin)) * 10;
  score += Math.max(0, edgeScore) * 0.1;

  return score;
}

function validateBoundingBoxes(products: DetectedProduct[]): DetectedProduct[] {
  return products.map((product) => {
    const { position } = product;
    let { x, y, width, height } = position;

    x = Math.max(0, Math.min(100, x));
    y = Math.max(0, Math.min(100, y));
    width = Math.max(1, Math.min(100 - x, width));
    height = Math.max(1, Math.min(100 - y, height));

    return {
      ...product,
      position: { x, y, width, height },
    };
  });
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<AnalyzeResponse>> {
  try {
    const formData = await request.formData();
    const image = formData.get("image") as File;

    if (!image) {
      const noImageResponse = AnalyzeResponseSchema.parse({
        success: false,
        error: "No image file provided",
      });
      return NextResponse.json(noImageResponse, { status: 400 });
    }

    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(image.type)) {
      const invalidTypeResponse = AnalyzeResponseSchema.parse({
        success: false,
        error: "Invalid file type. Only JPEG and PNG images are supported",
      });
      return NextResponse.json(invalidTypeResponse, { status: 400 });
    }

    const maxSize = 5 * 1024 * 1024;
    if (image.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          error: "File too large. Maximum size is 5MB",
        },
        { status: 400 }
      );
    }

    const imageBuffer = Buffer.from(await image.arrayBuffer());
    const base64Image = imageBuffer.toString("base64");

    try {
      const { object } = await generateObject({
        model: model,
        schema: AIResponseSchema,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this supermarket shelf image and identify all visible products.

TASK: You are a precise product detection system. Identify every clearly visible packaged product and provide EXACT positioning information.

POSITIONING REQUIREMENTS:
- x,y coordinates = TOP-LEFT corner of product packaging (as percentages of total image width/height)
- width,height = Size of the product packaging (as percentages)
- Be extremely precise - this coordinates determine badge placement
- Create TIGHT bounding boxes that closely follow the product packaging edges
- DO NOT include empty space around products in bounding boxes
- Ensure width + x ≤ 100 and height + y ≤ 100

ACCURACY EXAMPLES:
- If a cereal box occupies the center 20% of image width and 30% of height: x=40, y=35, width=20, height=30
- If a cookie package is in top-left corner covering small area: x=5, y=10, width=8, height=12
- Always measure from the visible packaging edges, not including background

PRODUCT REQUIREMENTS:
1. Product name (be specific: "Kellogg's Corn Flakes" not just "cereal")
2. Brand name if visible on packaging
3. Category - use EXACT category names from: https://world.openfoodfacts.net/categories.json
4. Precise position measurements as described above
5. Confidence level (0-1) based on how clearly you can read the labels

FORMAT for each product:
{
  "name": "exact product name from packaging",
  "brand": "brand name if visible",
  "category": "exact category from https://world.openfoodfacts.net/categories.json",
  "position": {"x": 15.2, "y": 45.8, "width": 8.5, "height": 12.3},
  "confidence": 0.95
}

IMPORTANT: Quality over quantity. Only report products where you can clearly identify both the product and create accurate bounding boxes. Use exact category names from the OpenFoodFacts categories list.`,
              },
              {
                type: "image",
                image: `data:${image.type};base64,${base64Image}`,
              },
            ],
          },
        ],
        temperature: 0.1,
      });

      let detectedProducts: DetectedProduct[] = [];

      try {
        detectedProducts = object.products
          .filter((product: DetectedProduct) => product.confidence >= 0.5)
          .map((product: DetectedProduct) => {
            const normalizedPosition = {
              x: normalizeCoordinate(product.position.x),
              y: normalizeCoordinate(product.position.y),
              width: normalizeCoordinate(product.position.width),
              height: normalizeCoordinate(product.position.height),
            };

            return {
              ...product,
              position: normalizedPosition,
            };
          });
      } catch (processError) {
        console.error("Failed to process AI response:", processError);
        detectedProducts = [];
      }

      detectedProducts = deduplicateProducts(detectedProducts);
      detectedProducts = validateBoundingBoxes(detectedProducts);

      if (detectedProducts.length > 0) {
        try {
          detectedProducts = await enrichProductsWithNutriScores(
            detectedProducts
          );
        } catch (enrichError) {
          console.error(
            "Error enriching products with Nutri-Score data:",
            enrichError
          );
        }
      }

      const response = AnalyzeResponseSchema.parse({
        success: true,
        products: detectedProducts,
        annotatedImage: `data:${image.type};base64,${base64Image}`,
      });

      return NextResponse.json(response);
    } catch (aiError) {
      console.error("Error calling AI API:", aiError);
      const errorResponse = AnalyzeResponseSchema.parse({
        success: false,
        error: "Failed to analyze image with AI model",
      });

      return NextResponse.json(errorResponse, { status: 500 });
    }
  } catch (error) {
    console.error("Error analyzing image:", error);
    const finalErrorResponse = AnalyzeResponseSchema.parse({
      success: false,
      error: "Internal server error during image analysis",
    });

    return NextResponse.json(finalErrorResponse, { status: 500 });
  }
}
