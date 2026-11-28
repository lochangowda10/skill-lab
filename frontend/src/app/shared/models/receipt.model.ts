export interface StockReceipt {
  receiptId?: number;
  receiptNumber: string;
  itemId: number;
  itemCode?: string;
  itemName?: string;
  warehouseId: number;
  warehouseCode?: string;
  warehouseName?: string;
  receiptDate: string;
  quantity: number;
  referenceNumber?: string;
  remarks?: string;
  item?: {
    itemId: number;
    itemCode: string;
    itemName: string;
  };
  warehouse?: {
    warehouseId: number;
    warehouseCode: string;
    warehouseName: string;
  };
  createdAt?: string;
  updatedAt?: string;
}