import { BaseAdapter } from './BaseAdapter';
import { AllRecipesAdapter } from './AllRecipesAdapter';

const adapters: BaseAdapter[] = [
  new AllRecipesAdapter(),
];

export function resolveAdapter(hostname: string): BaseAdapter | null {
  return adapters.find(a => a.matches(hostname)) || null;
}
