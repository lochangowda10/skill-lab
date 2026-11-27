export interface StockReceipt {
  receiptId?: number;
  receiptNumber: string;
  itemId: number;
  warehouseId: number;
  receiptDate: string;
  quantity: number;
  unitCost?: number;
  supplierName?: string;
  supplierInvoiceNumber?: string;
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