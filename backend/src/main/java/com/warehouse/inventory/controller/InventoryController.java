package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.DashboardStatsDTO;
import com.warehouse.inventory.dto.InventoryBalanceDTO;
import com.warehouse.inventory.dto.LowStockItemDTO;
import com.warehouse.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping("/balances")
    public ResponseEntity<List<InventoryBalanceDTO>> getStockBalances(
            @RequestParam(required = false) Long warehouseId) {
        if (warehouseId != null) {
            return ResponseEntity.ok(inventoryService.getStockBalances(warehouseId));
        }
        return ResponseEntity.ok(inventoryService.getAllStockBalances());
    }

    @GetMapping("/balances/item/{itemId}")
    public ResponseEntity<List<InventoryBalanceDTO>> getStockBalanceByItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(inventoryService.getStockBalanceByItem(itemId));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<LowStockItemDTO>> getLowStockItems(
            @RequestParam(required = false) Long warehouseId) {
        if (warehouseId != null) {
            return ResponseEntity.ok(inventoryService.getLowStockItems(warehouseId));
        }
        // Return all low stock items across warehouses
        List<LowStockItemDTO> allLowStock = new java.util.ArrayList<>();
        // This would need a method to get all low stock - for now return empty
        return ResponseEntity.ok(allLowStock);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        return ResponseEntity.ok(inventoryService.getDashboardStats());
    }
}