package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.StockIssueDTO;
import com.warehouse.inventory.dto.StockReceiptDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockIssue;
import com.warehouse.inventory.entity.StockReceipt;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.BusinessRuleException;
import com.warehouse.inventory.mapper.StockIssueMapper;
import com.warehouse.inventory.mapper.StockReceiptMapper;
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
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StockMovementStockValidationTest {

    @Mock
    private StockReceiptRepository receiptRepository;
    @Mock
    private StockIssueRepository issueRepository;
    @Mock
    private StockTransferRepository transferRepository;
    @Mock
    private ItemRepository itemRepository;
    @Mock
    private WarehouseRepository warehouseRepository;
    @Mock
    private StockReceiptMapper receiptMapper;
    @Mock
    private StockIssueMapper issueMapper;

    @InjectMocks
    private StockReceiptServiceImpl receiptService;
    @InjectMocks
    private StockIssueServiceImpl issueService;

    @Test
    void updateReceiptRejectsRemovingQuantityThatWouldMakeOriginalStockNegative() {
        Item originalItem = item(1L);
        Warehouse originalWarehouse = warehouse(1L);
        StockReceipt receipt = receipt(originalItem, originalWarehouse, "5");
        when(receiptRepository.findById(10L)).thenReturn(Optional.of(receipt));
        when(itemRepository.findById(2L)).thenReturn(Optional.of(item(2L)));
        when(warehouseRepository.findById(2L)).thenReturn(Optional.of(warehouse(2L)));
        when(receiptRepository.getTotalReceiptsByItemAndWarehouse(1L, 1L)).thenReturn(decimal("5"));
        when(issueRepository.getTotalIssuesByItemAndWarehouse(1L, 1L)).thenReturn(decimal("3"));
        when(transferRepository.getTotalTransfersOutByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersInByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);

        assertThrows(BusinessRuleException.class, () -> receiptService.updateReceipt(10L,
                StockReceiptDTO.builder().receiptNumber("R-10").itemId(2L).warehouseId(2L)
                        .receiptDate(LocalDate.now()).quantity(decimal("1")).build()));

        verify(receiptRepository, never()).save(receipt);
    }

    @Test
    void updateReceiptRejectsAdditionThatLeavesNewStockNegative() {
        when(receiptRepository.findById(10L)).thenReturn(Optional.of(receipt(item(1L), warehouse(1L), "5")));
        when(itemRepository.findById(2L)).thenReturn(Optional.of(item(2L)));
        when(warehouseRepository.findById(2L)).thenReturn(Optional.of(warehouse(2L)));
        when(receiptRepository.getTotalReceiptsByItemAndWarehouse(1L, 1L)).thenReturn(decimal("5"));
        when(issueRepository.getTotalIssuesByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersOutByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersInByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);
        when(receiptRepository.getTotalReceiptsByItemAndWarehouse(2L, 2L)).thenReturn(BigDecimal.ZERO);
        when(issueRepository.getTotalIssuesByItemAndWarehouse(2L, 2L)).thenReturn(decimal("2"));
        when(transferRepository.getTotalTransfersOutByItemAndWarehouse(2L, 2L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersInByItemAndWarehouse(2L, 2L)).thenReturn(BigDecimal.ZERO);

        assertThrows(BusinessRuleException.class, () -> receiptService.updateReceipt(10L,
                StockReceiptDTO.builder().receiptNumber("R-10").itemId(2L).warehouseId(2L)
                        .receiptDate(LocalDate.now()).quantity(decimal("1")).build()));

        verify(receiptRepository, never()).save(org.mockito.ArgumentMatchers.any(StockReceipt.class));
    }

    @Test
    void deleteReceiptRejectsRemovingQuantityThatWouldMakeStockNegative() {
        StockReceipt receipt = receipt(item(1L), warehouse(1L), "5");
        when(receiptRepository.findById(10L)).thenReturn(Optional.of(receipt));
        when(receiptRepository.getTotalReceiptsByItemAndWarehouse(1L, 1L)).thenReturn(decimal("5"));
        when(issueRepository.getTotalIssuesByItemAndWarehouse(1L, 1L)).thenReturn(decimal("2"));
        when(transferRepository.getTotalTransfersOutByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersInByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);

        assertThrows(BusinessRuleException.class, () -> receiptService.deleteReceipt(10L));

        verify(receiptRepository, never()).delete(receipt);
    }

    @Test
    void updateIssueDoesNotCreditOldQuantityWhenChangingItemAndWarehouse() {
        StockIssue issue = StockIssue.builder().issueNumber("I-10").item(item(1L)).warehouse(warehouse(1L))
                .quantity(decimal("8")).build();
        when(issueRepository.findById(10L)).thenReturn(Optional.of(issue));
        when(itemRepository.findById(2L)).thenReturn(Optional.of(item(2L)));
        when(warehouseRepository.findById(2L)).thenReturn(Optional.of(warehouse(2L)));
        when(receiptRepository.getTotalReceiptsByItemAndWarehouse(2L, 2L)).thenReturn(decimal("2"));
        when(issueRepository.getTotalIssuesByItemAndWarehouse(2L, 2L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersOutByItemAndWarehouse(2L, 2L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersInByItemAndWarehouse(2L, 2L)).thenReturn(BigDecimal.ZERO);

        assertThrows(BusinessRuleException.class, () -> issueService.updateIssue(10L,
                StockIssueDTO.builder().issueNumber("I-10").itemId(2L).warehouseId(2L)
                        .issueDate(LocalDate.now()).quantity(decimal("5")).issuedTo("Recipient")
                        .purpose("Use").build()));

        verify(issueRepository, never()).save(issue);
    }

    private static Item item(Long id) {
        return Item.builder().itemId(id).build();
    }

    private static Warehouse warehouse(Long id) {
        return Warehouse.builder().warehouseId(id).build();
    }

    private static StockReceipt receipt(Item item, Warehouse warehouse, String quantity) {
        return StockReceipt.builder().receiptNumber("R-10").item(item).warehouse(warehouse)
                .quantity(decimal(quantity)).build();
    }

    private static BigDecimal decimal(String value) {
        return new BigDecimal(value);
    }
}
