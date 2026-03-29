import { BaseAdapter, type ScrapedIngredient } from './BaseAdapter';

export class AllRecipesAdapter extends BaseAdapter {
  matches(hostname: string): boolean {
    return hostname.includes('allrecipes.com');
  }

  scrapeIngredients(): ScrapedIngredient[] {
    const ingredientItems = document.querySelectorAll('li[class*="structured-ingredients__list-item"]');
    const ingredients: ScrapedIngredient[] = [];
    
    ingredientItems.forEach(li => {
      const qEl = li.querySelector('span[data-ingredient-quantity="true"]');
      const uEl = li.querySelector('span[data-ingredient-unit="true"]');
      const nEl = li.querySelector('span[data-ingredient-name="true"]') || 
                  li.querySelector('.mm-recipes-structured-ingredients__ingredient-name') ||
                  li.querySelector('.mntl-structured-ingredients__ingredient-name');
      
      const name = nEl?.textContent?.trim() || '';
      if (name) {
          ingredients.push({
            name,
            quantity: qEl?.textContent?.trim() || '',
            unit: uEl?.textContent?.trim() || ''
          });
      }
    });
    return ingredients;
  }

  scrapeYield(): number {
    const yieldEl = document.querySelector('.mm-recipes-details__item--yield .mm-recipes-details__value') || 
                    document.querySelector('.recipe-yield-value') ||
                    document.querySelector('.mntl-recipe-details__value');
    
    const yieldText = yieldEl?.textContent?.trim() || '4';
    return parseInt(yieldText.replace(/[^\d]/g, '')) || 4;
  }
}
