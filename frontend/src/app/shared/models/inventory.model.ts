export interface InventoryBalance {
  itemId: number;
  itemCode: string;
  itemName: string;
  warehouseId: number;
  warehouseName: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  reorderLevel: number;
}

export interface LowStockItem {
  itemId: number;
  itemCode: string;
  itemName: string;
  warehouseId: number;
  warehouseName: string;
  quantityOnHand: number;
  reorderLevel: number;
}

export interface DashboardStats {
  totalItems: number;
  totalWarehouses: number;
  totalReceipts: number;
  totalIssues: number;
  totalTransfers: number;
  pendingTransfers: number;
  lowStockCount: number;
}