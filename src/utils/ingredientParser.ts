/**
 * Parses a recipe ingredient string from Canada's Food Guide.
 * 
 * Example: "280 mL (1 ⅛ cups) white mushrooms" -> { name: "white mushrooms", quantity: "280 mL (1 ⅛ cups)" }
 * Example: "30 mL (2 tbsp) garlic, peeled and chopped" -> { name: "garlic", quantity: "30 mL (2 tbsp)", notes: "peeled and chopped" }
 */
export interface ParsedIngredient {
  name: string;
  quantity?: string;
  notes?: string;
}

export function parseIngredient(input: string): ParsedIngredient {
  const text = input.trim();
  
  // Try to remove leading quantities like "280 mL (1 1/8 cups) "
  // and patterns like "2 ", "1/2 ", "3 tsp "
  const quantityRegex = /^(\d+[\s\/\d\.]*?\s*(?:mL|g|cups?|tbsp|tsp|tablespoons?|teaspoons?|L|oz|lb)?(?:\s*\(.*?\))?\s*)/i;
  const match = text.match(quantityRegex);

  let name = text;
  let quantity = '';

  if (match) {
    quantity = match[1].trim();
    name = text.substring(match[0].length).trim();
  }

  let notes = '';
  if (name.includes(',')) {
    const parts = name.split(',');
    name = parts[0].trim();
    notes = parts.slice(1).join(',').trim();
  }

  // Final cleanup: remove common adjectives that might confuse OFF
  name = name.replace(/^(fresh|frozen|canned|dried|organic|small|medium|large|chopped|diced|minced|peeled)\s+/i, '');

  return {
    name: name || text,
    quantity: quantity || undefined,
    notes: notes || undefined,
  };
}
