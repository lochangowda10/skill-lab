package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.ItemDTO;
import com.warehouse.inventory.dto.PageResponseDTO;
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

    // Pagination support
    PageResponseDTO<ItemDTO> getAllItems(int page, int size, String sort);
    PageResponseDTO<ItemDTO> searchItems(String search, int page, int size, String sort);
}