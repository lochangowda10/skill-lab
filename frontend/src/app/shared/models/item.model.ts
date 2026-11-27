export interface Item {
  itemId?: number;
  itemCode: string;
  itemName: string;
  category?: string;
  unit: string;
  reorderLevel?: number;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}