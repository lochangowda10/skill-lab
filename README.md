# Warehouse Inventory and Stock Movement System

[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://openjdk.java.net/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Angular](https://img.shields.io/badge/Angular-18-red.svg)](https://angular.io/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue.svg)](https://www.mysql.com/)
[![Maven](https://img.shields.io/badge/Maven-3.9+-red.svg)](https://maven.apache.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **Academic Project** - Skill Lab Submission | **Due:** 28th November 2026

A complete warehouse inventory management system built with **Spring Boot REST API** and **Angular 18 frontend**, featuring real-time stock tracking, receipt/issue/transfer workflows, and automated stock balance calculations.

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Angular 18    │────▶│  Spring Boot 3  │────▶│   MySQL 8.0     │
│   (Frontend)    │     │  (REST API)     │     │   (Database)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        ▼                       ▼                       ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Material UI    │     │  JPA/Hibernate  │     │  Flyway Migrations│
│  Reactive Forms │     │  Validation     │     │  Docker Compose │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## ✨ Features

### Core Modules
| Module | Description | API Endpoints |
|--------|-------------|---------------|
| **Item Master** | Manage items with code, name, category, unit, reorder level | `/api/items` |
| **Warehouse Master** | Manage warehouses with location, contact details | `/api/warehouses` |
| **Stock Receipt** | Record goods received (GRN) - increases stock | `/api/stock-receipts` |
| **Stock Issue** | Record goods issued - decreases stock with validation | `/api/stock-issues` |
| **Stock Transfer** | Inter-warehouse transfers (PENDING→COMPLETED) | `/api/stock-transfers` |
| **Inventory Dashboard** | Real-time stock balances, low-stock alerts | `/api/inventory` |

### Business Rules Implemented
- ✅ Stock balance calculated automatically from transactions (no direct edit)
- ✅ Issue/Transfer rejected if insufficient stock
- ✅ Completed transfers update both source & destination warehouses
- ✅ Edit/Delete transactions reverse original effect & reapply
- ✅ Negative stock prevention
- ✅ Unique constraints on business keys (item_code, receipt_number, etc.)

---

## 🚀 Quick Start

### Prerequisites
| Tool | Version | Install |
|------|---------|---------|
| Java | 17 LTS | [Oracle JDK](https://www.oracle.com/java/technologies/downloads/) / [Eclipse Temurin](https://adoptium.net/) |
| Maven | 3.9+ | Included as wrapper (`./mvnw`) |
| MySQL | 8.0 | [Download](https://dev.mysql.com/downloads/) or use Docker |
| Node.js | 20+ | [Download](https://nodejs.org/) |
| Angular CLI | 18+ | `npm install -g @angular/cli` |

### Option 1: Docker (Recommended)
```bash
# Clone repository
git clone https://github.com/lochangowda10/skill-lab.git
cd skill-lab

# Copy .env.example to .env and set MYSQL_ROOT_PASSWORD and MYSQL_PASSWORD

# Start all services
docker-compose up -d

# Services:
# - MySQL:     localhost:3307 (db: warehouse_inventory, user: warehouse_user)
# - Backend:   localhost:8080/api
# - Frontend:  localhost:4200
```

### Option 2: Local Development

**1. Database**
```bash
# Copy .env.example to .env and set both passwords before starting MySQL
docker-compose up -d mysql

# Or use local MySQL and update backend/src/main/resources/application.yml
```

**2. Backend**
```bash
cd backend
# Set MYSQL_PASSWORD in this shell to the value configured in .env
./mvnw spring-boot:run
# Runs on http://localhost:8080/api
# Swagger UI: http://localhost:8080/api/swagger-ui.html
```

**3. Frontend**
```bash
cd frontend
npm install
ng serve
# Runs on http://localhost:4200
```

---

## 📁 Project Structure

```
skill-lab/
├── backend/                          # Spring Boot REST API
│   ├── src/main/java/com/warehouse/inventory/
│   │   ├── controller/               # REST Controllers (6)
│   │   ├── service/                  # Service Interfaces (6)
│   │   │   └── impl/                 # Service Implementations
│   │   ├── repository/               # JPA Repositories (5)
│   │   ├── entity/                   # JPA Entities (5)
│   │   ├── dto/                      # Data Transfer Objects (8)
│   │   ├── mapper/                   # Entity↔DTO Mappers (5)
│   │   ├── exception/                # Global Exception Handling
│   │   └── config/                   # Configuration Classes
│   ├── src/main/resources/
│   │   ├── application.yml           # Configuration
│   │   └── db/migration/             # Flyway Migrations (V1-V3)
│   ├── pom.xml                       # Maven Dependencies
│   └── Dockerfile                    # Backend Container
│
├── frontend/                         # Angular 18 Application
│   ├── src/app/
│   │   ├── core/                     # Core Services, Interceptors
│   │   ├── features/                 # Feature Modules
│   │   │   ├── dashboard/
│   │   │   ├── items/
│   │   │   ├── warehouses/
│   │   │   ├── receipts/
│   │   │   ├── issues/
│   │   │   ├── transfers/
│   │   │   └── inventory/
│   │   ├── shared/                   # Shared Components, Models
│   │   └── app.routes.ts             # Routing Configuration
│   ├── package.json
│   ├── angular.json
│   └── tsconfig.json
│
├── docker-compose.yml                # Multi-container Orchestration
├── TEAM_ASSIGNMENTS.md               # Team Roles & Workflow
└── README.md                         # This file
```

---

## 🔌 API Reference

### Base URL: `http://localhost:8080/api`

### Items
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/items` | List all items (supports `?search=`) |
| GET | `/items/active` | List active items only |
| GET | `/items/{id}` | Get item by ID |
| GET | `/items/code/{code}` | Get item by code |
| POST | `/items` | Create new item |
| PUT | `/items/{id}` | Update item |
| DELETE | `/items/{id}` | Delete item |
| PATCH | `/items/{id}/deactivate` | Deactivate item |

### Warehouses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/warehouses` | List all warehouses (supports `?search=`) |
| GET | `/warehouses/active` | List active warehouses |
| GET | `/warehouses/{id}` | Get warehouse by ID |
| POST | `/warehouses` | Create warehouse |
| PUT | `/warehouses/{id}` | Update warehouse |
| DELETE | `/warehouses/{id}` | Delete warehouse |

### Stock Receipts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stock-receipts` | List receipts (filter: `itemId`, `warehouseId`, `startDate`, `endDate`) |
| GET | `/stock-receipts/{id}` | Get receipt by ID |
| POST | `/stock-receipts` | Create receipt (increases stock) |
| PUT | `/stock-receipts/{id}` | Update receipt (recalculates stock) |
| DELETE | `/stock-receipts/{id}` | Delete receipt (reverses stock) |

### Stock Issues
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stock-issues` | List issues (filter: `itemId`, `warehouseId`, `startDate`, `endDate`) |
| GET | `/stock-issues/{id}` | Get issue by ID |
| POST | `/stock-issues` | Create issue (validates stock, decreases) |
| PUT | `/stock-issues/{id}` | Update issue (revalidates stock) |
| DELETE | `/stock-issues/{id}` | Delete issue (restores stock) |

### Stock Transfers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stock-transfers` | List transfers (filter: `itemId`, `fromWarehouseId`, `toWarehouseId`, `status`) |
| GET | `/stock-transfers/{id}` | Get transfer by ID |
| POST | `/stock-transfers` | Create transfer (PENDING status) |
| PUT | `/stock-transfers/{id}` | Update transfer |
| PUT | `/stock-transfers/{id}/complete` | Complete transfer (updates both warehouses) |
| DELETE | `/stock-transfers/{id}` | Delete transfer (if not COMPLETED) |

### Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/inventory/balances` | Stock balances (optional `?warehouseId=`) |
| GET | `/inventory/balances/item/{itemId}` | Stock for specific item across warehouses |
| GET | `/inventory/low-stock` | Low stock items (optional `?warehouseId=`) |
| GET | `/inventory/dashboard` | Dashboard statistics |

---

## 📊 Database Schema

### Entity Relationship Diagram
```
┌─────────────┐       ┌──────────────────┐       ┌─────────────┐
│   Items     │◀──────│  StockReceipts   │──────▶│ Warehouses  │
│             │       │                  │       │             │
│ PK:item_id  │       │ PK:receipt_id    │       │ PK:whs_id   │
│ item_code   │       │ FK:item_id       │       │ whs_code    │
│ item_name   │       │ FK:warehouse_id  │       │ whs_name    │
│ category    │       │ receipt_date     │       │ address     │
│ unit        │       │ quantity         │       │ city        │
│ reorder_lvl │       │ ref_number       │       │ contact     │
└─────────────┘       └──────────────────┘       └─────────────┘
       ▲                                        ▲
       │                                        │
┌──────┴──────┐       ┌──────────────────┐       │
│ StockIssues │       │ StockTransfers   │───────┘
│             │       │                  │
│ PK:issue_id │       │ PK:transfer_id   │
│ FK:item_id  │       │ FK:item_id       │
│ FK:whs_id   │       │ FK:from_whs_id   │
│ issue_date  │       │ FK:to_whs_id     │
│ quantity    │       │ transfer_date    │
│ issued_to   │       │ quantity         │
│ purpose     │       │ status           │
└─────────────┘       └──────────────────┘
```

### Key Constraints
- **PK**: Auto-generated BIGINT IDs
- **FK**: All relationships enforced with `ON DELETE RESTRICT`
- **UK**: `item_code`, `warehouse_code`, `receipt_number`, `issue_number`, `transfer_number`
- **CK**: `from_warehouse_id != to_warehouse_id`, `status IN ('PENDING','IN_TRANSIT','COMPLETED','CANCELLED')`
- **Idx**: All FK columns + search columns indexed

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
./mvnw test
./mvnw verify  # Includes integration tests
```

### API Testing with Postman
1. Import `docs/postman_collection.json` (to be added)
2. Set environment variable `base_url = http://localhost:8080/api`
3. Run collection

### Test Scenarios (as per requirements)
| Scenario | Steps | Expected |
|----------|-------|----------|
| Create receipt → verify stock | POST `/stock-receipts` → GET `/inventory/balances` | Stock increases |
| Issue stock → verify decrease | POST `/stock-issues` → GET `/inventory/balances` | Stock decreases |
| Issue > available | POST `/stock-issues` with qty > stock | **400 Bad Request** |
| Complete transfer | POST `/stock-transfers` → PUT `/stock-transfers/{id}/complete` | Source↓, Dest↑ |
| Edit transaction | PUT `/stock-receipts/{id}` | Stock recalculated |
| Delete transaction | DELETE `/stock-issues/{id}` | Stock restored |

---

## 🐳 Docker Deployment

### Development
```bash
docker-compose up -d
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Production Build
```bash
# Backend
cd backend && ./mvnw clean package -DskipTests
docker build -t warehouse-backend:prod .

# Frontend
cd frontend && npm run build -- --configuration production
docker build -t warehouse-frontend:prod .
```

---

## 👥 Team

| Role | Member | GitHub | Responsibilities |
|------|--------|--------|------------------|
| **Backend Lead** | Lochan Gowda T M | [@lochangowda10](https://github.com/lochangowda10) | Entities, Services, Controllers, Stock Logic |
| **Frontend Lead** | Hanamaraddi Kanakannavar | — | Dashboard, Masters, Transactions, Routing |
| **Full Stack** | Ganapathi Sai Srinivas | — | Angular Services, API Integration, Testing |
| **QA / DevOps / Docs** | N Pavan | — | Postman, Test Cases, Docker, CI/CD, README |

See [TEAM_ASSIGNMENTS.md](TEAM_ASSIGNMENTS.md) for detailed workflow.

---

## 📝 Submission Checklist

- [x] Spring Boot REST API with Controller/Service/Repository layers
- [x] MySQL Schema with PK/FK, Unique Constraints, ER Diagram
- [x] CRUD for all 5 entities with business rule validation
- [x] Stock balance calculation (backend-driven, not user-editable)
- [x] Flyway Migrations (V1 Schema, V2 Sample Data, V3 Stock Balance View)
- [x] Docker Compose for MySQL + Backend + Frontend
- [x] Angular 18 + Material project structure
- [x] Team assignments documented
- [x] Angular UI implementation (all 7 modules complete)
- [x] Postman Collection (`docs/postman_collection.json`)
- [x] Test Case Document (`docs/TEST_CASES.md`)
- [x] Screenshots (8 required, in `docs/screenshots/`)
- [x] GitHub Actions CI/CD (passing)

---

## 📄 License

MIT License - Academic Project for Skill Lab Submission

---

## 🙋 Support

For issues, create a GitHub Issue or contact team members.

**Submission Date:** 28th November 2026  
**Course:** Skill Lab | **Team:** 4 Members