/** Brand document shelf rules: current kit card, production guide and rules first; older versions are history. */
export const SHELF_SUBCATEGORIES = ['brand_kit', 'brand_content', 'brand_rules', 'document'] as const;
const ORDER: Record<string, number> = { brand_kit: 0, brand_content: 1, brand_rules: 2, document: 3 };
export const SHELF_LABELS: Record<string, string> = { brand_kit: 'Brand kit card', brand_content: 'Production guide', brand_rules: 'Brand rules', document: 'Document' };

interface ShelfDoc { subcategory: string | null; status: string | null; title: string }

export function isCurrentDoc(d: Pick<ShelfDoc, 'status'>): boolean {
  return (d.status ?? 'active') === 'active';
}

export function splitShelf<T extends ShelfDoc>(rows: T[]): { current: T[]; history: T[] } {
  const sorted = [...rows].sort((a, b) => (ORDER[a.subcategory ?? ''] ?? 9) - (ORDER[b.subcategory ?? ''] ?? 9) || a.title.localeCompare(b.title));
  return { current: sorted.filter(isCurrentDoc), history: sorted.filter((d) => !isCurrentDoc(d)) };
}
