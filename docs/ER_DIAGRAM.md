# Entity Relationship Diagram

## Warehouse Inventory System - Database Schema

```mermaid
erDiagram
    ITEM ||--o{ STOCK_RECEIPT : "receives"
    ITEM ||--o{ STOCK_ISSUE : "issues"
    ITEM ||--o{ STOCK_TRANSFER : "transfers_from"
    ITEM ||--o{ STOCK_TRANSFER : "transfers_to"
    WAREHOUSE ||--o{ STOCK_RECEIPT : "stores"
    WAREHOUSE ||--o{ STOCK_ISSUE : "issues_from"
    WAREHOUSE ||--o{ STOCK_TRANSFER : "transfers_from"
    WAREHOUSE ||--o{ STOCK_TRANSFER : "transfers_to"

    ITEM {
        BIGINT item_id PK
        VARCHAR(20) item_code UK
        VARCHAR(100) item_name
        VARCHAR(50) category
        VARCHAR(20) unit
        INT reorder_level
        BOOLEAN active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    WAREHOUSE {
        BIGINT warehouse_id PK
        VARCHAR(20) warehouse_code UK
        VARCHAR(100) warehouse_name
        VARCHAR(255) address
        VARCHAR(50) city
        VARCHAR(100) contact_person
        BOOLEAN active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    STOCK_RECEIPT {
        BIGINT receipt_id PK
        VARCHAR(30) receipt_number UK
        BIGINT item_id FK
        BIGINT warehouse_id FK
        DATE receipt_date
        DECIMAL(13,3) quantity
        VARCHAR(50) reference_number
        VARCHAR(500) remarks
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    STOCK_ISSUE {
        BIGINT issue_id PK
        VARCHAR(30) issue_number UK
        BIGINT item_id FK
        BIGINT warehouse_id FK
        DATE issue_date
        DECIMAL(13,3) quantity
        VARCHAR(100) issued_to
        VARCHAR(200) purpose
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    STOCK_TRANSFER {
        BIGINT transfer_id PK
        VARCHAR(30) transfer_number UK
        BIGINT item_id FK
        BIGINT from_warehouse_id FK
        BIGINT to_warehouse_id FK
        DATE transfer_date
        DECIMAL(13,3) quantity
        VARCHAR(20) status
        VARCHAR(500) remarks
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    V_STOCK_BALANCES {
        BIGINT item_id
        VARCHAR(20) item_code
        VARCHAR(100) item_name
        VARCHAR(20) unit
        INT reorder_level
        BIGINT warehouse_id
        VARCHAR(20) warehouse_code
        VARCHAR(100) warehouse_name
        DECIMAL(13,3) total_receipts
        DECIMAL(13,3) total_issues
        DECIMAL(13,3) total_transfers_in
        DECIMAL(13,3) total_transfers_out
        DECIMAL(13,3) current_stock
    }
```

## Table Relationships

| Table | Relationship | Related Table | Type |
|-------|--------------|---------------|------|
| items | 1:N | stock_receipts | One item has many receipts |
| items | 1:N | stock_issues | One item has many issues |
| items | 1:N | stock_transfers (from) | One item has many outgoing transfers |
| items | 1:N | stock_transfers (to) | One item has many incoming transfers |
| warehouses | 1:N | stock_receipts | One warehouse has many receipts |
| warehouses | 1:N | stock_issues | One warehouse has many issues |
| warehouses | 1:N | stock_transfers (from) | One warehouse has many outgoing transfers |
| warehouses | 1:N | stock_transfers (to) | One warehouse has many incoming transfers |

## Key Constraints

1. **Unique Constraints**:
   - `items.item_code` - Unique item identifier
   - `items.item_id` - Primary key
   - `warehouses.warehouse_code` - Unique warehouse identifier
   - `warehouses.warehouse_id` - Primary key
   - `stock_receipts.receipt_number` - Unique receipt number
   - `stock_issues.issue_number` - Unique issue number
   - `stock_transfers.transfer_number` - Unique transfer number

2. **Foreign Key Constraints**:
   - `stock_receipts.item_id` → `items.item_id`
   - `stock_receipts.warehouse_id` → `warehouses.warehouse_id`
   - `stock_issues.item_id` → `items.item_id`
   - `stock_issues.warehouse_id` → `warehouses.warehouse_id`
   - `stock_transfers.item_id` → `items.item_id`
   - `stock_transfers.from_warehouse_id` → `warehouses.warehouse_id`
   - `stock_transfers.to_warehouse_id` → `warehouses.warehouse_id`

3. **Check Constraints**:
   - `stock_transfers`: `from_warehouse_id != to_warehouse_id`
   - `stock_transfers.status` IN ('PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED')

4. **Indexes**:
   - `items`: idx_item_code, idx_item_active, idx_item_category
   - `warehouses`: idx_warehouse_code, idx_warehouse_active, idx_warehouse_city
   - `stock_receipts`: idx_receipt_number, idx_receipt_item, idx_receipt_warehouse, idx_receipt_date
   - `stock_issues`: idx_issue_number, idx_issue_item, idx_issue_warehouse, idx_issue_date
   - `stock_transfers`: idx_transfer_number, idx_transfer_item, idx_transfer_from_wh, idx_transfer_to_wh, idx_transfer_status, idx_transfer_date