package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.StockTransferDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.BusinessRuleException;
import com.warehouse.inventory.mapper.StockTransferMapper;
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
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StockTransferServiceImplTest {

    @Mock
    private StockTransferRepository transferRepository;
    @Mock
    private StockReceiptRepository receiptRepository;
    @Mock
    private StockIssueRepository issueRepository;
    @Mock
    private ItemRepository itemRepository;
    @Mock
    private WarehouseRepository warehouseRepository;
    @Mock
    private StockTransferMapper transferMapper;

    @InjectMocks
    private StockTransferServiceImpl transferService;

    @Test
    void createTransferRejectsInvalidStatusAsBusinessRuleException() {
        StockTransferDTO dto = StockTransferDTO.builder()
                .transferNumber("TRF-TEST-1")
                .itemId(1L)
                .fromWarehouseId(1L)
                .toWarehouseId(2L)
                .transferDate(LocalDate.now())
                .quantity(new BigDecimal("5"))
                .status("INVALID")
                .build();

        assertThrows(BusinessRuleException.class, () -> transferService.createTransfer(dto));
        verify(transferRepository, never()).save(any(StockTransfer.class));
    }

    @Test
    void createCompletedTransferRejectsInsufficientSourceStock() {
        when(itemRepository.findById(1L)).thenReturn(Optional.of(Item.builder().itemId(1L).build()));
        when(warehouseRepository.findById(1L)).thenReturn(Optional.of(Warehouse.builder().warehouseId(1L).build()));
        when(warehouseRepository.findById(2L)).thenReturn(Optional.of(Warehouse.builder().warehouseId(2L).build()));
        when(receiptRepository.getTotalReceiptsByItemAndWarehouse(1L, 1L)).thenReturn(new BigDecimal("10"));
        when(issueRepository.getTotalIssuesByItemAndWarehouse(1L, 1L)).thenReturn(new BigDecimal("4"));
        when(transferRepository.getTotalTransfersOutByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);
        when(transferRepository.getTotalTransfersInByItemAndWarehouse(1L, 1L)).thenReturn(BigDecimal.ZERO);

        StockTransferDTO dto = StockTransferDTO.builder()
                .transferNumber("TRF-TEST-2")
                .itemId(1L)
                .fromWarehouseId(1L)
                .toWarehouseId(2L)
                .transferDate(LocalDate.now())
                .quantity(new BigDecimal("12"))
                .status("COMPLETED")
                .build();

        assertThrows(BusinessRuleException.class, () -> transferService.createTransfer(dto));
        verify(transferRepository, never()).save(any(StockTransfer.class));
    }
}
