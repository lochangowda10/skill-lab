package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.StockTransferDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.BusinessRuleException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.mapper.StockTransferMapper;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import com.warehouse.inventory.service.StockTransferService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class StockTransferServiceImpl implements StockTransferService {

    private final StockTransferRepository transferRepository;
    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockTransferMapper transferMapper;

    @Override
    @Transactional(readOnly = true)
    public List<StockTransferDTO> getAllTransfers() {
        return transferRepository.findAll().stream()
                .map(transferMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockTransferDTO> getTransfersByItemAndFromWarehouse(Long itemId, Long warehouseId) {
        return transferRepository.findByItem_ItemIdAndFromWarehouse_WarehouseId(itemId, warehouseId).stream()
                .map(transferMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockTransferDTO> getTransfersByItemAndToWarehouse(Long itemId, Long warehouseId) {
        return transferRepository.findByItem_ItemIdAndToWarehouse_WarehouseId(itemId, warehouseId).stream()
                .map(transferMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockTransferDTO> getTransfersByStatus(StockTransfer.TransferStatus status) {
        return transferRepository.findByStatus(status).stream()
                .map(transferMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StockTransferDTO getTransferById(Long id) {
        StockTransfer transfer = transferRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockTransfer", "id", id));
        return transferMapper.toDTO(transfer);
    }

    @Override
    @Transactional(readOnly = true)
    public StockTransferDTO getTransferByNumber(String number) {
        StockTransfer transfer = transferRepository.findByTransferNumber(number)
                .orElseThrow(() -> new ResourceNotFoundException("StockTransfer", "number", number));
        return transferMapper.toDTO(transfer);
    }

    @Override
    public StockTransferDTO createTransfer(StockTransferDTO dto) {
        if (transferRepository.existsByTransferNumber(dto.getTransferNumber())) {
            throw new BusinessRuleException("Transfer number already exists: " + dto.getTransferNumber());
        }
        if (dto.getFromWarehouseId().equals(dto.getToWarehouseId())) {
            throw new BusinessRuleException("Source and destination warehouses cannot be the same");
        }

        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse fromWarehouse = warehouseRepository.findById(dto.getFromWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getFromWarehouseId()));
        Warehouse toWarehouse = warehouseRepository.findById(dto.getToWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getToWarehouseId()));

        StockTransfer transfer = transferMapper.toEntity(dto, item, fromWarehouse, toWarehouse);
        StockTransfer saved = transferRepository.save(transfer);
        return transferMapper.toDTO(saved);
    }

    @Override
    public StockTransferDTO updateTransfer(Long id, StockTransferDTO dto) {
        StockTransfer transfer = transferRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockTransfer", "id", id));

        if (transfer.getStatus() == StockTransfer.TransferStatus.COMPLETED) {
            throw new BusinessRuleException("Cannot update a completed transfer");
        }

        if (!transfer.getTransferNumber().equals(dto.getTransferNumber()) && transferRepository.existsByTransferNumber(dto.getTransferNumber())) {
            throw new BusinessRuleException("Transfer number already exists: " + dto.getTransferNumber());
        }
        if (dto.getFromWarehouseId().equals(dto.getToWarehouseId())) {
            throw new BusinessRuleException("Source and destination warehouses cannot be the same");
        }

        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse fromWarehouse = warehouseRepository.findById(dto.getFromWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getFromWarehouseId()));
        Warehouse toWarehouse = warehouseRepository.findById(dto.getToWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getToWarehouseId()));

        // If completing, check stock availability
        if (dto.getStatus().equals("COMPLETED") && transfer.getStatus() != StockTransfer.TransferStatus.COMPLETED) {
            java.math.BigDecimal availableStock = calculateAvailableStock(item.getItemId(), fromWarehouse.getWarehouseId());
            if (dto.getQuantity().compareTo(availableStock) > 0) {
                throw new BusinessRuleException("Insufficient stock in source warehouse. Available: " + availableStock);
            }
        }

        transferMapper.updateEntity(transfer, dto, item, fromWarehouse, toWarehouse);
        StockTransfer saved = transferRepository.save(transfer);
        return transferMapper.toDTO(saved);
    }

    @Override
    public StockTransferDTO completeTransfer(Long id) {
        StockTransfer transfer = transferRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockTransfer", "id", id));

        if (transfer.getStatus() == StockTransfer.TransferStatus.COMPLETED) {
            throw new BusinessRuleException("Transfer already completed");
        }
        if (transfer.getStatus() == StockTransfer.TransferStatus.CANCELLED) {
            throw new BusinessRuleException("Cannot complete a cancelled transfer");
        }

        java.math.BigDecimal availableStock = calculateAvailableStock(transfer.getItem().getItemId(), transfer.getFromWarehouse().getWarehouseId());
        if (transfer.getQuantity().compareTo(availableStock) > 0) {
            throw new BusinessRuleException("Insufficient stock in source warehouse. Available: " + availableStock);
        }

        transfer.setStatus(StockTransfer.TransferStatus.COMPLETED);
        StockTransfer saved = transferRepository.save(transfer);
        return transferMapper.toDTO(saved);
    }

    @Override
    public void deleteTransfer(Long id) {
        StockTransfer transfer = transferRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockTransfer", "id", id));

        if (transfer.getStatus() == StockTransfer.TransferStatus.COMPLETED) {
            throw new BusinessRuleException("Cannot delete a completed transfer. Cancel it first.");
        }
        transferRepository.delete(transfer);
    }

    private java.math.BigDecimal calculateAvailableStock(Long itemId, Long warehouseId) {
        java.math.BigDecimal receipts = transferRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(r.quantity), 0) FROM StockReceipt r WHERE r.item.itemId = :itemId AND r.warehouse.warehouseId = :warehouseId", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        java.math.BigDecimal issues = transferRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(i.quantity), 0) FROM StockIssue i WHERE i.item.itemId = :itemId AND i.warehouse.warehouseId = :warehouseId", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        java.math.BigDecimal transfersOut = transferRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.fromWarehouse.warehouseId = :warehouseId AND t.status = 'COMPLETED'", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        java.math.BigDecimal transfersIn = transferRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.toWarehouse.warehouseId = :warehouseId AND t.status = 'COMPLETED'", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        return receipts.subtract(issues).subtract(transfersOut).add(transfersIn);
    }
}