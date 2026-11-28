# Screenshots Documentation

This document lists the screenshots captured in `docs/screenshots/` for the Warehouse Inventory and Stock Movement System submission.

## Submission Screenshots Mapped to Rubric

| Rubric # | Requirement | Screenshot File(s) |
|----------|-------------|--------------------|
| **Screenshot 1** | **Project setup**: Angular and Spring Boot project structure, key folders and configuration files | `screenshots/00-project-setup-backend.png`, `screenshots/00-project-setup-frontend.png` |
| **Screenshot 2** | **Home / dashboard**: Main dashboard, stats cards, low-stock table, and navigation | `screenshots/01-dashboard.png` |
| **Screenshot 3** | **Create**: Valid create forms and newly saved records | `screenshots/03-item-form.png`, `screenshots/05-receipt-form.png`, `screenshots/06-issue-form-stock-check.png` |
| **Screenshot 4** | **Read / list**: Searchable records, detail page, and stock balances | `screenshots/02-items-list.png`, `screenshots/04-item-detail.png`, `screenshots/04-warehouses-list.png`, `screenshots/05-receipts-list.png`, `screenshots/06-issues-list.png`, `screenshots/07-inventory-balances.png` |
| **Screenshot 5** | **Update**: Existing record being edited | `screenshots/05-item-edit-form.png`, `screenshots/06-warehouse-edit-form.png` |
| **Screenshot 6** | **Delete / status**: Permitted delete/deactivate actions and transfer status workflow (`PENDING`, `IN_TRANSIT`, `COMPLETED`, `CANCELLED`) | `screenshots/07-items-list-with-actions.png`, `screenshots/08-transfers-list.png` |
| **Screenshot 7** | **API / backend**: REST API requests and responses (GET, POST, PUT, DELETE, and 400 validation) + Swagger UI | `screenshots/10-postman-api-evidence.png`, `screenshots/11-swagger-ui.png` |
| **Screenshot 8** | **Database**: MySQL tables, sample rows, foreign-key relationships, and `v_stock_balances` view | `screenshots/09-database-schema-evidence.png` |

## Re-capturing Screenshots

With Docker MySQL, Spring Boot backend (`http://localhost:8080/api`), and Angular frontend (`http://localhost:4200`) running, capture scripts can be run locally against the live application.
