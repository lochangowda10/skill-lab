package com.warehouse.inventory.service.impl;

import com.warehouse.inventory.dto.ItemDTO;
import com.warehouse.inventory.dto.PageResponseDTO;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.exception.DuplicateResourceException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.mapper.ItemMapper;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.service.ItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ItemServiceImpl implements ItemService {

    private final ItemRepository itemRepository;
    private final ItemMapper itemMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ItemDTO> getAllItems() {
        return itemRepository.findAll().stream()
                .map(itemMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ItemDTO> getActiveItems() {
        return itemRepository.findByActiveTrue().stream()
                .map(itemMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ItemDTO> searchItems(String search) {
        return itemRepository.searchItems(search).stream()
                .map(itemMapper::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ItemDTO getItemById(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", id));
        return itemMapper.toDTO(item);
    }

    @Override
    @Transactional(readOnly = true)
    public ItemDTO getItemByCode(String code) {
        Item item = itemRepository.findByItemCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Item", "code", code));
        return itemMapper.toDTO(item);
    }

    @Override
    public ItemDTO createItem(ItemDTO dto) {
        if (itemRepository.existsByItemCode(dto.getItemCode())) {
            throw new DuplicateResourceException("Item code already exists: " + dto.getItemCode());
        }
        Item item = itemMapper.toEntity(dto);
        Item saved = itemRepository.save(item);
        return itemMapper.toDTO(saved);
    }

    @Override
    public ItemDTO updateItem(Long id, ItemDTO dto) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", id));
        if (!item.getItemCode().equals(dto.getItemCode()) && itemRepository.existsByItemCode(dto.getItemCode())) {
            throw new DuplicateResourceException("Item code already exists: " + dto.getItemCode());
        }
        itemMapper.updateEntity(item, dto);
        Item saved = itemRepository.save(item);
        return itemMapper.toDTO(saved);
    }

    @Override
    public void deleteItem(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", id));
        itemRepository.delete(item);
    }

    @Override
    public void deactivateItem(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", "id", id));
        item.setActive(false);
        itemRepository.save(item);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDTO<ItemDTO> getAllItems(int page, int size, String sort) {
        Pageable pageable = buildPageable(page, size, sort);
        Page<Item> itemPage = itemRepository.findAll(pageable);
        return toPageResponse(itemPage);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDTO<ItemDTO> searchItems(String search, int page, int size, String sort) {
        Pageable pageable = buildPageable(page, size, sort);
        Page<Item> itemPage = itemRepository.searchItems(search, pageable);
        return toPageResponse(itemPage);
    }

    private Pageable buildPageable(int page, int size, String sort) {
        if (sort != null && !sort.isBlank()) {
            String[] parts = sort.split(",");
            Sort.Direction direction = parts.length > 1 && "desc".equalsIgnoreCase(parts[1])
                ? Sort.Direction.DESC : Sort.Direction.ASC;
            return PageRequest.of(page, size, Sort.by(direction, parts[0]));
        }
        return PageRequest.of(page, size);
    }

    private PageResponseDTO<ItemDTO> toPageResponse(Page<Item> page) {
        List<ItemDTO> content = page.getContent().stream()
                .map(itemMapper::toDTO)
                .toList();
        return PageResponseDTO.<ItemDTO>builder()
                .content(content)
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .size(page.getSize())
                .number(page.getNumber())
                .first(page.isFirst())
                .last(page.isLast())
                .numberOfElements(page.getNumberOfElements())
                .empty(page.isEmpty())
                .build();
    }
}