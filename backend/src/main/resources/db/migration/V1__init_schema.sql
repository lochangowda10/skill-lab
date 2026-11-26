-- Warehouse Inventory System - Initial Schema
-- Flyway Migration V1

CREATE DATABASE IF NOT EXISTS warehouse_inventory
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE warehouse_inventory;

-- Items table
CREATE TABLE items (
    item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_code VARCHAR(20) NOT NULL UNIQUE,
    item_name VARCHAR(100) NOT NULL,
    category VARCHAR(50),
    unit VARCHAR(20) NOT NULL,
    reorder_level INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_item_code (item_code),
    INDEX idx_item_active (active),
    INDEX idx_item_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Warehouses table
CREATE TABLE warehouses (
    warehouse_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    warehouse_code VARCHAR(20) NOT NULL UNIQUE,
    warehouse_name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    city VARCHAR(50),
    contact_person VARCHAR(100),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_warehouse_code (warehouse_code),
    INDEX idx_warehouse_active (active),
    INDEX idx_warehouse_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stock Receipts table
CREATE TABLE stock_receipts (
    receipt_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(30) NOT NULL UNIQUE,
    item_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    receipt_date DATE NOT NULL,
    quantity DECIMAL(13,3) NOT NULL,
    reference_number VARCHAR(50),
    remarks VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_receipt_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_receipt_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    INDEX idx_receipt_number (receipt_number),
    INDEX idx_receipt_item (item_id),
    INDEX idx_receipt_warehouse (warehouse_id),
    INDEX idx_receipt_date (receipt_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stock Issues table
CREATE TABLE stock_issues (
    issue_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_number VARCHAR(30) NOT NULL UNIQUE,
    item_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    issue_date DATE NOT NULL,
    quantity DECIMAL(13,3) NOT NULL,
    issued_to VARCHAR(100) NOT NULL,
    purpose VARCHAR(200) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_issue_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_issue_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    INDEX idx_issue_number (issue_number),
    INDEX idx_issue_item (item_id),
    INDEX idx_issue_warehouse (warehouse_id),
    INDEX idx_issue_date (issue_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Stock Transfers table
CREATE TABLE stock_transfers (
    transfer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transfer_number VARCHAR(30) NOT NULL UNIQUE,
    item_id BIGINT NOT NULL,
    from_warehouse_id BIGINT NOT NULL,
    to_warehouse_id BIGINT NOT NULL,
    transfer_date DATE NOT NULL,
    quantity DECIMAL(13,3) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    remarks VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_transfer_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_transfer_from_warehouse FOREIGN KEY (from_warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_transfer_to_warehouse FOREIGN KEY (to_warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT chk_different_warehouses CHECK (from_warehouse_id != to_warehouse_id),
    CONSTRAINT chk_transfer_status CHECK (status IN ('PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED')),
    INDEX idx_transfer_number (transfer_number),
    INDEX idx_transfer_item (item_id),
    INDEX idx_transfer_from_warehouse (from_warehouse_id),
    INDEX idx_transfer_to_warehouse (to_warehouse_id),
    INDEX idx_transfer_status (status),
    INDEX idx_transfer_date (transfer_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- View for current stock balances
CREATE OR REPLACE VIEW v_stock_balances AS
SELECT
    i.item_id,
    i.item_code,
    i.item_name,
    i.unit,
    i.reorder_level,
    w.warehouse_id,
    w.warehouse_code,
    w.warehouse_name,
    COALESCE(SUM(CASE WHEN sr.receipt_id IS NOT NULL THEN sr.quantity ELSE 0 END), 0) as total_receipts,
    COALESCE(SUM(CASE WHEN si.issue_id IS NOT NULL THEN si.quantity ELSE 0 END), 0) as total_issues,
    COALESCE(SUM(CASE WHEN st.transfer_id IS NOT NULL AND st.to_warehouse_id = w.warehouse_id AND st.status = 'COMPLETED' THEN st.quantity ELSE 0 END), 0) as total_transfers_in,
    COALESCE(SUM(CASE WHEN st.transfer_id IS NOT NULL AND st.from_warehouse_id = w.warehouse_id AND st.status = 'COMPLETED' THEN st.quantity ELSE 0 END), 0) as total_transfers_out,
    (COALESCE(SUM(CASE WHEN sr.receipt_id IS NOT NULL THEN sr.quantity ELSE 0 END), 0)
     - COALESCE(SUM(CASE WHEN si.issue_id IS NOT NULL THEN si.quantity ELSE 0 END), 0)
     + COALESCE(SUM(CASE WHEN st.transfer_id IS NOT NULL AND st.to_warehouse_id = w.warehouse_id AND st.status = 'COMPLETED' THEN st.quantity ELSE 0 END), 0)
     - COALESCE(SUM(CASE WHEN st.transfer_id IS NOT NULL AND st.from_warehouse_id = w.warehouse_id AND st.status = 'COMPLETED' THEN st.quantity ELSE 0 END), 0)) as current_stock
FROM items i
CROSS JOIN warehouses w
LEFT JOIN stock_receipts sr ON sr.item_id = i.item_id AND sr.warehouse_id = w.warehouse_id
LEFT JOIN stock_issues si ON si.item_id = i.item_id AND si.warehouse_id = w.warehouse_id
LEFT JOIN stock_transfers st ON st.item_id = i.item_id AND (st.from_warehouse_id = w.warehouse_id OR st.to_warehouse_id = w.warehouse_id)
WHERE i.active = TRUE AND w.active = TRUE
GROUP BY i.item_id, w.warehouse_id
HAVING current_stock > 0 OR total_receipts > 0;