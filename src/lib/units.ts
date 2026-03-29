export function convertToGrams(quantity: string, unit: string): number {
  const q = parseFloat(quantity.replace(',', '.')) || 1;
  const u = unit.toLowerCase().trim();

  const ratios: Record<string, number> = {
    'g': 1,
    'gram': 1,
    'kg': 1000,
    'ml': 1, // Assume density of water
    'l': 1000,
    'lb': 453.59,
    'oz': 28.35,
    'cup': 240,
    'tbsp': 15,
    'tablespoon': 15,
    'tsp': 5,
    'teaspoon': 5,
    'pinch': 0.5,
    'clove': 5,
    'large': 100,
    'medium': 75,
    'small': 50
  };

  const matchedUnit = Object.keys(ratios).find(key => u.includes(key));
  return q * (matchedUnit ? ratios[matchedUnit] : 100); // Fallback to 100g if unknown
}
