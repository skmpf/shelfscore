import { DetectedProduct } from "@/lib/types/product";
import { NUTRISCORE_COLORS } from "@/lib/constants/nutriscore";

export function annotateImageClientSide(
  imageUrl: string,
  products: DetectedProduct[]
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0);

        for (const product of products) {
          if (product.nutriScore) {
            drawNutriScoreBadge(ctx, product, img.width, img.height);
          }
        }

        const annotatedImageUrl = canvas.toDataURL("image/png");
        resolve(annotatedImageUrl);
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    img.src = imageUrl;
  });
}

function drawNutriScoreBadge(
  ctx: CanvasRenderingContext2D,
  product: DetectedProduct,
  imageWidth: number,
  imageHeight: number
): void {
  const { position, nutriScore } = product;

  if (!nutriScore) {
    return;
  }

  const color = NUTRISCORE_COLORS[nutriScore];

  const x = (position.x / 100) * imageWidth;
  const y = (position.y / 100) * imageHeight;
  const width = (position.width / 100) * imageWidth;
  const height = (position.height / 100) * imageHeight;

  const badgeSize = Math.max(Math.min(imageWidth, imageHeight) * 0.04, 40);

  const badgeX = x + (width - badgeSize) / 2;
  const badgeY = y + (height - badgeSize) / 2;

  ctx.save();

  ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = color;
  roundRect(ctx, badgeX, badgeY, badgeSize, badgeSize, badgeSize * 0.2);
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = "white";
  ctx.lineWidth = badgeSize * 0.05;
  roundRect(ctx, badgeX, badgeY, badgeSize, badgeSize, badgeSize * 0.2);
  ctx.stroke();

  ctx.fillStyle = "white";
  ctx.font = `bold ${badgeSize * 0.6}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(nutriScore, badgeX + badgeSize / 2, badgeY + badgeSize / 2);

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function createNutriScoreLegendClientSide(): string {
  const canvasWidth = 400;
  const canvasHeight = 300;
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  ctx.fillStyle = "#333";
  ctx.font = "bold 20px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Nutri-Score Legend", canvasWidth / 2, 30);

  const grades: Array<keyof typeof NUTRISCORE_COLORS> = [
    "A",
    "B",
    "C",
    "D",
    "E",
  ];
  const badgeSize = 40;
  const startX = 50;
  const startY = 70;
  const spacing = 70;

  grades.forEach((grade, index) => {
    const x = startX + index * spacing;
    const y = startY;

    ctx.fillStyle = NUTRISCORE_COLORS[grade];
    roundRect(ctx, x, y, badgeSize, badgeSize, badgeSize * 0.2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = `bold ${badgeSize * 0.6}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(grade, x + badgeSize / 2, y + badgeSize / 2);

    ctx.fillStyle = "#666";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    const labels = {
      A: "Excellent",
      B: "Good",
      C: "Average",
      D: "Poor",
      E: "Bad",
    };
    ctx.fillText(labels[grade], x + badgeSize / 2, y + badgeSize + 20);
  });

  return canvas.toDataURL("image/png");
}
