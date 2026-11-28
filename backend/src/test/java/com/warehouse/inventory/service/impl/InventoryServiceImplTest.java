package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.LowStockItemDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InventoryServiceImplTest {

    @Mock
    private ItemRepository itemRepository;
    @Mock
    private WarehouseRepository warehouseRepository;
    @Mock
    private StockReceiptRepository receiptRepository;
    @Mock
    private StockIssueRepository issueRepository;
    @Mock
    private StockTransferRepository transferRepository;

    @InjectMocks
    private InventoryServiceImpl inventoryService;

    @Test
    void includesZeroStockItemsAtOrBelowReorderLevel() {
        Item item = Item.builder()
                .itemId(1L)
                .itemCode("ITEM-1")
                .itemName("Zero stock item")
                .reorderLevel(4)
                .build();
        Warehouse warehouse = Warehouse.builder()
                .warehouseId(2L)
                .warehouseCode("WH-1")
                .warehouseName("Main warehouse")
                .build();

        when(itemRepository.findByActiveTrue()).thenReturn(List.of(item));
        when(warehouseRepository.findById(2L)).thenReturn(Optional.of(warehouse));
        when(receiptRepository.getTotalReceiptsByItemAndWarehouse(1L, 2L)).thenReturn(BigDecimal.ZERO);
        when(issueRepository.getTotalIssuesByItemAndWarehouse(1L, 2L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersInByItemAndWarehouse(1L, 2L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersOutByItemAndWarehouse(1L, 2L)).thenReturn(BigDecimal.ZERO);

        List<LowStockItemDTO> lowStock = inventoryService.getLowStockItems(2L);

        assertEquals(1, lowStock.size());
        assertEquals(BigDecimal.ZERO, lowStock.get(0).getCurrentStock());
        assertEquals(BigDecimal.valueOf(4), lowStock.get(0).getShortage());
    }
}
