export interface InventoryBalance {
  itemId: number;
  itemCode: string;
  itemName: string;
  warehouseId: number;
  warehouseName: string;
  unit: string;
  totalReceipts: number;
  totalIssues: number;
  totalTransfersIn: number;
  totalTransfersOut: number;
  currentStock: number;
  reorderLevel: number;
  isLowStock: boolean;
}

export interface LowStockItem {
  itemId: number;
  itemCode: string;
  itemName: string;
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  currentStock: number;
  reorderLevel: number;
  shortage: number;
}

export interface DashboardStats {
  totalItems: number;
  totalWarehouses: number;
  totalReceipts: number;
  totalIssues: number;
  totalTransfers: number;
  pendingTransfers: number;
  lowStockItems: number;
  totalStockValue: number;
}