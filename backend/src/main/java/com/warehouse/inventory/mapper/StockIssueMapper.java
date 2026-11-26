package com.warehouse.inventory.mapper;

import com.warehouse.inventory.dto.StockIssueDTO;
import com.warehouse.inventory.entity.StockIssue;
import org.springframework.stereotype.Component;

@Component
public class StockIssueMapper {

    public StockIssueDTO toDTO(StockIssue entity) {
        if (entity == null) return null;
        return StockIssueDTO.builder()
                .issueId(entity.getIssueId())
                .issueNumber(entity.getIssueNumber())
                .itemId(entity.getItem().getItemId())
                .itemCode(entity.getItem().getItemCode())
                .itemName(entity.getItem().getItemName())
                .warehouseId(entity.getWarehouse().getWarehouseId())
                .warehouseCode(entity.getWarehouse().getWarehouseCode())
                .warehouseName(entity.getWarehouse().getWarehouseName())
                .issueDate(entity.getIssueDate())
                .quantity(entity.getQuantity())
                .issuedTo(entity.getIssuedTo())
                .purpose(entity.getPurpose())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public StockIssue toEntity(StockIssueDTO dto, com.warehouse.inventory.entity.Item item, com.warehouse.inventory.entity.Warehouse warehouse) {
        if (dto == null) return null;
        return StockIssue.builder()
                .issueId(dto.getIssueId())
                .issueNumber(dto.getIssueNumber())
                .item(item)
                .warehouse(warehouse)
                .issueDate(dto.getIssueDate())
                .quantity(dto.getQuantity())
                .issuedTo(dto.getIssuedTo())
                .purpose(dto.getPurpose())
                .build();
    }

    public void updateEntity(StockIssue entity, StockIssueDTO dto, com.warehouse.inventory.entity.Item item, com.warehouse.inventory.entity.Warehouse warehouse) {
        if (entity == null || dto == null) return;
        entity.setIssueNumber(dto.getIssueNumber());
        entity.setItem(item);
        entity.setWarehouse(warehouse);
        entity.setIssueDate(dto.getIssueDate());
        entity.setQuantity(dto.getQuantity());
        entity.setIssuedTo(dto.getIssuedTo());
        entity.setPurpose(dto.getPurpose());
    }
}