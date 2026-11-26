package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.StockIssueDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockIssue;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.mapper.StockIssueMapper;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import com.warehouse.inventory.service.StockIssueService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class StockIssueServiceImpl implements StockIssueService {

    private final StockIssueRepository issueRepository;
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
            throw new com.warehouse.inventory.exception.BusinessRuleException("Issue number already exists: " + dto.getIssueNumber());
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
            throw new com.warehouse.inventory.exception.BusinessRuleException("Issue number already exists: " + dto.getIssueNumber());
        }

        Item item = itemRepository.findById(dto.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", dto.getItemId()));
        Warehouse warehouse = warehouseRepository.findById(dto.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", dto.getWarehouseId()));

        // Check stock availability (excluding current issue)
        java.math.BigDecimal currentIssueQty = issue.getQuantity();
        java.math.BigDecimal availableStock = calculateAvailableStock(item.getItemId(), warehouse.getWarehouseId()).add(currentIssueQty);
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

    private java.math.BigDecimal calculateAvailableStock(Long itemId, Long warehouseId) {
        java.math.BigDecimal receipts = issueRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(r.quantity), 0) FROM StockReceipt r WHERE r.item.itemId = :itemId AND r.warehouse.warehouseId = :warehouseId", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        java.math.BigDecimal issues = issueRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(i.quantity), 0) FROM StockIssue i WHERE i.item.itemId = :itemId AND i.warehouse.warehouseId = :warehouseId", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        java.math.BigDecimal transfersOut = issueRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.fromWarehouse.warehouseId = :warehouseId AND t.status = 'COMPLETED'", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        java.math.BigDecimal transfersIn = issueRepository.getEntityManager()
                .createQuery("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.toWarehouse.warehouseId = :warehouseId AND t.status = 'COMPLETED'", java.math.BigDecimal.class)
                .setParameter("itemId", itemId)
                .setParameter("warehouseId", warehouseId)
                .getSingleResult();

        return receipts.subtract(issues).subtract(transfersOut).add(transfersIn);
    }
}