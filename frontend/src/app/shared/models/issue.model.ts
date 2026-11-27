export interface StockIssue {
  issueId?: number;
  issueNumber: string;
  itemId: number;
  warehouseId: number;
  issueDate: string;
  quantity: number;
  issuedTo: string;
  purpose: string;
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