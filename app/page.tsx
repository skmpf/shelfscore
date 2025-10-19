"use client";

import { useState } from "react";
import Image from "next/image";
import { DetectedProduct } from "@/lib/types/product";
import { annotateImageClientSide } from "@/lib/canvas/client-side-annotation";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [annotatedImageUrl, setAnnotatedImageUrl] = useState<string | null>(
    null
  );
  const [products, setProducts] = useState<DetectedProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a JPEG or PNG image");
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    // Clear any previous errors and set the file
    setError(null);
    setSelectedFile(file);
    setProducts([]);
    setAnnotatedImageUrl(null);

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // Auto-analyze the image
    await analyzeImage(file, url);
  };

  const analyzeImage = async (file: File, url: string) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Analysis failed");
      }

      if (result.success && result.products) {
        setProducts(result.products);

        // Annotate image client-side if we have products with Nutri-Scores
        const productsWithScores = result.products.filter(
          (p: DetectedProduct) => p.nutriScore
        );

        if (productsWithScores.length > 0) {
          try {
            const annotatedUrl = await annotateImageClientSide(
              url,
              result.products
            );
            setAnnotatedImageUrl(annotatedUrl);
          } catch (annotationError) {
            console.error("Failed to annotate image:", annotationError);
            setAnnotatedImageUrl(result.annotatedImage);
          }
        } else {
          setAnnotatedImageUrl(result.annotatedImage);
        }
      } else {
        throw new Error(result.error || "No products detected");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred during analysis"
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen p-8 flex flex-col items-center justify-center">
      <main className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-center mb-2">Shelf Score</h1>
        <p className="text-center text-foreground/60 mb-8">
          Upload a photo of a supermarket or pantry shelf to automatically
          analyze nutritional scores
        </p>

        <div className="border-2 border-dashed border-foreground/20 rounded-lg p-8 text-center">
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleFileChange}
            className="hidden"
            id="file-input"
          />
          <label
            htmlFor="file-input"
            className="cursor-pointer inline-block bg-foreground text-background px-6 py-3 rounded-lg font-medium hover:opacity-80 transition-opacity"
          >
            Choose Image
          </label>
          <p className="mt-4 text-sm text-foreground/60">
            Supported formats: JPEG, PNG
          </p>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {selectedFile && previewUrl && (
          <div className="mt-6">
            <p className="text-sm mb-3">
              <span className="font-medium">Selected:</span> {selectedFile.name}
            </p>
            <div className="relative w-full aspect-video bg-foreground/5 rounded-lg overflow-hidden">
              {isAnalyzing && (
                <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10">
                  <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground mb-3"></div>
                    <p className="text-sm text-foreground/60">
                      Analyzing image...
                    </p>
                  </div>
                </div>
              )}
              <Image
                src={annotatedImageUrl || previewUrl}
                alt="Shelf analysis result"
                fill
                className="object-contain"
              />
            </div>

            {/* Download button for annotated image */}
            {annotatedImageUrl && !isAnalyzing && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = annotatedImageUrl;
                    link.download = `shelf-analysis-${Date.now()}.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
                >
                  Download Annotated Image
                </button>
              </div>
            )}
          </div>
        )}

        {products.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-4">Detected Products</h2>
            <div className="grid gap-4">
              {products.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-foreground/5 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <div className="flex items-center gap-4 text-sm text-foreground/60">
                      {product.brand && <span>Brand: {product.brand}</span>}
                      {product.confidence && (
                        <span className="flex items-center gap-1">
                          Confidence: {Math.round(product.confidence * 100)}%
                          <div
                            className={`w-2 h-2 rounded-full ${
                              product.confidence >= 0.8
                                ? "bg-green-500"
                                : product.confidence >= 0.6
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                          />
                        </span>
                      )}
                    </div>
                  </div>
                  {product.nutriScore && (
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm`}
                        style={{
                          backgroundColor: {
                            A: "#038141",
                            B: "#85BB2F",
                            C: "#FECB02",
                            D: "#EE8100",
                            E: "#E63E11",
                          }[product.nutriScore],
                        }}
                      >
                        {product.nutriScore}
                      </span>
                      <span className="text-sm text-foreground/60">
                        {
                          {
                            A: "Excellent",
                            B: "Good",
                            C: "Average",
                            D: "Poor",
                            E: "Bad",
                          }[product.nutriScore]
                        }
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
