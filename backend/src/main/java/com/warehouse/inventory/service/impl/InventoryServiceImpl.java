package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.*;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.repository.*;
import com.warehouse.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InventoryServiceImpl implements InventoryService {

    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockReceiptRepository receiptRepository;
    private final StockIssueRepository issueRepository;
    private final StockTransferRepository transferRepository;

    @Override
    public List<InventoryBalanceDTO> getStockBalances(Long warehouseId) {
        Warehouse warehouse = warehouseRepository.findById(warehouseId).orElse(null);
        String warehouseCode = warehouse != null ? warehouse.getWarehouseCode() : "";
        String warehouseName = warehouse != null ? warehouse.getWarehouseName() : "";
        List<Item> items = itemRepository.findByActiveTrue();
        List<InventoryBalanceDTO> balances = new ArrayList<>();

        for (Item item : items) {
            BigDecimal receipts = getTotalReceipts(item.getItemId(), warehouseId);
            BigDecimal issues = getTotalIssues(item.getItemId(), warehouseId);
            BigDecimal transfersIn = getTotalTransfersIn(item.getItemId(), warehouseId);
            BigDecimal transfersOut = getTotalTransfersOut(item.getItemId(), warehouseId);
            BigDecimal currentStock = receipts.subtract(issues).add(transfersIn).subtract(transfersOut);

            if (currentStock.compareTo(BigDecimal.ZERO) > 0 || receipts.compareTo(BigDecimal.ZERO) > 0 || transfersIn.compareTo(BigDecimal.ZERO) > 0) {
                balances.add(InventoryBalanceDTO.builder()
                        .itemId(item.getItemId())
                        .itemCode(item.getItemCode())
                        .itemName(item.getItemName())
                        .unit(item.getUnit())
                        .warehouseId(warehouseId)
                        .warehouseCode(warehouseCode)
                        .warehouseName(warehouseName)
                        .totalReceipts(receipts)
                        .totalIssues(issues)
                        .totalTransfersIn(transfersIn)
                        .totalTransfersOut(transfersOut)
                        .currentStock(currentStock)
                        .reorderLevel(item.getReorderLevel())
                        .isLowStock(currentStock.compareTo(BigDecimal.valueOf(item.getReorderLevel())) <= 0)
                        .build());
            }
        }
        return balances;
    }

    @Override
    public List<InventoryBalanceDTO> getAllStockBalances() {
        List<Warehouse> warehouses = warehouseRepository.findByActiveTrue();
        List<InventoryBalanceDTO> allBalances = new ArrayList<>();

        for (Warehouse warehouse : warehouses) {
            allBalances.addAll(getStockBalances(warehouse.getWarehouseId()));
        }
        return allBalances;
    }

    @Override
    public List<LowStockItemDTO> getLowStockItems(Long warehouseId) {
        Warehouse warehouse = warehouseRepository.findById(warehouseId).orElse(null);
        String warehouseCode = warehouse != null ? warehouse.getWarehouseCode() : "";
        String warehouseName = warehouse != null ? warehouse.getWarehouseName() : "";
        List<Item> items = itemRepository.findByActiveTrue();
        List<LowStockItemDTO> lowStockItems = new ArrayList<>();

        for (Item item : items) {
            BigDecimal currentStock = calculateStock(item.getItemId(), warehouseId);
            if (currentStock.compareTo(BigDecimal.valueOf(item.getReorderLevel())) <= 0) {
                lowStockItems.add(LowStockItemDTO.builder()
                        .itemId(item.getItemId())
                        .itemCode(item.getItemCode())
                        .itemName(item.getItemName())
                        .warehouseId(warehouseId)
                        .warehouseCode(warehouseCode)
                        .warehouseName(warehouseName)
                        .currentStock(currentStock)
                        .reorderLevel(item.getReorderLevel())
                        .shortage(BigDecimal.valueOf(item.getReorderLevel()).subtract(currentStock))
                        .build());
            }
        }
        return lowStockItems;
    }

    @Override
    public List<LowStockItemDTO> getLowStockItems() {
        List<LowStockItemDTO> allLowStock = new ArrayList<>();
        for (Warehouse warehouse : warehouseRepository.findByActiveTrue()) {
            allLowStock.addAll(getLowStockItems(warehouse.getWarehouseId()));
        }
        return allLowStock;
    }

    @Override
    public DashboardStatsDTO getDashboardStats() {
        long totalItems = itemRepository.countByActiveTrue();
        long totalWarehouses = warehouseRepository.countByActiveTrue();
        long totalReceipts = receiptRepository.count();
        long totalIssues = issueRepository.count();
        long totalTransfers = transferRepository.count();
        long pendingTransfers = transferRepository.countByStatus(StockTransfer.TransferStatus.PENDING);

        List<LowStockItemDTO> allLowStock = getLowStockItems();

        return DashboardStatsDTO.builder()
                .totalItems(totalItems)
                .totalWarehouses(totalWarehouses)
                .totalReceipts(totalReceipts)
                .totalIssues(totalIssues)
                .totalTransfers(totalTransfers)
                .pendingTransfers(pendingTransfers)
                .lowStockItems((long) allLowStock.size())
                .totalStockValue(0.0)
                .build();
    }

    @Override
    public List<InventoryBalanceDTO> getStockBalanceByItem(Long itemId) {
        List<Warehouse> warehouses = warehouseRepository.findByActiveTrue();
        List<InventoryBalanceDTO> balances = new ArrayList<>();

        for (Warehouse warehouse : warehouses) {
            BigDecimal receipts = getTotalReceipts(itemId, warehouse.getWarehouseId());
            BigDecimal issues = getTotalIssues(itemId, warehouse.getWarehouseId());
            BigDecimal transfersIn = getTotalTransfersIn(itemId, warehouse.getWarehouseId());
            BigDecimal transfersOut = getTotalTransfersOut(itemId, warehouse.getWarehouseId());
            BigDecimal currentStock = receipts.subtract(issues).add(transfersIn).subtract(transfersOut);

            Item item = itemRepository.findById(itemId).orElse(null);
            if (item != null && (currentStock.compareTo(BigDecimal.ZERO) > 0 || receipts.compareTo(BigDecimal.ZERO) > 0)) {
                balances.add(InventoryBalanceDTO.builder()
                        .itemId(item.getItemId())
                        .itemCode(item.getItemCode())
                        .itemName(item.getItemName())
                        .unit(item.getUnit())
                        .warehouseId(warehouse.getWarehouseId())
                        .warehouseCode(warehouse.getWarehouseCode())
                        .warehouseName(warehouse.getWarehouseName())
                        .totalReceipts(receipts)
                        .totalIssues(issues)
                        .totalTransfersIn(transfersIn)
                        .totalTransfersOut(transfersOut)
                        .currentStock(currentStock)
                        .reorderLevel(item.getReorderLevel())
                        .isLowStock(currentStock.compareTo(BigDecimal.valueOf(item.getReorderLevel())) <= 0)
                        .build());
            }
        }
        return balances;
    }

    private BigDecimal getTotalReceipts(Long itemId, Long warehouseId) {
        return receiptRepository.getTotalReceiptsByItemAndWarehouse(itemId, warehouseId) != null
                ? receiptRepository.getTotalReceiptsByItemAndWarehouse(itemId, warehouseId) : BigDecimal.ZERO;
    }

    private BigDecimal getTotalIssues(Long itemId, Long warehouseId) {
        return issueRepository.getTotalIssuesByItemAndWarehouse(itemId, warehouseId) != null
                ? issueRepository.getTotalIssuesByItemAndWarehouse(itemId, warehouseId) : BigDecimal.ZERO;
    }

    private BigDecimal getTotalTransfersOut(Long itemId, Long warehouseId) {
        return transferRepository.getTotalTransfersOutByItemAndWarehouse(itemId, warehouseId) != null
                ? transferRepository.getTotalTransfersOutByItemAndWarehouse(itemId, warehouseId) : BigDecimal.ZERO;
    }

    private BigDecimal getTotalTransfersIn(Long itemId, Long warehouseId) {
        return transferRepository.getTotalTransfersInByItemAndWarehouse(itemId, warehouseId) != null
                ? transferRepository.getTotalTransfersInByItemAndWarehouse(itemId, warehouseId) : BigDecimal.ZERO;
    }

    private BigDecimal calculateStock(Long itemId, Long warehouseId) {
        return getTotalReceipts(itemId, warehouseId)
                .subtract(getTotalIssues(itemId, warehouseId))
                .add(getTotalTransfersIn(itemId, warehouseId))
                .subtract(getTotalTransfersOut(itemId, warehouseId));
    }
}