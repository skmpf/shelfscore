# Product Requirements Document: Shelf Scanner

## Introduction/Overview

The Shelf Scanner is a web application that helps users make healthier food choices by analyzing photos of supermarket or pantry shelves and displaying nutritional scores for detected products. Users can upload a photo of any product shelf, and the app will use AI to identify products and overlay their Nutri-Score ratings directly on the image, providing instant visual feedback about the nutritional quality of available options.

This tool addresses the challenge of quickly assessing the healthfulness of multiple products while shopping or analyzing pantry contents, making nutrition information accessible and actionable for health-conscious consumers, parents, and anyone looking to improve their dietary choices.

## Goals

1. Enable users to quickly assess the nutritional value of multiple products in a single shelf photo within 3-5 seconds
2. Achieve at least 80% accuracy in product detection and identification
3. Provide clear, color-coded visual feedback through Nutri-Score badges overlaid on detected products
4. Support all major user groups (health-conscious shoppers, parents, people with dietary restrictions, nutritionists, and casual shoppers)
5. Deliver a simple, intuitive user experience that requires no technical knowledge or training

## User Stories

1. **As a health-conscious shopper**, I want to upload a photo of a supermarket shelf so that I can quickly identify the healthiest options available.

2. **As a parent**, I want to see nutritional scores for children's snacks so that I can make better choices for my family.

3. **As a person with dietary restrictions**, I want to quickly identify products with better nutritional profiles so that I can maintain my health goals.

4. **As a nutritionist**, I want to analyze shelf layouts so that I can provide evidence-based recommendations to clients.

5. **As a casual shopper**, I want a simple way to understand which products are healthier without reading complex nutrition labels.

6. **As a user**, I want to save the analyzed image with scores so that I can reference it later or share it with others.

## Functional Requirements

1. **Image Upload**

   - The system must allow users to upload images in common formats (JPEG, PNG, WebP)
   - The system must accept images up to 5MB in size
   - The system must provide a drag-and-drop interface for image upload
   - The system must provide a click-to-browse option for image selection

2. **Product Detection**

   - The system must use AI (balanced cost/accuracy approach with GLM 4.6) to detect products in the uploaded image
   - The system must identify product boundaries and positions within the image
   - The system must handle multiple products in a single image (minimum 10 products)
   - The system must process images within 3-5 seconds

3. **Nutritional Score Display**

   - The system must query OpenFoodFacts API for detected products
   - The system must display Nutri-Score grades (A-E) for each identified product
   - The system must display numeric nutritional scores (0-100) when available
   - The system must overlay colored badges directly on the image at product locations
   - The system must use standardized colors for scores:
     - Grade A: Green (#038141)
     - Grade B: Light Green (#85BB2F)
     - Grade C: Yellow (#FECB02)
     - Grade D: Orange (#EE8100)
     - Grade E: Red (#E63E11)

4. **Product Information**

   - The system must show product name when available
   - The system must show brand information when available
   - The system must handle unknown products gracefully by showing "Unknown Product" with no score

5. **Image Export**
   - The system must allow users to download the annotated image with scores
   - The system must maintain original image quality in exports
   - The system must include scores as permanent overlays in the exported image

## Non-Goals (Out of Scope)

The following features are explicitly excluded from this version:

1. **User accounts and authentication** - The app will be completely anonymous
2. **Social sharing features** - No built-in sharing to social media platforms
3. **Barcode scanning** - Only AI-based visual recognition will be used
4. **Real-time camera scanning** - Only static image upload is supported
5. **Price comparison** - No price data or comparisons
6. **Store location services** - No geographic or store-specific features
7. **Dietary recommendation engine** - No personalized dietary advice
8. **Multi-language support** - English only for the initial version

## Design Considerations

### Visual Design

- Clean, minimalist interface focusing on the image and scores
- Mobile-responsive design that works on all screen sizes
- High contrast score badges for visibility
- Intuitive upload area with clear call-to-action

### User Interface Components

1. **Upload Section**

   - Large, prominent drop zone with upload icon
   - Clear instructions ("Upload a shelf image" or "Drag & drop")
   - File type and size indicators

2. **Results Display**

   - Full-width image display with overlaid scores
   - Scores positioned above or on products for clarity
   - Loading indicator during processing

3. **Export Controls**
   - Simple download button for annotated image
   - Clear indication when export is ready

## Technical Considerations

### Architecture

- **Frontend Framework**: Next.js with TypeScript for type safety
- **Deployment**: Vercel for optimal Next.js performance
- **AI Integration**: Vercel AI SDK with Z.AI GLM 4.6 for balanced cost/accuracy
- **API Structure**:
  - `/api/analyze` - Handles image upload and AI processing
  - `/api/products/[barcode]` - Proxies OpenFoodFacts API calls with caching

### Performance Requirements

- Image processing must complete within 3-5 seconds
- Images should be resized client-side to max 1024px before upload to optimize processing
- API responses should be cached to avoid repeated lookups
- Frontend should show immediate visual feedback on upload

### Data Flow

1. User uploads image →
2. Frontend resizes image →
3. Send to AI model for product detection →
4. Batch query OpenFoodFacts for product data →
5. Return positions and scores →
6. Render overlay on original image

## Success Metrics

1. **Primary Metrics**

   - **Product Detection Accuracy**: Achieve ≥80% accuracy in correctly identifying products
   - **User Retention**: 30% of users return to use the app again within 7 days

2. **Secondary Metrics**

   - Average products detected per image (target: 5-10)
   - Processing time per image (target: <5 seconds)
   - Successful API response rate (target: >95%)
   - Image upload success rate (target: >99%)

3. **Quality Metrics**
   - False positive rate for product detection (<10%)
   - Percentage of products successfully matched in OpenFoodFacts (>60%)

## Open Questions

1. **Product Matching Strategy**: Should we implement fuzzy matching for product names when exact matches aren't found in OpenFoodFacts?

2. **Caching Duration**: How long should we cache OpenFoodFacts data? (Suggested: 24 hours)

3. **Image Retention**: Should uploaded images be immediately deleted after processing or retained temporarily for debugging?

4. **Fallback Behavior**: If AI detection fails completely, should we offer alternative methods or just show an error?

5. **Score Positioning**: When products overlap or are very close, how should score badges be positioned to avoid overlap?

6. **Mobile Optimization**: Should we automatically compress images on mobile devices to reduce data usage?

7. **Rate Limiting**: What rate limits should be implemented to prevent abuse? (Suggested: 20 images per IP per hour)

8. **Browser Support**: What is the minimum browser version we should support? (Suggested: Chrome/Safari/Firefox versions from last 2 years)

---

_Document Version: 1.0_  
_Created: [Current Date]_  
_Target Audience: Junior Developer_  
_Estimated Development Time: 2-3 weeks for MVP_
