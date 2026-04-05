export type ChatIntent =
  | 'add_item'
  | 'consume_item'
  | 'remove_item'
  | 'list_inventory'
  | 'low_stock'
  | 'expiring_soon'
  | 'meal_suggestion'
  | 'shopping_suggestion'
  | 'unknown';

export type ParsedChatAction = {
  intent: ChatIntent;
  itemName?: string;
  quantityValue?: number;
  quantityUnit?: string;
  raw: string;
};
