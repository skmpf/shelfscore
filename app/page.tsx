"use client";

import { useState } from "react";
import Image from "next/image";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a JPEG or PNG image");
      setSelectedFile(null);
      return;
    }

    // Clear any previous errors and set the file
    setError(null);
    setSelectedFile(file);

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  return (
    <div className="min-h-screen p-8 flex flex-col items-center justify-center">
      <main className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-center mb-2">Shelf Scanner</h1>
        <p className="text-center text-foreground/60 mb-8">
          Upload a photo of a supermarket or pantry shelf to analyze nutritional
          scores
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
                    <p className="text-sm text-foreground/60">Analyzing image...</p>
                  </div>
                </div>
              )}
              <Image
                src={previewUrl}
                alt="Uploaded shelf preview"
                fill
                className="object-contain"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
