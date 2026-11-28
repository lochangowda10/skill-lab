# Screenshots Documentation

This document lists the 8 required screenshots for the Warehouse Inventory System project submission.

## Required Screenshots (8 Total)

### 1. Dashboard View
**File**: `screenshots/01-dashboard.png`
**Description**: Main dashboard showing stats cards (Total Items, Warehouses, Receipts, Issues, Transfers, Pending Transfers, Low Stock Count), low stock items table, and quick action buttons.

### 2. Items List View
**File**: `screenshots/02-items-list.png`
**Description**: Items page with search functionality, pagination, and table showing item code, name, category, unit, reorder level, and status with edit/delete actions.

### 3. Create/Edit Item Form
**File**: `screenshots/03-item-form.png`
**Description**: Item form dialog/page showing fields for item code, name, category, unit, reorder level with validation messages.

### 4. Warehouses List View
**File**: `screenshots/04-warehouses-list.png`
**Description**: Warehouses page with search, pagination, and table showing warehouse code, name, city, contact person, status with view/edit/delete actions.

### 5. Stock Receipts - Create Receipt
**File**: `screenshots/05-receipt-form.png`
**Description**: Create receipt form showing fields for receipt number, item selection, warehouse selection, date, quantity, reference number, and remarks.

### 6. Stock Issues - Create Issue (with Stock Check)
**File**: `screenshots/06-issue-form-stock-check.png`
**Description**: Create issue form with stock availability check - shows available stock, validates quantity doesn't exceed available, fields for issue number, item, warehouse, date, quantity, issued to, purpose.

### 7. Inventory Balances View
**File**: `screenshots/07-inventory-balances.png`
**Description**: Inventory page showing stock balances table with warehouse filter, columns for item code, name, warehouse, current stock, receipts, issues, transfers in/out, reorder level, low stock indicator.

### 8. Stock Transfers - List & Complete
**File**: `screenshots/08-transfers-list.png`
**Description**: Transfers page showing all transfers with status badges (PENDING, IN_TRANSIT, COMPLETED, CANCELLED), complete transfer action for PENDING transfers, filter by status.

---

## Placeholder Locations

```
docs/
├── screenshots/
│   ├── 01-dashboard.png
│   ├── 02-items-list.png
│   ├── 03-item-form.png
│   ├── 04-warehouses-list.png
│   ├── 05-receipt-form.png
│   ├── 06-issue-form.png
│   ├── 07-inventory-balances.png
│   └── 08-transfers-list.png
```

## How to Capture Screenshots

1. Start the application:
   ```bash
   docker-compose up -d
   ```

2. Access frontend: `http://localhost:4200`

3. Navigate to each page and capture screenshot (1920x1080 recommended)

4. Save PNG files to `docs/screenshots/` directory

---

## Additional Screenshots (Optional)

| # | View | Description |
|---|------|-------------|
| 9 | Receipts List | All receipts with filters |
| 10 | Issues List | All issues with filters |
| 11 | Transfer Form | Create new transfer form |
| 12 | Low Stock Alert | Dashboard with low stock highlighted |
| 13 | Swagger UI | API documentation at `/api/swagger-ui.html` |
| 14 | Mobile View | Responsive layout at 375px width |

---

**Note**: All 8 required screenshots must be captured and placed in `docs/screenshots/` before project submission on 2026-11-28.