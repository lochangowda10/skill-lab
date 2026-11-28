export interface StockIssue {
  issueId?: number;
  issueNumber: string;
  itemId: number;
  itemCode?: string;
  itemName?: string;
  warehouseId: number;
  warehouseCode?: string;
  warehouseName?: string;
  issueDate: string;
  quantity: number;
  issuedTo: string;
  purpose: string;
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