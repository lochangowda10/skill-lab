# Test Cases - Warehouse Inventory System

**Project:** Warehouse Inventory and Stock Movement System  
**Date:** 2026-11-26  
**Team:** 4 Members  
**Submission Date:** 2026-11-28

---

## Test Environment
- **Backend:** Spring Boot 3.2.5 on Java 21 | `http://localhost:8080/api`
- **Frontend:** Angular 18 | `http://localhost:4200`
- **Database:** MySQL 8.0 (Docker) | `localhost:3306`
- **API Testing:** Postman Collection (`docs/postman_collection.json`)

---

## Test Case Categories

### 1. CRUD Operations (All Entities)

| ID | Module | Test Case | Steps | Expected Result | Status |
|----|--------|-----------|-------|-----------------|--------|
| TC-001 | Item | Create Valid Item | POST `/items` with valid JSON | 201 Created, item in DB | ☐ |
| TC-002 | Item | Get Item by ID | GET `/items/{id}` | 200 OK, correct item | ☐ |
| TC-003 | Item | Get All Items | GET `/items` | 200 OK, array of items | ☐ |
| TC-004 | Item | Update Item | PUT `/items/{id}` with valid JSON | 200 OK, updated in DB | ☐ |
| TC-005 | Item | Deactivate Item | PATCH `/items/{id}/deactivate` | 204 No Content, active=false | ☐ |
| TC-006 | Item | Delete Item | DELETE `/items/{id}` (no transactions) | 204 No Content, removed from DB | ☐ |
| TC-007 | Warehouse | Create Valid Warehouse | POST `/warehouses` with valid JSON | 201 Created | ☐ |
| TC-008 | Warehouse | Get Warehouse by ID | GET `/warehouses/{id}` | 200 OK | ☐ |
| TC-009 | Warehouse | Update Warehouse | PUT `/warehouses/{id}` | 200 OK | ☐ |
| TC-010 | Warehouse | Deactivate Warehouse | PATCH `/warehouses/{id}/deactivate` | 204 No Content | ☐ |
| TC-011 | Receipt | Create Receipt | POST `/stock-receipts` | 201 Created | ☐ |
| TC-012 | Receipt | Get Receipts | GET `/stock-receipts` | 200 OK, array | ☐ |
| TC-013 | Receipt | Update Receipt | PUT `/stock-receipts/{id}` | 200 OK | ☐ |
| TC-014 | Receipt | Delete Receipt | DELETE `/stock-receipts/{id}` | 204 No Content | ☐ |
| TC-015 | Issue | Create Issue | POST `/stock-issues` | 201 Created | ☐ |
| TC-016 | Issue | Get Issues | GET `/stock-issues` | 200 OK | ☐ |
| TC-017 | Issue | Update Issue | PUT `/stock-issues/{id}` | 200 OK | ☐ |
| TC-018 | Issue | Delete Issue | DELETE `/stock-issues/{id}` | 204 No Content | ☐ |
| TC-019 | Transfer | Create Transfer | POST `/stock-transfers` | 201 Created, PENDING | ☐ |
| TC-020 | Transfer | Get Transfers | GET `/stock-transfers` | 200 OK | ☐ |
| TC-021 | Transfer | Update Transfer | PUT `/stock-transfers/{id}` | 200 OK | ☐ |
| TC-022 | Transfer | Complete Transfer | PUT `/stock-transfers/{id}/complete` | 200 OK, COMPLETED | ☐ |
| TC-023 | Transfer | Delete Transfer | DELETE `/stock-transfers/{id}` (PENDING) | 204 No Content | ☐ |

---

### 2. Validation & Error Handling

| ID | Module | Test Case | Steps | Expected Result | Status |
|----|--------|-----------|-------|-----------------|--------|
| TV-001 | Item | Missing Required Fields | POST `/items` without itemCode | 400 Bad Request, validation errors | ☐ |
| TV-002 | Item | Duplicate Item Code | POST `/items` with existing code | 409 Conflict | ☐ |
| TV-003 | Item | Invalid Reorder Level | POST with negative reorderLevel | 400 Bad Request | ☐ |
| TV-004 | Item | Item Code Too Long | POST with >20 char code | 400 Bad Request | ☐ |
| TV-005 | Item | Invalid Item ID | GET `/items/99999` | 404 Not Found | ☐ |
| TV-006 | Warehouse | Duplicate Warehouse Code | POST with existing whs_code | 409 Conflict | ☐ |
| TV-007 | Receipt | Missing Quantity | POST without quantity | 400 Bad Request | ☐ |
| TV-008 | Receipt | Zero Quantity | POST with quantity: 0 | 400 Bad Request | ☐ |
| TV-009 | Issue | Missing IssuedTo | POST without issuedTo | 400 Bad Request | ☐ |
| TV-010 | Issue | Missing Purpose | POST without purpose | 400 Bad Request | ☐ |
| TV-011 | Transfer | Same From/To Warehouse | POST with from=to | 400 Bad Request | ☐ |
| TV-012 | Transfer | Invalid Status | POST with status=INVALID | 400 Bad Request | ☐ |
| TV-013 | Global | Invalid JSON Syntax | POST with malformed JSON | 400 Bad Request | ☐ |
| TV-014 | Global | Wrong Content-Type | POST without application/json | 415 Unsupported Media Type | ☐ |

---

### 3. Business Rules (Stock Logic)

| ID | Module | Test Case | Steps | Expected Result | Status |
|----|--------|-----------|-------|-----------------|--------|
| BR-001 | Stock | Receipt Increases Stock | 1. GET `/inventory/balances?warehouseId=1`<br>2. POST `/stock-receipts` (qty=50)<br>3. GET `/inventory/balances?warehouseId=1` | Stock increases by 50 | ☐ |
| BR-002 | Stock | Issue Decreases Stock | 1. GET balance<br>2. POST `/stock-issues` (qty=20)<br>3. GET balance | Stock decreases by 20 | ☐ |
| BR-003 | Stock | Issue > Available Stock | POST `/stock-issues` with qty > available | 400 Bad Request, "Insufficient stock" | ☐ |
| BR-004 | Stock | Transfer COMPLETED Updates Both | 1. Create PENDING transfer (qty=10)<br>2. PUT `/stock-transfers/{id}/complete`<br>3. Check source & dest balances | Source -10, Dest +10 | ☐ |
| BR-005 | Stock | Transfer PENDING No Stock Change | 1. Create PENDING transfer<br>2. Check balances immediately | No change in either warehouse | ☐ |
| BR-006 | Stock | Edit Receipt Recalculates | 1. Create receipt (qty=100)<br>2. PUT receipt (qty=150)<br>3. Check balance | Balance reflects 150 (not 100+150) | ☐ |
| BR-007 | Stock | Edit Issue Recalculates | 1. Create issue (qty=30)<br>2. PUT issue (qty=10)<br>3. Check balance | Balance reflects 10 (restored 20) | ☐ |
| BR-008 | Stock | Delete Receipt Reverses | 1. Create receipt (qty=50)<br>2. DELETE receipt<br>3. Check balance | Stock returns to pre-receipt level | ☐ |
| BR-009 | Stock | Delete Issue Restores | 1. Create issue (qty=20)<br>2. DELETE issue<br>3. Check balance | Stock restored by 20 | ☐ |
| BR-010 | Stock | Cannot Edit COMPLETED Transfer | PUT `/stock-transfers/{id}` (COMPLETED) | 400 Bad Request | ☐ |
| BR-011 | Stock | Cannot Delete COMPLETED Transfer | DELETE `/stock-transfers/{id}` (COMPLETED) | 400 Bad Request | ☐ |
| BR-012 | Stock | Negative Stock Prevention | Any operation causing negative stock | 400 Bad Request | ☐ |
| BR-013 | Stock | Low Stock Detection | GET `/inventory/low-stock` | Returns items at/below reorder level | ☐ |
| BR-014 | Stock | Dashboard Stats | GET `/inventory/dashboard` | Returns counts for all modules | ☐ |

---

### 4. Integration Scenarios

| ID | Scenario | Steps | Expected Result | Status |
|----|----------|-------|-----------------|--------|
| INT-001 | Full Cycle: Receipt → Issue → Balance | 1. Create item + warehouse<br>2. Receipt 100 units<br>3. Issue 30 units<br>4. Check balance = 70 | Balance correctly 70 | ☐ |
| INT-002 | Full Cycle: Transfer Complete | 1. Receipt 50 to WH1<br>2. Transfer 20 WH1→WH2 (COMPLETED)<br>3. Check WH1=30, WH2=20 | Both warehouses correct | ☐ |
| INT-003 | Multi-Item Warehouse | 1. Create 5 items<br>2. Receipts for all to WH1<br>3. GET `/inventory/balances?warehouseId=1` | All 5 items listed with correct qty | ☐ |
| INT-004 | Search & Filter | 1. Search items by name "Steel"<br>2. Filter receipts by date range<br>3. Filter transfers by status | Returns filtered results | ☐ |
| INT-005 | Cross-Warehouse Operations | 1. Receipts to WH1 & WH2<br>2. Transfers between them<br>3. Issues from both<br>4. All balances correct | All balances accurate | ☐ |

---

### 5. Frontend UI Tests (Angular)

| ID | Page | Test Case | Steps | Expected Result | Status |
|----|------|-----------|-------|-----------------|--------|
| UI-001 | Dashboard | Load Dashboard | Navigate to `/dashboard` | Shows stats cards, low-stock table | ☐ |
| UI-002 | Items | List Items | Navigate to `/items` | Table with search, pagination | ☐ |
| UI-003 | Items | Create Item | Click "Add" → Fill form → Submit | Item appears in list | ☐ |
| UI-004 | Items | Edit Item | Click edit → Modify → Save | Updated in list | ☐ |
| UI-005 | Items | Delete Item | Click delete → Confirm | Removed from list | ☐ |
| UI-006 | Warehouses | List Warehouses | Navigate to `/warehouses` | Table with search | ☐ |
| UI-007 | Receipts | Create Receipt | `/receipts/new` → Fill → Save | Receipt in list, stock updated | ☐ |
| UI-008 | Issues | Create Issue (Valid) | `/issues/new` → Valid qty → Save | Issue created, stock decreased | ☐ |
| UI-009 | Issues | Create Issue (Invalid) | `/issues/new` → Exceeds stock → Save | Error message, not created | ☐ |
| UI-010 | Transfers | Create & Complete | `/transfers/new` → Create → Complete | Source↓, Dest↑, status=COMPLETED | ☐ |
| UI-011 | Inventory | View Balances | `/inventory` → Select warehouse | Stock table with current qty | ☐ |
| UI-012 | Navigation | Navbar Links | Click all nav links | Routes correctly, no 404 | ☐ |
| UI-013 | Forms | Validation Messages | Submit empty forms | Field-level error messages | ☐ |
| UI-014 | Responsive | Mobile View | Resize to 375px width | Layout adapts, no horizontal scroll | ☐ |

---

### 6. Database Verification

| ID | Test | Query | Expected | Status |
|----|------|-------|----------|--------|
| DB-001 | Schema Exists | `SHOW TABLES` | 5 tables + view | ☐ |
| DB-002 | PK Constraints | `DESCRIBE items` | item_id PK | ☐ |
| DB-003 | FK Constraints | `DESCRIBE stock_receipts` | item_id, warehouse_id FK | ☐ |
| DB-004 | Unique Constraints | `SHOW INDEX FROM items` | Unique on item_code | ☐ |
| DB-005 | Check Constraints | `DESCRIBE stock_transfers` | status CHECK, whs CHECK | ☐ |
| DB-006 | Sample Data Loaded | `SELECT COUNT(*) FROM items` | ≥10 rows | ☐ |
| DB-007 | View Works | `SELECT * FROM v_stock_balances` | Returns calculated balances | ☐ |
| DB-008 | Flyway History | `SELECT * FROM flyway_schema_history` | 2 migrations (V1, V2) | ☐ |

---

### 7. API Documentation (Swagger)

| ID | Test | Steps | Expected | Status |
|----|------|-------|----------|--------|
| SW-001 | Swagger UI Loads | Open `http://localhost:8080/api/swagger-ui.html` | UI loads all endpoints | ☐ |
| SW-002 | Try It Out Works | Execute any GET from Swagger | Returns 200 + response | ☐ |
| SW-003 | Schemas Present | Check Models section | All DTOs/Entities documented | ☐ |

---

## Test Execution Checklist

| Phase | Description | Completed | Date |
|-------|-------------|-----------|------|
| 1 | Database Setup & Migrations | ☐ | |
| 2 | Backend Unit Tests (`mvn test`) | ☐ | |
| 3 | Backend Integration Tests (`mvn verify`) | ☐ | |
| 4 | Postman Collection Run | ☐ | |
| 5 | Business Rule Verification (BR-*) | ☐ | |
| 6 | Frontend Build (`ng build`) | ☐ | |
| 7 | Frontend Unit Tests (`ng test`) | ☐ | |
| 8 | E2E Manual Tests (UI-*) | ☐ | |
| 9 | Docker Compose Up & Smoke Tests | ☐ | |
| 10 | Swagger Documentation Review | ☐ | |
| 11 | Screenshots Captured (8 required) | ☐ | |

---

## Defect Tracking

| Defect ID | Module | Description | Severity | Status | Assigned To |
|-----------|--------|-------------|----------|--------|-------------|
| DEF-001 | | | | | |
| DEF-002 | | | | | |
| DEF-003 | | | | | |

---

## Sign-off

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Backend Lead | Lochan Gowda T M | | |
| Frontend Lead | Hanamaraddi Kanakannavar | | |
| Full Stack | Ganapathi Sai Srinivas | | |
| QA/DevOps | N Pavan | | |

---

**Note:** All test cases must pass before submission on 28th November 2026.