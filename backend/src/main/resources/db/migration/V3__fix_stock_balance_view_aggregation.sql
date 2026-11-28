CREATE OR REPLACE VIEW v_stock_balances AS
SELECT balances.*
FROM (
    SELECT
        i.item_id,
        i.item_code,
        i.item_name,
        i.unit,
        i.reorder_level,
        w.warehouse_id,
        w.warehouse_code,
        w.warehouse_name,
        COALESCE(sr.total_receipts, 0) AS total_receipts,
        COALESCE(si.total_issues, 0) AS total_issues,
        COALESCE(ti.total_transfers_in, 0) AS total_transfers_in,
        COALESCE(to_wh.total_transfers_out, 0) AS total_transfers_out,
        (COALESCE(sr.total_receipts, 0)
         - COALESCE(si.total_issues, 0)
         + COALESCE(ti.total_transfers_in, 0)
         - COALESCE(to_wh.total_transfers_out, 0)) AS current_stock
    FROM items i
    CROSS JOIN warehouses w
    LEFT JOIN (
        SELECT item_id, warehouse_id, SUM(quantity) AS total_receipts
        FROM stock_receipts
        GROUP BY item_id, warehouse_id
    ) sr ON sr.item_id = i.item_id AND sr.warehouse_id = w.warehouse_id
    LEFT JOIN (
        SELECT item_id, warehouse_id, SUM(quantity) AS total_issues
        FROM stock_issues
        GROUP BY item_id, warehouse_id
    ) si ON si.item_id = i.item_id AND si.warehouse_id = w.warehouse_id
    LEFT JOIN (
        SELECT item_id, to_warehouse_id AS warehouse_id, SUM(quantity) AS total_transfers_in
        FROM stock_transfers
        WHERE status = 'COMPLETED'
        GROUP BY item_id, to_warehouse_id
    ) ti ON ti.item_id = i.item_id AND ti.warehouse_id = w.warehouse_id
    LEFT JOIN (
        SELECT item_id, from_warehouse_id AS warehouse_id, SUM(quantity) AS total_transfers_out
        FROM stock_transfers
        WHERE status = 'COMPLETED'
        GROUP BY item_id, from_warehouse_id
    ) to_wh ON to_wh.item_id = i.item_id AND to_wh.warehouse_id = w.warehouse_id
    WHERE i.active = TRUE AND w.active = TRUE
) balances
WHERE balances.current_stock > 0 OR balances.total_receipts > 0;
