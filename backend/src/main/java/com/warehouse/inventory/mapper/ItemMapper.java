package com.warehouse.inventory.mapper;

import com.warehouse.inventory.dto.ItemDTO;
import com.warehouse.inventory.entity.Item;
import org.springframework.stereotype.Component;

@Component
public class ItemMapper {

    public ItemDTO toDTO(Item entity) {
        if (entity == null) return null;
        return ItemDTO.builder()
                .itemId(entity.getItemId())
                .itemCode(entity.getItemCode())
                .itemName(entity.getItemName())
                .category(entity.getCategory())
                .unit(entity.getUnit())
                .reorderLevel(entity.getReorderLevel())
                .active(entity.getActive())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public Item toEntity(ItemDTO dto) {
        if (dto == null) return null;
        return Item.builder()
                .itemId(dto.getItemId())
                .itemCode(dto.getItemCode())
                .itemName(dto.getItemName())
                .category(dto.getCategory())
                .unit(dto.getUnit())
                .reorderLevel(dto.getReorderLevel())
                .active(dto.getActive())
                .build();
    }

    public void updateEntity(Item entity, ItemDTO dto) {
        if (entity == null || dto == null) return;
        entity.setItemCode(dto.getItemCode());
        entity.setItemName(dto.getItemName());
        entity.setCategory(dto.getCategory());
        entity.setUnit(dto.getUnit());
        entity.setReorderLevel(dto.getReorderLevel());
        entity.setActive(dto.getActive());
    }
}