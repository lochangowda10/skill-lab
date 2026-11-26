-- Warehouse Inventory System - Sample Data
-- Flyway Migration V2

USE warehouse_inventory;

-- Insert sample items
INSERT INTO items (item_code, item_name, category, unit, reorder_level, active) VALUES
('ITM-001', 'Steel Pipes 2 inch', 'Raw Materials', 'MTR', 50, TRUE),
('ITM-002', 'Cement Bags 50kg', 'Raw Materials', 'BAG', 100, TRUE),
('ITM-003', 'Electrical Wire 2.5mm', 'Electrical', 'MTR', 200, TRUE),
('ITM-004', 'PVC Pipes 4 inch', 'Plumbing', 'MTR', 30, TRUE),
('ITM-005', 'Paint White 20L', 'Finishing', 'CAN', 20, TRUE),
('ITM-006', 'Tiles Ceramic 60x60', 'Finishing', 'SQM', 50, TRUE),
('ITM-007', 'Sand River 1 CFT', 'Raw Materials', 'CFT', 500, TRUE),
('ITM-008', 'Aggregate 20mm 1 CFT', 'Raw Materials', 'CFT', 300, TRUE),
('ITM-009', 'Waterproofing Membrane', 'Waterproofing', 'MTR', 15, TRUE),
('ITM-010', 'Adhesive Tile 20kg', 'Finishing', 'BAG', 40, TRUE);

-- Insert sample warehouses
INSERT INTO warehouses (warehouse_code, warehouse_name, address, city, contact_person, active) VALUES
('WH-001', 'Main Warehouse - North', '123 Industrial Area, Sector 5', 'Bangalore', 'Rajesh Kumar', TRUE),
('WH-002', 'Secondary Warehouse - South', '456 Commercial Zone, Phase 2', 'Bangalore', 'Priya Sharma', TRUE),
('WH-003', 'Distribution Center - East', '789 Logistics Park, Block A', 'Chennai', 'Arun Patel', TRUE),
('WH-004', 'Cold Storage - West', '321 Food Park, Unit 10', 'Mumbai', 'Sunita Reddy', TRUE);

-- Insert sample stock receipts
INSERT INTO stock_receipts (receipt_number, item_id, warehouse_id, receipt_date, quantity, reference_number, remarks) VALUES
('GRN-2024-001', 1, 1, '2024-01-15', 100.000, 'PO-2024-001', 'Initial stock receipt'),
('GRN-2024-002', 2, 1, '2024-01-15', 500.000, 'PO-2024-002', 'Cement delivery'),
('GRN-2024-003', 3, 1, '2024-01-16', 1000.000, 'PO-2024-003', 'Electrical wire roll'),
('GRN-2024-004', 1, 2, '2024-01-17', 50.000, 'PO-2024-004', 'Transfer to south warehouse'),
('GRN-2024-005', 4, 1, '2024-01-18', 200.000, 'PO-2024-005', 'PVC pipes'),
('GRN-2024-006', 5, 1, '2024-01-19', 100.000, 'PO-2024-006', 'Paint stock'),
('GRN-2024-007', 6, 2, '2024-01-20', 200.000, 'PO-2024-007', 'Ceramic tiles'),
('GRN-2024-008', 7, 1, '2024-01-21', 1000.000, 'PO-2024-008', 'Sand bulk'),
('GRN-2024-009', 8, 1, '2024-01-22', 500.000, 'PO-2024-009', 'Aggregate'),
('GRN-2024-010', 9, 3, '2024-01-23', 50.000, 'PO-2024-010', 'Waterproofing membrane');

-- Insert sample stock issues
INSERT INTO stock_issues (issue_number, item_id, warehouse_id, issue_date, quantity, issued_to, purpose) VALUES
('ISU-2024-001', 1, 1, '2024-01-20', 20.000, 'Project Alpha', 'Construction site A'),
('ISU-2024-002', 2, 1, '2024-01-21', 50.000, 'Project Beta', 'Foundation work'),
('ISU-2024-003', 3, 1, '2024-01-22', 100.000, 'Electrical Dept', 'Wiring project'),
('ISU-2024-004', 4, 1, '2024-01-23', 30.000, 'Plumbing Team', 'Pipe installation'),
('ISU-2024-005', 5, 1, '2024-01-24', 10.000, 'Painting Team', 'Wall painting'),
('ISU-2024-006', 1, 2, '2024-01-25', 10.000, 'Project Gamma', 'Site B piping'),
('ISU-2024-007', 7, 1, '2024-01-26', 200.000, 'Concrete Team', 'Mixing concrete'),
('ISU-2024-008', 8, 1, '2024-01-27', 100.000, 'Road Team', 'Road construction');

-- Insert sample stock transfers
INSERT INTO stock_transfers (transfer_number, item_id, from_warehouse_id, to_warehouse_id, transfer_date, quantity, status, remarks) VALUES
('TRF-2024-001', 1, 1, 2, '2024-01-28', 25.000, 'COMPLETED', 'Transfer steel pipes to south warehouse'),
('TRF-2024-002', 2, 1, 3, '2024-01-29', 100.000, 'COMPLETED', 'Transfer cement to east distribution'),
('TRF-2024-003', 4, 1, 2, '2024-01-30', 15.000, 'PENDING', 'PVC pipes requested by south'),
('TRF-2024-004', 6, 2, 1, '2024-01-31', 20.000, 'IN_TRANSIT', 'Tiles return to main warehouse'),
('TRF-2024-005', 3, 1, 3, '2024-02-01', 50.000, 'PENDING', 'Electrical wire for new project');