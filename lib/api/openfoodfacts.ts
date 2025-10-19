import { DetectedProduct, NutriScoreGrade } from "@/lib/types/product";

export async function searchProduct(
  productName: string,
  brand?: string,
  category?: string
): Promise<DetectedProduct | null> {
  try {
    const cleanProductName = productName.toLowerCase().trim();

    // Build search query with category if available
    let searchQuery = cleanProductName;
    if (brand) {
      searchQuery += ` ${brand}`;
    }
    if (category) {
      searchQuery += ` ${category}`;
    }

    const searchUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
      searchQuery
    )}&search_simple=1&action=process&json=1&page_size=20&fields=product_name,brands,nutrition_grades`;

    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent":
          "ShelfScore/1.0 (https://github.com/yourusername/shelfscore)",
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (!data.products?.length) {
      return null;
    }

    const productsWithGrades = data.products.filter((product: any) => {
      const grade = product.nutrition_grades || product.nutriscore_grade;
      const productName = (product.product_name || "").toLowerCase();

      // More flexible matching - check if any significant term matches
      const searchTerms = cleanProductName
        .split(" ")
        .filter((term: string) => term.length > 2);
      const hasNameMatch =
        searchTerms.some((term: string) => productName.includes(term)) ||
        productName.includes(cleanProductName);

      return (
        grade &&
        grade.toLowerCase() !== "unknown" &&
        ["A", "B", "C", "D", "E"].includes(grade.toUpperCase()) &&
        hasNameMatch
      );
    });

    if (productsWithGrades.length === 0) {
      return null;
    }

    const product = productsWithGrades[0];
    const nutriScore = (
      product.nutrition_grades || product.nutriscore_grade
    ).toUpperCase() as NutriScoreGrade;

    const result = {
      name: product.product_name || productName,
      brand: product.brands || brand,
      nutriScore: nutriScore,
      position: { x: 0, y: 0, width: 0, height: 0 },
      confidence: 1.0,
    };

    return result;
  } catch (error) {
    return null;
  }
}

export async function enrichProductsWithNutriScores(
  products: DetectedProduct[]
): Promise<DetectedProduct[]> {
  const enrichedProducts = await Promise.allSettled(
    products.map(async (product) => {
      const enrichedProduct = await searchProduct(
        product.name,
        product.brand,
        product.category
      );

      if (enrichedProduct && enrichedProduct.nutriScore) {
        return {
          ...product,
          nutriScore: enrichedProduct.nutriScore,
        };
      }

      return product;
    })
  );

  return enrichedProducts
    .filter(
      (result): result is PromiseFulfilledResult<DetectedProduct> =>
        result.status === "fulfilled"
    )
    .map((result) => result.value);
}
