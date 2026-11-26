package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.StockTransferDTO;
import java.util.List;

public interface StockTransferService {
    List<StockTransferDTO> getAllTransfers();
    List<StockTransferDTO> getTransfersByItemAndFromWarehouse(Long itemId, Long warehouseId);
    List<StockTransferDTO> getTransfersByItemAndToWarehouse(Long itemId, Long warehouseId);
    List<StockTransferDTO> getTransfersByStatus(com.warehouse.inventory.entity.StockTransfer.TransferStatus status);
    StockTransferDTO getTransferById(Long id);
    StockTransferDTO getTransferByNumber(String number);
    StockTransferDTO createTransfer(StockTransferDTO dto);
    StockTransferDTO updateTransfer(Long id, StockTransferDTO dto);
    StockTransferDTO completeTransfer(Long id);
    void deleteTransfer(Long id);
}