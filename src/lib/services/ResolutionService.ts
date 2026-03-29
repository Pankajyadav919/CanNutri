import { convertToGrams } from '../units';

const CACHE_KEY = 'off_resolution_cache_v1';
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; 

export class ResolutionService {
  static async resolveIngredient(ing: { name: string, quantity: string, unit: string }) {
    const cacheKey = ing.name.toLowerCase().trim();
    
    // Tier 2: Check Local Cache
    const storage = await browser.storage.local.get(CACHE_KEY);
    const cache = (storage[CACHE_KEY] || {}) as Record<string, { timestamp: number, data: any }>;
    const cached = cache[cacheKey];
    
    if (cached && (Date.now() - cached.timestamp < CACHE_EXPIRY)) {
      return { ...cached.data, weight: convertToGrams(ing.quantity, ing.unit) };
    }

    // Tier 3: Search API (Waterfall Fallback)
    try {
      const response = await browser.runtime.sendMessage({
        type: 'FETCH_SUGGESTION',
        ingredient: ing
      });
      
      // Update Cache
      cache[cacheKey] = { timestamp: Date.now(), data: response };
      await browser.storage.local.set({ [CACHE_KEY]: cache });
      
      return response;
    } catch (e) {
      console.warn(`Resolution failed for ${ing.name}`, e);
      return null;
    }
  }
}
