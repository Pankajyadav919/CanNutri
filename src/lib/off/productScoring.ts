import { calculateScore } from './scoring';
import type {
  ProductAttributeForScoringGroup,
  UserPreference,
  ProductWithAttributes,
  ScoredProduct,
} from './types';

export function scoreProduct<T>(
  product: ProductWithAttributes<T>,
  userPreferences: UserPreference[]
): ScoredProduct<T> {
  const productAttrs = (product.attributes ||
    []) as ProductAttributeForScoringGroup[];
  const scoreData = calculateScore(productAttrs, userPreferences);
  return {
    product,
    score: scoreData.score,
    matchStatus: scoreData.matchStatus,
    scoreData,
  };
}

export function byMatchScore<T>(
  a: ScoredProduct<T>,
  b: ScoredProduct<T>
): number {
  if (
    a.matchStatus === 'does_not_match' &&
    b.matchStatus !== 'does_not_match'
  ) {
    return 1;
  }
  if (
    b.matchStatus === 'does_not_match' &&
    a.matchStatus !== 'does_not_match'
  ) {
    return -1;
  }
  if (b.score !== a.score) {
    return (b.score ?? 0) - (a.score ?? 0);
  }
  return 0;
}

export function personalizeSearchResults<T>(
  products: ProductWithAttributes<T>[],
  userPreferences: UserPreference[],
  classifyEnabled: boolean
): ScoredProduct<T>[] {
  const scoredProducts = products.map((product) =>
    scoreProduct(product, userPreferences)
  );

  if (classifyEnabled) {
    return scoredProducts.sort(byMatchScore);
  }

  return scoredProducts;
}
