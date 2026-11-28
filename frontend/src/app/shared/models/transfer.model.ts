export interface StockTransfer {
  transferId?: number;
  transferNumber: string;
  itemId: number;
  itemCode?: string;
  itemName?: string;
  fromWarehouseId: number;
  fromWarehouseCode?: string;
  fromWarehouseName?: string;
  toWarehouseId: number;
  toWarehouseCode?: string;
  toWarehouseName?: string;
  transferDate: string;
  quantity: number;
  status: TransferStatus;
  remarks?: string;
  completedAt?: string;
  item?: {
    itemId: number;
    itemCode: string;
    itemName: string;
  };
  fromWarehouse?: {
    warehouseId: number;
    warehouseCode: string;
    warehouseName: string;
  };
  toWarehouse?: {
    warehouseId: number;
    warehouseCode: string;
    warehouseName: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export type TransferStatus = 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';