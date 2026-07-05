export const ITEM_CATEGORIES = [
  'Electronics',
  'Clothing',
  'Documents',
  'Keys',
  'Pets',
  'Vehicles',
  'Books',
  'Jewelry',
  'Bags',
  'Other'
] as const;

export type ItemCategory = typeof ITEM_CATEGORIES[number] | '';
