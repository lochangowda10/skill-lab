# Team Assignments - Warehouse Inventory System

## Team Members & Roles

| Member | GitHub Username | Role | Responsibilities |
|--------|----------------|------|-----------------|
| **Lochan Gowda T M** | lochangowda10 | **Backend Lead** | Entities, Repositories, Services, Controllers, Stock balance logic, Business rules |
| **Hanamaraddi Kanakannavar** | [add username] | **Frontend Lead** | Angular components, Dashboard, Master pages (Item/Warehouse), Transaction pages (Receipt/Issue/Transfer), Routing, Forms |
| **Ganapathi Sai Srinivas** | [add username] | **Full Stack / Integration** | Angular Services (HttpClient), API Integration, Stock calculation verification, Cross-module testing |
| **N Pavan** | [add username] | **QA / DevOps / Docs** | Postman collection, Test cases, Docker setup, GitHub Actions CI/CD, README, ER diagrams, Screenshots |

---

## Module Ownership

### Backend (Spring Boot - Java 17)
- **Lochan**: `Item`, `Warehouse`, `StockReceipt`, `StockIssue`, `StockTransfer` entities & repositories
- **Lochan**: `InventoryService` (stock balance calculations, low-stock alerts)
- **Lochan**: All REST Controllers (`/api/items`, `/api/warehouses`, `/api/stock-receipts`, `/api/stock-issues`, `/api/stock-transfers`, `/api/inventory`)
- **Ganapathi**: Service layer tests, Integration tests

### Frontend (Angular 18+)
- **Hanamaraddi**: 
  - `DashboardComponent` - counts, low-stock alerts, movement summaries
  - `ItemListComponent`, `ItemFormComponent`, `ItemDetailComponent`
  - `WarehouseListComponent`, `WarehouseFormComponent`, `WarehouseDetailComponent`
- **Hanamaraddi**: 
  - `ReceiptListComponent`, `ReceiptFormComponent`, `ReceiptDetailComponent`
  - `IssueListComponent`, `IssueFormComponent`, `IssueDetailComponent`
  - `TransferListComponent`, `TransferFormComponent`, `TransferDetailComponent`
  - `InventoryBalanceComponent` - stock by warehouse
- **Ganapathi**: All Angular Services (`item.service.ts`, `warehouse.service.ts`, `stock-receipt.service.ts`, `stock-issue.service.ts`, `stock-transfer.service.ts`, `inventory.service.ts`)
- **Ganapathi**: HTTP interceptors, error handling, loading states

### Database & DevOps
- **Pavan**: MySQL schema (Flyway migrations), Docker Compose, Sample data
- **Pavan**: GitHub Actions CI/CD (build, test, deploy)
- **Pavan**: Postman collection (`postman_collection.json`)
- **Pavan**: Test cases document (`TEST_CASES.md`), README.md

---

## Git Workflow

```
main branch (protected)
  ↑
feature/item-master (Hanamaraddi)
feature/warehouse-master (Hanamaraddi)
feature/receipt-transactions (Ganapathi)
feature/issue-transactions (Ganapathi)
feature/transfer-transactions (Ganapathi)
feature/inventory-dashboard (Hanamaraddi)
feature/backend-services (Lochan)
feature/stock-logic (Lochan)
feature/docker-ci (Pavan)
feature/docs-tests (Pavan)
```

### Branch Naming
- `feature/<module>-<description>` - new features
- `fix/<issue>-<description>` - bug fixes
- `docs/<description>` - documentation updates

### Commit Message Format
```
<type>(<scope>): <subject>

<body>

<footer>
```
Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Example:
```
feat(item): add item master CRUD endpoints

- Added Item entity with validation
- Created ItemRepository with search
- Implemented ItemService and ItemController
- Added Flyway migration for items table

Closes #1
```

---

## Development Setup

### Prerequisites
- Java 17
- Node.js 20+ & npm
- Angular CLI 18+ (`npm install -g @angular/cli`)
- Docker & Docker Compose
- MySQL 8.0 (or use Docker)

### Backend
```bash
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080/api
# Swagger UI: http://localhost:8080/api/swagger-ui.html
```

### Frontend
```bash
cd frontend
npm install
ng serve
# Runs on http://localhost:4200
```

### Database (Docker)
```bash
docker-compose up -d mysql
# MySQL on localhost:3307, db: warehouse_inventory, user: warehouse_user
# Configure MYSQL_ROOT_PASSWORD and MYSQL_PASSWORD in an untracked .env file before starting Docker.
```

---

## API Endpoints Summary

| Module | Endpoints |
|--------|-----------|
| Items | GET/POST `/api/items`, GET/PUT/DELETE `/api/items/{id}` |
| Warehouses | GET/POST `/api/warehouses`, GET/PUT/DELETE `/api/warehouses/{id}` |
| Stock Receipts | GET/POST `/api/stock-receipts`, GET/PUT/DELETE `/api/stock-receipts/{id}` |
| Stock Issues | GET/POST `/api/stock-issues`, GET/PUT/DELETE `/api/stock-issues/{id}` |
| Stock Transfers | GET/POST `/api/stock-transfers`, GET/PUT/DELETE `/api/stock-transfers/{id}`, PUT `/api/stock-transfers/{id}/complete` |
| Inventory | GET `/api/inventory/balances?warehouseId={id}`, GET `/api/inventory/low-stock` |

---

## Submission Checklist (Due: 28th)

- [ ] Spring Boot backend with all CRUD + stock logic
- [ ] Angular frontend with all pages
- [ ] MySQL schema + sample data (Flyway)
- [ ] Docker Compose for MySQL
- [ ] GitHub Actions CI/CD
- [ ] Postman collection
- [ ] Test cases (CRUD + business rules)
- [ ] README with setup instructions
- [ ] Screenshots (8 required)
- [ ] ER diagram
- [ ] Source code pushed to GitHub

---

## Communication

- Daily standup: 10 min sync on progress/blockers
- PR reviews: Required 1 approval before merge
- Main branch: Direct pushes blocked, use PRs
- Issues: Use GitHub Issues for task tracking

---

**Next Steps:**
1. Each member clones repo: `git clone https://github.com/lochangowda10/skill-lab.git`
2. Create feature branches for your modules
3. Start implementation
4. Push daily, create PRs for review

**Questions?** Create a GitHub Discussion or tag @lochangowda10 in Issues.