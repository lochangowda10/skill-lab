# API Endpoints Summary

**Base URL**: `http://localhost:8080/api`

## Items

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/items` | Get all items (supports `?search=`) | - | `ItemDTO[]` |
| GET | `/items/active` | Get active items only | - | `ItemDTO[]` |
| GET | `/items/{id}` | Get item by ID | - | `ItemDTO` |
| GET | `/items/code/{code}` | Get item by code | - | `ItemDTO` |
| POST | `/items` | Create new item | `ItemDTO` | `ItemDTO` (201) |
| PUT | `/items/{id}` | Update item | `ItemDTO` | `ItemDTO` |
| PATCH | `/items/{id}/deactivate` | Deactivate item | - | 204 |
| DELETE | `/items/{id}` | Delete item (if no transactions) | - | 204 |

## Warehouses

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/warehouses` | Get all warehouses (supports `?search=`) | - | `WarehouseDTO[]` |
| GET | `/warehouses/active` | Get active warehouses only | - | `WarehouseDTO[]` |
| GET | `/warehouses/{id}` | Get warehouse by ID | - | `WarehouseDTO` |
| GET | `/warehouses/code/{code}` | Get warehouse by code | - | `WarehouseDTO` |
| POST | `/warehouses` | Create new warehouse | `WarehouseDTO` | `WarehouseDTO` (201) |
| PUT | `/warehouses/{id}` | Update warehouse | `WarehouseDTO` | `WarehouseDTO` |
| PATCH | `/warehouses/{id}/deactivate` | Deactivate warehouse | - | 204 |
| DELETE | `/warehouses/{id}` | Delete warehouse (if no transactions) | - | 204 |

## Stock Receipts

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/stock-receipts` | Get all receipts (supports itemId, warehouseId, startDate, endDate) | - | `StockReceiptDTO[]` |
| GET | `/stock-receipts/{id}` | Get receipt by ID | - | `StockReceiptDTO` |
| GET | `/stock-receipts/number/{number}` | Get receipt by number | - | `StockReceiptDTO` |
| POST | `/stock-receipts` | Create new receipt | `StockReceiptDTO` | `StockReceiptDTO` (201) |
| PUT | `/stock-receipts/{id}` | Update receipt | `StockReceiptDTO` | `StockReceiptDTO` |
| DELETE | `/stock-receipts/{id}` | Delete receipt | - | 204 |

## Stock Issues

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/stock-issues` | Get all issues (supports itemId, warehouseId, startDate, endDate) | - | `StockIssueDTO[]` |
| GET | `/stock-issues/{id}` | Get issue by ID | - | `StockIssueDTO` |
| GET | `/stock-issues/number/{number}` | Get issue by number | - | `StockIssueDTO` |
| POST | `/stock-issues` | Create new issue | `StockIssueDTO` | `StockIssueDTO` (201) |
| PUT | `/stock-issues/{id}` | Update issue | `StockIssueDTO` | `StockIssueDTO` |
| DELETE | `/stock-issues/{id}` | Delete issue | - | 204 |

## Stock Transfers

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/stock-transfers` | Get all transfers (supports itemId, fromWarehouseId, toWarehouseId, status) | - | `StockTransferDTO[]` |
| GET | `/stock-transfers/{id}` | Get transfer by ID | - | `StockTransferDTO` |
| GET | `/stock-transfers/number/{number}` | Get transfer by number | - | `StockTransferDTO` |
| POST | `/stock-transfers` | Create new transfer (PENDING) | `StockTransferDTO` | `StockTransferDTO` (201) |
| PUT | `/stock-transfers/{id}` | Update transfer (only if not COMPLETED) | `StockTransferDTO` | `StockTransferDTO` |
| PUT | `/stock-transfers/{id}/complete` | Complete transfer (updates stock) | - | `StockTransferDTO` |
| DELETE | `/stock-transfers/{id}` | Delete transfer (only if PENDING) | - | 204 |

## Inventory

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/inventory/balances` | Get stock balances (optional `?warehouseId=`) | `InventoryBalanceDTO[]` |
| GET | `/inventory/balances/item/{itemId}` | Get stock balance for specific item across warehouses | `InventoryBalanceDTO[]` |
| GET | `/inventory/low-stock` | Get low stock items (optional `?warehouseId=`) | `LowStockItemDTO[]` |
| GET | `/inventory/dashboard` | Get dashboard statistics | `DashboardStatsDTO` |

## Data Models

### ItemDTO
```json
{
  "itemId": 1,
  "itemCode": "ITM-001",
  "itemName": "Steel Pipes 2 inch",
  "category": "Raw Materials",
  "unit": "MTR",
  "reorderLevel": 50,
  "active": true
}
```

### WarehouseDTO
```json
{
  "warehouseId": 1,
  "warehouseCode": "WH-001",
  "warehouseName": "Main Warehouse - North",
  "address": "123 Industrial Area, Sector 5",
  "city": "Bangalore",
  "contactPerson": "Rajesh Kumar",
  "active": true
}
```

### StockReceiptDTO
```json
{
  "receiptId": 1,
  "receiptNumber": "GRN-2024-001",
  "itemId": 1,
  "warehouseId": 1,
  "receiptDate": "2024-01-15",
  "quantity": 100.000,
  "referenceNumber": "PO-2024-001",
  "remarks": "Initial stock receipt"
}
```

### StockIssueDTO
```json
{
  "issueId": 1,
  "issueNumber": "ISU-2024-001",
  "itemId": 1,
  "warehouseId": 1,
  "issueDate": "2024-01-20",
  "quantity": 20.000,
  "issuedTo": "Project Alpha",
  "purpose": "Construction site A"
}
```

### StockTransferDTO
```json
{
  "transferId": 1,
  "transferNumber": "TRF-2024-001",
  "itemId": 1,
  "fromWarehouseId": 1,
  "toWarehouseId": 2,
  "transferDate": "2024-01-28",
  "quantity": 25.000,
  "status": "COMPLETED",
  "remarks": "Transfer steel pipes to south warehouse"
}
```

### InventoryBalanceDTO
```json
{
  "itemId": 1,
  "itemCode": "ITM-001",
  "itemName": "Steel Pipes 2 inch",
  "unit": "MTR",
  "warehouseId": 1,
  "warehouseCode": "WH-001",
  "warehouseName": "Main Warehouse - North",
  "totalReceipts": 100.000,
  "totalIssues": 20.000,
  "totalTransfersIn": 0,
  "totalTransfersOut": 25.000,
  "currentStock": 55.000,
  "reorderLevel": 50,
  "isLowStock": false
}
```

### DashboardStatsDTO
```json
{
  "totalItems": 10,
  "totalWarehouses": 4,
  "totalReceipts": 10,
  "totalIssues": 8,
  "totalTransfers": 5,
  "pendingTransfers": 2,
  "lowStockCount": 1,
  "totalStockValue": 0.0
}
```

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Successful GET, PUT |
| 201 | Created - Successful POST |
| 204 | No Content - Successful DELETE, PATCH |
| 400 | Bad Request - Validation error or business rule violation |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate key (item code, warehouse code, etc.) |
| 415 | Unsupported Media Type - Missing Content-Type: application/json |
| 500 | Internal Server Error |

## Error Response Format
```json
{
  "timestamp": "2024-01-15T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Insufficient stock. Available: 50, Requested: 100",
  "path": "/api/stock-issues"
}
```

## Swagger UI
Access interactive API documentation at: `http://localhost:8080/api/swagger-ui.html`