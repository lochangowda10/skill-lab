package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.StockIssueDTO;
import java.util.List;

public interface StockIssueService {
    List<StockIssueDTO> getAllIssues();
    List<StockIssueDTO> getIssuesByItemAndWarehouse(Long itemId, Long warehouseId);
    List<StockIssueDTO> getIssuesByDateRange(java.time.LocalDate start, java.time.LocalDate end);
    StockIssueDTO getIssueById(Long id);
    StockIssueDTO getIssueByNumber(String number);
    StockIssueDTO createIssue(StockIssueDTO dto);
    StockIssueDTO updateIssue(Long id, StockIssueDTO dto);
    void deleteIssue(Long id);
}