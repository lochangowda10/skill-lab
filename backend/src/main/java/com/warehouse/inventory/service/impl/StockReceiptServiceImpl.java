package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.StockReceiptDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockReceipt;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.DuplicateResourceException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.mapper.StockReceiptMapper;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import com.warehouse.inventory.service.StockReceiptService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class StockReceiptServiceImpl implements StockReceiptService {

    private final StockReceiptRepository receiptRepository;
    private final StockIssueRepository issueRepository;
    private final StockTransferRepository transferRepository;
    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockReceiptMapper receiptMapper;

    @Override
    @Transactional(readOnly = true)
    public List<StockReceiptDTO> getAllReceipts() {
        return receiptRepository.findAll().stream()
                .map(receiptMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockReceiptDTO> getReceiptsByItemAndWarehouse(Long itemId, Long warehouseId) {
        return receiptRepository.findByItem_ItemIdAndWarehouse_WarehouseId(itemId, warehouseId).stream()
                .map(receiptMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockReceiptDTO> getReceiptsByDateRange(java.time.LocalDate start, java.time.LocalDate end) {
        return receiptRepository.findByReceiptDateBetween(start, end).stream()
                .map(receiptMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StockReceiptDTO getReceiptById(Long id) {
        StockReceipt receipt = receiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockReceipt", "id", id));
        return receiptMapper.toDTO(receipt);
    }

    @Override
    @Transactional(readOnly = true)
    public StockReceiptDTO getReceiptByNumber(String number) {
        StockReceipt receipt = receiptRepository.findByReceiptNumber(number)
                .orElseThrow(() -> new ResourceNotFoundException("StockReceipt", "number", number));
        return receiptMapper.toDTO(receipt);
    }

    @Override
    public StockReceiptDTO createReceipt(StockReceiptDTO dto) {
        if (receiptRepository.existsByReceiptNumber(dto.getReceiptNumber())) {
            throw new DuplicateResourceException("Receipt number already exists: " + dto.getReceiptNumber());
        }
        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse warehouse = warehouseRepository.findById(dto.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getWarehouseId()));

        StockReceipt receipt = receiptMapper.toEntity(dto, item, warehouse);
        StockReceipt saved = receiptRepository.save(receipt);
        return receiptMapper.toDTO(saved);
    }

    @Override
    public StockReceiptDTO updateReceipt(Long id, StockReceiptDTO dto) {
        StockReceipt receipt = receiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockReceipt", "id", id));

        if (!receipt.getReceiptNumber().equals(dto.getReceiptNumber()) && receiptRepository.existsByReceiptNumber(dto.getReceiptNumber())) {
            throw new DuplicateResourceException("Receipt number already exists: " + dto.getReceiptNumber());
        }

        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse warehouse = warehouseRepository.findById(dto.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getWarehouseId()));

        boolean sameStockPosition = Objects.equals(receipt.getItem().getItemId(), item.getItemId())
                && Objects.equals(receipt.getWarehouse().getWarehouseId(), warehouse.getWarehouseId());
        if (!sameStockPosition) {
            BigDecimal oldPositionStock = calculateAvailableStock(receipt.getItem().getItemId(),
                    receipt.getWarehouse().getWarehouseId()).subtract(receipt.getQuantity());
            if (oldPositionStock.compareTo(BigDecimal.ZERO) < 0) {
                throw new com.warehouse.inventory.exception.BusinessRuleException(
                        "Insufficient stock to remove receipt from its current item and warehouse");
            }
        }

        BigDecimal newPositionStock = calculateAvailableStock(item.getItemId(), warehouse.getWarehouseId());
        if (sameStockPosition) {
            newPositionStock = newPositionStock.subtract(receipt.getQuantity());
        }
        newPositionStock = newPositionStock.add(dto.getQuantity());
        if (newPositionStock.compareTo(BigDecimal.ZERO) < 0) {
            throw new com.warehouse.inventory.exception.BusinessRuleException(
                    "Receipt update would result in negative stock");
        }

        receiptMapper.updateEntity(receipt, dto, item, warehouse);
        StockReceipt saved = receiptRepository.save(receipt);
        return receiptMapper.toDTO(saved);
    }

    @Override
    public void deleteReceipt(Long id) {
        StockReceipt receipt = receiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockReceipt", "id", id));
        BigDecimal remainingStock = calculateAvailableStock(receipt.getItem().getItemId(),
                receipt.getWarehouse().getWarehouseId()).subtract(receipt.getQuantity());
        if (remainingStock.compareTo(BigDecimal.ZERO) < 0) {
            throw new com.warehouse.inventory.exception.BusinessRuleException(
                    "Insufficient stock to delete receipt");
        }
        receiptRepository.delete(receipt);
    }

    private BigDecimal calculateAvailableStock(Long itemId, Long warehouseId) {
        BigDecimal receipts = receiptRepository.getTotalReceiptsByItemAndWarehouse(itemId, warehouseId);
        BigDecimal issues = issueRepository.getTotalIssuesByItemAndWarehouse(itemId, warehouseId);
        BigDecimal transfersOut = transferRepository.getTotalTransfersOutByItemAndWarehouse(itemId, warehouseId);
        BigDecimal transfersIn = transferRepository.getTotalTransfersInByItemAndWarehouse(itemId, warehouseId);

        receipts = receipts != null ? receipts : BigDecimal.ZERO;
        issues = issues != null ? issues : BigDecimal.ZERO;
        transfersOut = transfersOut != null ? transfersOut : BigDecimal.ZERO;
        transfersIn = transfersIn != null ? transfersIn : BigDecimal.ZERO;

        return receipts.subtract(issues).subtract(transfersOut).add(transfersIn);
    }
}