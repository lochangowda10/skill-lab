package com.warehouse.inventory.mapper;

import com.warehouse.inventory.dto.StockTransferDTO;
import com.warehouse.inventory.entity.StockTransfer;
import org.springframework.stereotype.Component;

@Component
public class StockTransferMapper {

    public StockTransferDTO toDTO(StockTransfer entity) {
        if (entity == null) return null;
        return StockTransferDTO.builder()
                .transferId(entity.getTransferId())
                .transferNumber(entity.getTransferNumber())
                .itemId(entity.getItem().getItemId())
                .itemCode(entity.getItem().getItemCode())
                .itemName(entity.getItem().getItemName())
                .fromWarehouseId(entity.getFromWarehouse().getWarehouseId())
                .fromWarehouseCode(entity.getFromWarehouse().getWarehouseCode())
                .fromWarehouseName(entity.getFromWarehouse().getWarehouseName())
                .toWarehouseId(entity.getToWarehouse().getWarehouseId())
                .toWarehouseCode(entity.getToWarehouse().getWarehouseCode())
                .toWarehouseName(entity.getToWarehouse().getWarehouseName())
                .transferDate(entity.getTransferDate())
                .quantity(entity.getQuantity())
                .status(entity.getStatus().name())
                .remarks(entity.getRemarks())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public StockTransfer toEntity(StockTransferDTO dto, com.warehouse.inventory.entity.Item item,
                                  com.warehouse.inventory.entity.Warehouse fromWarehouse,
                                  com.warehouse.inventory.entity.Warehouse toWarehouse) {
        if (dto == null) return null;
        return StockTransfer.builder()
                .transferId(dto.getTransferId())
                .transferNumber(dto.getTransferNumber())
                .item(item)
                .fromWarehouse(fromWarehouse)
                .toWarehouse(toWarehouse)
                .transferDate(dto.getTransferDate())
                .quantity(dto.getQuantity())
                .status(StockTransfer.TransferStatus.valueOf(dto.getStatus()))
                .remarks(dto.getRemarks())
                .build();
    }

    public void updateEntity(StockTransfer entity, StockTransferDTO dto,
                             com.warehouse.inventory.entity.Item item,
                             com.warehouse.inventory.entity.Warehouse fromWarehouse,
                             com.warehouse.inventory.entity.Warehouse toWarehouse) {
        if (entity == null || dto == null) return;
        entity.setTransferNumber(dto.getTransferNumber());
        entity.setItem(item);
        entity.setFromWarehouse(fromWarehouse);
        entity.setToWarehouse(toWarehouse);
        entity.setTransferDate(dto.getTransferDate());
        entity.setQuantity(dto.getQuantity());
        entity.setStatus(StockTransfer.TransferStatus.valueOf(dto.getStatus()));
        entity.setRemarks(dto.getRemarks());
    }
}