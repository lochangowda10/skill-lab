package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.ItemDTO;
import java.util.List;

public interface ItemService {
    List<ItemDTO> getAllItems();
    List<ItemDTO> getActiveItems();
    List<ItemDTO> searchItems(String search);
    ItemDTO getItemById(Long id);
    ItemDTO getItemByCode(String code);
    ItemDTO createItem(ItemDTO dto);
    ItemDTO updateItem(Long id, ItemDTO dto);
    void deleteItem(Long id);
    void deactivateItem(Long id);
}