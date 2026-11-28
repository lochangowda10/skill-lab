package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.StockIssueDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockIssue;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.DuplicateResourceException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.mapper.StockIssueMapper;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import com.warehouse.inventory.service.StockIssueService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class StockIssueServiceImpl implements StockIssueService {

    private final StockIssueRepository issueRepository;
    private final StockReceiptRepository receiptRepository;
    private final StockTransferRepository transferRepository;
    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockIssueMapper issueMapper;

    @Override
    @Transactional(readOnly = true)
    public List<StockIssueDTO> getAllIssues() {
        return issueRepository.findAll().stream()
                .map(issueMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockIssueDTO> getIssuesByItemAndWarehouse(Long itemId, Long warehouseId) {
        return issueRepository.findByItem_ItemIdAndWarehouse_WarehouseId(itemId, warehouseId).stream()
                .map(issueMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockIssueDTO> getIssuesByDateRange(java.time.LocalDate start, java.time.LocalDate end) {
        return issueRepository.findByIssueDateBetween(start, end).stream()
                .map(issueMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StockIssueDTO getIssueById(Long id) {
        StockIssue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockIssue", "id", id));
        return issueMapper.toDTO(issue);
    }

    @Override
    @Transactional(readOnly = true)
    public StockIssueDTO getIssueByNumber(String number) {
        StockIssue issue = issueRepository.findByIssueNumber(number)
                .orElseThrow(() -> new ResourceNotFoundException("StockIssue", "number", number));
        return issueMapper.toDTO(issue);
    }

    @Override
    public StockIssueDTO createIssue(StockIssueDTO dto) {
        if (issueRepository.existsByIssueNumber(dto.getIssueNumber())) {
            throw new DuplicateResourceException("Issue number already exists: " + dto.getIssueNumber());
        }
        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse warehouse = warehouseRepository.findById(dto.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getWarehouseId()));

        // Check stock availability
        java.math.BigDecimal availableStock = calculateAvailableStock(item.getItemId(), warehouse.getWarehouseId());
        if (dto.getQuantity().compareTo(availableStock) > 0) {
            throw new com.warehouse.inventory.exception.BusinessRuleException("Insufficient stock. Available: " + availableStock + ", Requested: " + dto.getQuantity());
        }

        StockIssue issue = issueMapper.toEntity(dto, item, warehouse);
        StockIssue saved = issueRepository.save(issue);
        return issueMapper.toDTO(saved);
    }

    @Override
    public StockIssueDTO updateIssue(Long id, StockIssueDTO dto) {
        StockIssue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockIssue", "id", id));

        if (!issue.getIssueNumber().equals(dto.getIssueNumber()) && issueRepository.existsByIssueNumber(dto.getIssueNumber())) {
            throw new DuplicateResourceException("Issue number already exists: " + dto.getIssueNumber());
        }

        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse warehouse = warehouseRepository.findById(dto.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getWarehouseId()));

        // Check stock availability (excluding current issue)
        java.math.BigDecimal currentIssueQty = issue.getQuantity();
        boolean sameStockPosition = Objects.equals(issue.getItem().getItemId(), item.getItemId())
                && Objects.equals(issue.getWarehouse().getWarehouseId(), warehouse.getWarehouseId());
        java.math.BigDecimal availableStock = calculateAvailableStock(item.getItemId(), warehouse.getWarehouseId());
        if (sameStockPosition) {
            availableStock = availableStock.add(currentIssueQty);
        }
        if (dto.getQuantity().compareTo(availableStock) > 0) {
            throw new com.warehouse.inventory.exception.BusinessRuleException("Insufficient stock. Available: " + availableStock + ", Requested: " + dto.getQuantity());
        }

        issueMapper.updateEntity(issue, dto, item, warehouse);
        StockIssue saved = issueRepository.save(issue);
        return issueMapper.toDTO(saved);
    }

    @Override
    public void deleteIssue(Long id) {
        StockIssue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockIssue", "id", id));
        issueRepository.delete(issue);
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