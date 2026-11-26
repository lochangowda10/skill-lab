package com.warehouse.inventory.mapper;

import com.warehouse.inventory.dto.WarehouseDTO;
import com.warehouse.inventory.entity.Warehouse;
import org.springframework.stereotype.Component;

@Component
public class WarehouseMapper {

    public WarehouseDTO toDTO(Warehouse entity) {
        if (entity == null) return null;
        return WarehouseDTO.builder()
                .warehouseId(entity.getWarehouseId())
                .warehouseCode(entity.getWarehouseCode())
                .warehouseName(entity.getWarehouseName())
                .address(entity.getAddress())
                .city(entity.getCity())
                .contactPerson(entity.getContactPerson())
                .active(entity.getActive())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public Warehouse toEntity(WarehouseDTO dto) {
        if (dto == null) return null;
        return Warehouse.builder()
                .warehouseId(dto.getWarehouseId())
                .warehouseCode(dto.getWarehouseCode())
                .warehouseName(dto.getWarehouseName())
                .address(dto.getAddress())
                .city(dto.getCity())
                .contactPerson(dto.getContactPerson())
                .active(dto.getActive())
                .build();
    }

    public void updateEntity(Warehouse entity, WarehouseDTO dto) {
        if (entity == null || dto == null) return;
        entity.setWarehouseCode(dto.getWarehouseCode());
        entity.setWarehouseName(dto.getWarehouseName());
        entity.setAddress(dto.getAddress());
        entity.setCity(dto.getCity());
        entity.setContactPerson(dto.getContactPerson());
        entity.setActive(dto.getActive());
    }
}