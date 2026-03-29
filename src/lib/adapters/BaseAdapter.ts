export interface ScrapedIngredient {
  name: string;
  quantity: string;
  unit: string;
}

export abstract class BaseAdapter {
  abstract matches(hostname: string): boolean;
  abstract scrapeIngredients(): ScrapedIngredient[];
  abstract scrapeYield(): number;
  
  getRecipeMetadata() {
    return {
      title: document.title,
      url: window.location.href,
      timestamp: Date.now()
    };
  }
}
