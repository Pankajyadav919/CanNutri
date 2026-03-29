import { personalizeSearchResults } from '../lib/off/productScoring';
import type { UserPreference, ProductWithAttributes } from '../lib/off/types';

type NutritionData = {
  energy: number;
  fat: number;
  saturated_fat: number;
  carbohydrates: number;
  protein: number;
  sugar: number;
  fiber: number;
  salt: number;
  nutriScore?: string;
  novaGroup?: number;
  categories?: string[];
};

const INGREDIENT_KNOWLEDGE_BASE: Record<string, { score: number; nutrition: NutritionData }> = {
  // Vegetables & Fruits (per 100g)
  'avocado': { score: 95, nutrition: { energy: 160, fat: 15, saturated_fat: 2.1, carbohydrates: 8.5, protein: 2, sugar: 0.7, fiber: 6.7, salt: 0.01, nutriScore: 'a', novaGroup: 1, categories: ['fresh vegetables', 'fruits'] } },
  'lime': { score: 90, nutrition: { energy: 30, fat: 0.2, saturated_fat: 0, carbohydrates: 10.5, protein: 0.7, sugar: 1.7, fiber: 2.8, salt: 0, nutriScore: 'a', novaGroup: 1, categories: ['fresh fruits', 'citrus'] } },
  'lemon': { score: 90, nutrition: { energy: 29, fat: 0.3, saturated_fat: 0, carbohydrates: 9.3, protein: 1.1, sugar: 2.5, fiber: 2.8, salt: 0, nutriScore: 'a', novaGroup: 1, categories: ['fresh fruits', 'citrus'] } },
  'tomato': { score: 92, nutrition: { energy: 18, fat: 0.2, saturated_fat: 0, carbohydrates: 3.9, protein: 0.9, sugar: 2.6, fiber: 1.2, salt: 0.01, nutriScore: 'a', novaGroup: 1, categories: ['fresh vegetables'] } },
  'onion': { score: 88, nutrition: { energy: 40, fat: 0.1, saturated_fat: 0, carbohydrates: 9.3, protein: 1.1, sugar: 4.2, fiber: 1.7, salt: 0.01, nutriScore: 'a', novaGroup: 1, categories: ['fresh vegetables'] } },
  'garlic': { score: 90, nutrition: { energy: 149, fat: 0.5, saturated_fat: 0, carbohydrates: 33, protein: 6.4, sugar: 1, fiber: 2.1, salt: 0.05, nutriScore: 'a', novaGroup: 1, categories: ['fresh vegetables', 'condiment'] } },
  'cilantro': { score: 95, nutrition: { energy: 23, fat: 0.5, saturated_fat: 0.1, carbohydrates: 3.7, protein: 2.1, sugar: 0.9, fiber: 2.8, salt: 0.01, nutriScore: 'a', novaGroup: 1, categories: ['fresh herbs'] } },

  // Proteins
  'chicken': { score: 82, nutrition: { energy: 165, fat: 14, saturated_fat: 3.8, carbohydrates: 0, protein: 27, sugar: 0, fiber: 0, salt: 0.2, nutriScore: 'a', novaGroup: 1, categories: ['meats'] } },
  'bacon': { score: 15, nutrition: { energy: 541, fat: 42, saturated_fat: 14, carbohydrates: 1.4, protein: 37, sugar: 0, fiber: 0, salt: 1.7, nutriScore: 'e', novaGroup: 4, categories: ['processed meats'] } },
  'egg': { score: 85, nutrition: { energy: 155, fat: 11, saturated_fat: 3.3, carbohydrates: 1.1, protein: 13, sugar: 1.1, fiber: 0, salt: 0.3, nutriScore: 'a', novaGroup: 1, categories: ['eggs'] } },
  'tofu': { score: 90, nutrition: { energy: 76, fat: 4.8, saturated_fat: 0.7, carbohydrates: 1.9, protein: 8, sugar: 0.7, fiber: 0.3, salt: 0.02, nutriScore: 'a', novaGroup: 3, categories: ['plant-based proteins'] } },

  // Dairy & Fats
  'butter': { score: 40, nutrition: { energy: 717, fat: 81, saturated_fat: 51, carbohydrates: 0.1, protein: 0.9, sugar: 0.1, fiber: 0, salt: 0.1, nutriScore: 'e', novaGroup: 3, categories: ['dairy fats'] } },
  'olive oil': { score: 85, nutrition: { energy: 884, fat: 100, saturated_fat: 14, carbohydrates: 0, protein: 0, sugar: 0, fiber: 0, salt: 0, nutriScore: 'c', novaGroup: 2, categories: ['fats', 'plant-based fats'] } },
  'cream': { score: 35, nutrition: { energy: 345, fat: 35, saturated_fat: 23, carbohydrates: 2.8, protein: 2.1, sugar: 2.9, fiber: 0, salt: 0.1, nutriScore: 'e', novaGroup: 3, categories: ['dairy fats', 'creams'] } },
  'sugar': { score: 5, nutrition: { energy: 387, fat: 0, saturated_fat: 0, carbohydrates: 100, protein: 0, sugar: 100, fiber: 0, salt: 0, nutriScore: 'e', novaGroup: 2, categories: ['sweeteners'] } },
  'salt': { score: 15, nutrition: { energy: 0, fat: 0, saturated_fat: 0, carbohydrates: 0, protein: 0, sugar: 0, fiber: 0, salt: 100, nutriScore: 'e', novaGroup: 2, categories: ['condiments'] } }
};

const ALTERNATIVES_MAP: Record<string, { name: string; score: number }> = {
  'butter': { name: 'Olive Oil', score: 85 },
  'sugar': { name: 'Honey or Stevia', score: 65 },
  'salt': { name: 'Herbs & Spices', score: 95 },
  'bacon': { name: 'Turkey Bacon or Tofu', score: 60 },
  'cream': { name: 'Greek Yogurt', score: 92 },
  'fettuccine': { name: 'Zucchini Noodles', score: 95 },
  'mayonnaise': { name: 'Hummus or Mustard', score: 85 }
};

export default defineBackground(() => {
  console.log('CanNutri Background Script Loaded.');

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'FETCH_SUGGESTION') {
      const ing = message.ingredient;
      const ingName = typeof ing === 'string' ? ing : ing.name;

      (async () => {
        // Load settings for personalization
        const data = await browser.storage.local.get('settings');
        const stored = data as { settings?: { weights?: Record<string, string> } };
        
        const userPrefs: UserPreference[] = [];
        if (stored.settings?.weights) {
          Object.entries(stored.settings.weights).forEach(([attr, val]) => {
            userPrefs.push({
              type: 'attribute',
              groupId: 'quality', 
              attributeId: attr,
              value: val
            });
          });
        }

        try {
          const result = await fetchWithFallback(ingName, userPrefs);
          sendResponse(result);
        } catch (error) {
          const cleanIng = ingName.toLowerCase();
          const kbMatchKey = Object.keys(INGREDIENT_KNOWLEDGE_BASE).find(k => cleanIng.includes(k));
          const kbMatch = kbMatchKey ? INGREDIENT_KNOWLEDGE_BASE[kbMatchKey] : null;

          const kbNutrition = kbMatch ? kbMatch.nutrition : {
            energy: 100, fat: 5, saturated_fat: 1, carbohydrates: 10, protein: 2, sugar: 3, fiber: 1, salt: 0.1,
            nutriScore: 'unknown', novaGroup: 0, categories: ['unknown']
          };

          const kbScore = kbMatch ? kbMatch.score : (40 + (cleanIng.length % 30));
          let alternative = null;
          if (kbScore < 50) {
            const altMatchKey = Object.keys(ALTERNATIVES_MAP).find(k => cleanIng.includes(k));
            if (altMatchKey) alternative = ALTERNATIVES_MAP[altMatchKey];
          }

          sendResponse({
            product: { product: { product_name: ingName, brands: 'CanNutri Smart Analysis', code: 'local-kb' } },
            score: kbScore,
            nutrition: kbNutrition,
            matchStatus: kbScore > 75 ? 'very_good_match' : (kbScore > 50 ? 'good_match' : 'neutral_match'),
            isFallback: true,
            alternative: alternative
          });
        }
      })();
      return true;
    }
  });
});

async function fetchWithFallback(query: string, userPrefs: UserPreference[]) {
  const mirrors = ['https://ca.openfoodfacts.org', 'https://world.openfoodfacts.org'];
  let lastError = null;

  for (const mirror of mirrors) {
    try {
      const result = await fetchFromOFF(mirror, query, userPrefs);
      if (result) return result;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('Service High Load');
}

async function fetchFromOFF(base: string, query: string, userPrefs: UserPreference[]) {
  const url = `${base}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=1&fields=code,product_name,brands,image_url,attribute_groups,nutriments,nutriscore_grade,nova_group,categories`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (!data.products || data.products.length === 0) return { product: null };

  const p = data.products[0];
  const nutrition = {
    energy: p.nutriments?.['energy-kcal'] || p.nutriments?.energy || 0,
    fat: p.nutriments?.fat || 0,
    saturated_fat: p.nutriments?.['saturated-fat'] || 0,
    carbohydrates: p.nutriments?.carbohydrates || 0,
    protein: p.nutriments?.proteins || 0,
    sugar: p.nutriments?.sugars || 0,
    fiber: p.nutriments?.fiber || 0,
    salt: p.nutriments?.salt || 0,
    nutriScore: p.nutriscore_grade || 'unknown',
    novaGroup: p.nova_group || 0,
    categories: p.categories?.split(',').map((c: string) => c.trim()).filter(Boolean) || []
  };

  const products: ProductWithAttributes[] = data.products.map((prod: any) => ({
    product: prod, attributes: prod.attribute_groups || []
  }));

  const scoredResults = personalizeSearchResults(products, userPrefs, true);

  const bestMatch = scoredResults[0];
  return bestMatch ? { ...bestMatch, nutrition } : { product: null };
}
