export interface Warehouse {
  warehouseId?: number;
  warehouseCode: string;
  warehouseName: string;
  address?: string;
  city?: string;
  contactPerson?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}