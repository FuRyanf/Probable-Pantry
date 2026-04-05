import { addDays, isBefore } from '@/lib/time';
import { listPantryItems } from '@/lib/inventory';

const mealTemplates = [
  {
    name: 'Chickpea salad wraps',
    requires: ['chickpeas'],
    optional: ['lettuce', 'tortillas', 'lemon', 'cucumber'],
  },
  {
    name: 'Pasta with tomatoes and garlic',
    requires: ['pasta'],
    optional: ['tomatoes', 'garlic', 'olive oil', 'parmesan'],
  },
  {
    name: 'Fried rice',
    requires: ['rice'],
    optional: ['eggs', 'frozen vegetables', 'soy sauce', 'scallions'],
  },
];

export async function getRecommendations(householdId: string) {
  const items = await listPantryItems(householdId);
  const now = new Date();
  const soon = addDays(now, 5);

  const useSoon = items.filter((item) => item.expiresAt && isBefore(item.expiresAt, soon));
  const lowStock = items.filter(
    (item) =>
      item.lowStockThreshold != null &&
      item.quantityValue != null &&
      item.quantityValue <= item.lowStockThreshold
  );

  const available = new Set(items.map((item) => item.canonicalName));

  const meals = mealTemplates
    .filter((template) => template.requires.every((name) => available.has(name)))
    .map((template) => ({
      ...template,
      missingOptional: template.optional.filter((name) => !available.has(name)),
    }));

  const shoppingSet = new Set<string>();
  for (const item of lowStock) shoppingSet.add(item.displayName);
  for (const meal of meals) {
    for (const missing of meal.missingOptional.slice(0, 2)) shoppingSet.add(missing);
  }

  return {
    useSoon,
    lowStock,
    meals,
    shopping: Array.from(shoppingSet),
  };
}
