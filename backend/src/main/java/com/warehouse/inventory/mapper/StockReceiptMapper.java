package com.warehouse.inventory.mapper;

import com.warehouse.inventory.dto.StockReceiptDTO;
import com.warehouse.inventory.entity.StockReceipt;
import org.springframework.stereotype.Component;

@Component
public class StockReceiptMapper {

    public StockReceiptDTO toDTO(StockReceipt entity) {
        if (entity == null) return null;
        return StockReceiptDTO.builder()
                .receiptId(entity.getReceiptId())
                .receiptNumber(entity.getReceiptNumber())
                .itemId(entity.getItem().getItemId())
                .itemCode(entity.getItem().getItemCode())
                .itemName(entity.getItem().getItemName())
                .warehouseId(entity.getWarehouse().getWarehouseId())
                .warehouseCode(entity.getWarehouse().getWarehouseCode())
                .warehouseName(entity.getWarehouse().getWarehouseName())
                .receiptDate(entity.getReceiptDate())
                .quantity(entity.getQuantity())
                .referenceNumber(entity.getReferenceNumber())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public StockReceipt toEntity(StockReceiptDTO dto, com.warehouse.inventory.entity.Item item, com.warehouse.inventory.entity.Warehouse warehouse) {
        if (dto == null) return null;
        return StockReceipt.builder()
                .receiptId(dto.getReceiptId())
                .receiptNumber(dto.getReceiptNumber())
                .item(item)
                .warehouse(warehouse)
                .receiptDate(dto.getReceiptDate())
                .quantity(dto.getQuantity())
                .referenceNumber(dto.getReferenceNumber())
                .remarks(dto.getRemarks())
                .build();
    }

    public void updateEntity(StockReceipt entity, StockReceiptDTO dto, com.warehouse.inventory.entity.Item item, com.warehouse.inventory.entity.Warehouse warehouse) {
        if (entity == null || dto == null) return;
        entity.setReceiptNumber(dto.getReceiptNumber());
        entity.setItem(item);
        entity.setWarehouse(warehouse);
        entity.setReceiptDate(dto.getReceiptDate());
        entity.setQuantity(dto.getQuantity());
        entity.setReferenceNumber(dto.getReferenceNumber());
        entity.setRemarks(dto.getRemarks());
    }
}