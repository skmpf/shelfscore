# Task List: Shelf Scanner Implementation

Generated from: `tasks/0001-prd-shelf-scanner.md`

## Relevant Files

- `package.json` - Add dependencies for AI SDK
- `.env.local` - Store API keys for Z.AI GLM 4.6
- `lib/types/product.ts` - TypeScript interfaces for product detection and API responses
- `lib/constants/nutriscore.ts` - Nutri-Score color mappings
- `app/page.tsx` - Main application page with upload, display, and export
- `app/api/analyze/route.ts` - API endpoint for AI-powered product detection and image annotation

## Tasks

- [x] 1.0 Set up project dependencies and configuration

  - [x] 1.1 Install Vercel AI SDK and configure Z.AI GLM 4.6 provider
  - [x] 1.2 Create `.env.local` file with Z.AI API key
  - [x] 1.3 Set up TypeScript type definitions in `lib/types/product.ts` for product detection
  - [x] 1.4 Create `lib/constants/nutriscore.ts` with Nutri-Score color mappings (A-E grades)

- [x] 2.0 Build simple image upload interface

  - [x] 2.1 Create basic file input in `app/page.tsx` for image upload
  - [x] 2.2 Add basic file type validation (JPEG/PNG only)
  - [x] 2.3 Display uploaded image preview
  - [x] 2.4 Add loading state during analysis

- [x] 3.0 Build product detection and annotation API endpoint

  - [x] 3.1 Create `app/api/analyze/route.ts` with POST handler accepting image data
  - [x] 3.2 Integrate Vercel AI SDK to call Z.AI GLM 4.6 with vision capabilities
  - [x] 3.3 Design prompt to detect products and return JSON with product names and bounding boxes
  - [x] 3.4 Query OpenFoodFacts API for each detected product to get Nutri-Score
  - [x] 3.5 Use canvas (server-side with node-canvas or client-side) to draw colored badges on image
  - [x] 3.6 Return annotated image as base64 or blob URL
  - [x] 3.7 Add basic error handling for API failures

- [x] 4.0 Display and export annotated image

  - [x] 4.1 Display the returned annotated image in `app/page.tsx`
  - [ ] 4.2 Add simple download button to save the annotated image
  - [ ] 4.3 Add basic instructions and error messages
