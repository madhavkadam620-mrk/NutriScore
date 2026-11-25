import type { Product } from './product.service';
export type FoodRecord = { barcode: string; name: string; brand: string | null; date: string };
const key = (user: string, kind: string) => `nutriscan:${user}:${kind}`;
export function readFoods(user: string, kind: 'history' | 'saved'): FoodRecord[] {
  try { const value = JSON.parse(localStorage.getItem(key(user, kind)) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; }
}
export function storeFood(user: string, kind: 'history' | 'saved', product: Product, barcode: string) {
  const entry = { barcode, name: product.name, brand: product.brand, date: new Date().toISOString() };
  localStorage.setItem(key(user, kind), JSON.stringify([entry, ...readFoods(user, kind).filter(x => x.barcode !== barcode)].slice(0, 200)));
}
export function removeFood(user: string, barcode: string) {
  localStorage.setItem(key(user, 'saved'), JSON.stringify(readFoods(user, 'saved').filter(x => x.barcode !== barcode)));
}
