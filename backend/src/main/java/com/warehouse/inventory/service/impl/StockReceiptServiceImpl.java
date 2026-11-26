package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.StockReceiptDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockReceipt;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.mapper.StockReceiptMapper;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import com.warehouse.inventory.service.StockReceiptService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class StockReceiptServiceImpl implements StockReceiptService {

    private final StockReceiptRepository receiptRepository;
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
            throw new com.warehouse.inventory.exception.BusinessRuleException("Receipt number already exists: " + dto.getReceiptNumber());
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
            throw new com.warehouse.inventory.exception.BusinessRuleException("Receipt number already exists: " + dto.getReceiptNumber());
        }

        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse warehouse = warehouseRepository.findById(dto.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getWarehouseId()));

        receiptMapper.updateEntity(receipt, dto, item, warehouse);
        StockReceipt saved = receiptRepository.save(receipt);
        return receiptMapper.toDTO(saved);
    }

    @Override
    public void deleteReceipt(Long id) {
        StockReceipt receipt = receiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockReceipt", "id", id));
        receiptRepository.delete(receipt);
    }
}