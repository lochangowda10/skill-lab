package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.InventoryBalanceDTO;
import com.warehouse.inventory.dto.LowStockItemDTO;
import com.warehouse.inventory.dto.DashboardStatsDTO;
import java.util.List;

public interface InventoryService {
    List<InventoryBalanceDTO> getStockBalances(Long warehouseId);
    List<InventoryBalanceDTO> getAllStockBalances();
    List<LowStockItemDTO> getLowStockItems(Long warehouseId);
    List<LowStockItemDTO> getLowStockItems();
    DashboardStatsDTO getDashboardStats();
    List<InventoryBalanceDTO> getStockBalanceByItem(Long itemId);
}