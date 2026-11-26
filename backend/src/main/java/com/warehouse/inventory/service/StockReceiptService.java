package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.StockReceiptDTO;
import java.util.List;

public interface StockReceiptService {
    List<StockReceiptDTO> getAllReceipts();
    List<StockReceiptDTO> getReceiptsByItemAndWarehouse(Long itemId, Long warehouseId);
    List<StockReceiptDTO> getReceiptsByDateRange(java.time.LocalDate start, java.time.LocalDate end);
    StockReceiptDTO getReceiptById(Long id);
    StockReceiptDTO getReceiptByNumber(String number);
    StockReceiptDTO createReceipt(StockReceiptDTO dto);
    StockReceiptDTO updateReceipt(Long id, StockReceiptDTO dto);
    void deleteReceipt(Long id);
}